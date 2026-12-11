import { manifest as filebrowserManifest } from 'filebrowser-quantum-startos/startos/manifest'
import { manifest as nextexplorerManifest } from 'nextexplorer-startos/startos/manifest'
import { defaultStore, storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  filebrowserMountpoint,
  locationOf,
  nextexplorerMountpoint,
  sharedVolumePath,
  trimSlashes,
  uiPort,
} from './utils'

const image = { imageId: 'metube' } as const
const puid = '1000'
const pgid = '1000'
const stateMountpoint = '/config'
const stateDir = `${stateMountpoint}/.metube`
const downloadCheckId = 'download-location' as const

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting MeTube'))

  // Download destination (set via the "Select Download Destination" action),
  // read reactively so switching it restarts the service and re-mounts. The web
  // UI password gate is enforced by a critical task (init/watchPassword.ts) that
  // blocks startup until it is set, so there is nothing to check here.
  const store = (await storeJson.read().const(effects)) ?? defaultStore
  const { downloadDestination, filebrowserSubpath, nextexplorerSubpath } = store

  // MeTube's queue/history state (STATE_DIR below) + StartOS store.json.
  const stateMounts = sdk.Mounts.of().mountVolume({
    volume: sdk.volumes.main,
    subpath: null,
    mountpoint: stateMountpoint,
    readonly: false,
  })
  // Downloaded media for the local destination.
  let mounts = stateMounts.mountVolume({
    volume: sdk.volumes.downloads,
    subpath: null,
    mountpoint: '/downloads',
    readonly: false,
  })
  const downloadCheck = {
    display: i18n('Download Destination'),
    gracePeriod: 0,
  }

  // The directory handed to MeTube as DOWNLOAD_DIR. Local downloads stay on this
  // service's own `downloads` volume; FileBrowser Quantum downloads go into a subfolder
  // of FileBrowser Quantum's data volume, mounted read-write here. FileBrowser Quantum serves
  // that volume as uid 1000 — the same uid MeTube's PUID drops to — so files
  // MeTube writes are immediately readable and manageable there.
  let downloadDir = '/downloads'
  let nextexplorerLocation: string | null = null
  let prepareSharedVolume: ((abort: AbortSignal) => Promise<void>) | null = null
  if (downloadDestination === 'nextexplorer') {
    const subfolder =
      trimSlashes(nextexplorerSubpath) || defaultStore.nextexplorerSubpath
    downloadDir = `${nextexplorerMountpoint}/${subfolder}`
    nextexplorerLocation = `${nextexplorerMountpoint}/${locationOf(subfolder)}`
    mounts = mounts.mountDependency<typeof nextexplorerManifest>({
      dependencyId: 'nextexplorer',
      volumeId: 'data',
      subpath: null,
      mountpoint: nextexplorerMountpoint,
      readonly: false,
    })
  }
  if (downloadDestination === 'filebrowser') {
    const subfolder =
      trimSlashes(filebrowserSubpath) || defaultStore.filebrowserSubpath
    downloadDir = `${filebrowserMountpoint}/${subfolder}`
    mounts = mounts.mountDependency<typeof filebrowserManifest>({
      dependencyId: 'filebrowser',
      volumeId: 'data',
      subpath: null,
      mountpoint: filebrowserMountpoint,
      readonly: false,
    })
  }
  if (downloadDestination === 'volume') {
    // Granting, revoking, renaming or changing a volume re-runs main. The
    // chosen volume is the user's: without write access to it MeTube has
    // nowhere to save, so nothing is started and the check says why.
    const grant = (await sdk.getSharedVolumes(effects).const()).find(
      (volume) => volume.id === store.sharedVolumeId,
    )
    const stopped = (message: string) =>
      sdk.Daemons.of(effects).addHealthCheck(downloadCheckId, {
        ready: {
          ...downloadCheck,
          trigger: sdk.trigger.onceTrigger,
          fn: () => ({ result: 'failure', message }),
        },
        requires: [],
      })
    if (!grant) {
      return stopped(
        i18n(
          'MeTube no longer has access to the shared volume chosen for downloads, so it is not running. Give it access again in StartOS, or run Select Download Destination to choose another place.',
        ),
      )
    }
    if (grant.readonly) {
      return stopped(
        i18n(
          'MeTube has read-only access to ${name}, so it is not running. Change the access to read/write in StartOS, or run Select Download Destination to choose another place.',
          { name: grant.name },
        ),
      )
    }
    if (grant.availability === 'unavailable') {
      return stopped(
        i18n(
          '${name} is not available, so MeTube is not running. It starts once the volume is available again.',
          { name: grant.name },
        ),
      )
    }
    const subfolder =
      trimSlashes(store.sharedVolumeSubpath) || defaultStore.sharedVolumeSubpath
    const volumeRoot = sharedVolumePath(grant.name)
    const target = `${volumeRoot}/${subfolder}`
    const writableVolume = { id: grant.id, readonly: false }
    downloadDir = target

    // The daemon must not resolve the download directory through shared ancestors.
    mounts = mounts.mountSharedVolume({
      ...writableVolume,
      mountpoint: target,
      subpath: subfolder,
    })
    const preparationMounts = stateMounts
      .mountSharedVolume({
        ...writableVolume,
        mountpoint: volumeRoot,
        subpath: null,
      })
      .mountAssets({ subpath: null, mountpoint: '/assets', type: 'directory' })
    prepareSharedVolume = async (abort) => {
      await sdk.SubContainer.withTemp(
        effects,
        image,
        preparationMounts,
        'metube-prepare',
        (sub) =>
          sub.execFail(
            [
              'python3',
              '/assets/scripts/prepare-dirs.py',
              puid,
              pgid,
              stateDir,
              target,
            ],
            { user: 'root', abort },
          ),
      )
    }
  }

  const subcontainer = sdk.SubContainer.of(
    effects,
    image,
    mounts,
    'metube-main',
  )
  const requires = [
    ...(nextexplorerLocation ? ['nextexplorer-location' as const] : []),
    ...(prepareSharedVolume ? [downloadCheckId] : []),
  ]

  // The entrypoint's mkdir -p would create a missing location (removed in NextExplorer, or never added) as root.
  return sdk.Daemons.of(effects)
    .addOneshot('nextexplorer-location', () =>
      nextexplorerLocation
        ? {
            subcontainer,
            exec: {
              command: [
                'install',
                '-d',
                '-o',
                puid,
                '-g',
                pgid,
                nextexplorerLocation,
              ],
              user: 'root',
            },
            requires: [],
          }
        : null,
    )
    .addHealthCheck(downloadCheckId, () => {
      const prepare = prepareSharedVolume
      if (!prepare) return null
      return {
        ready: {
          ...downloadCheck,
          trigger: sdk.trigger.statusTrigger(30_000, {
            starting: 0,
            success: Infinity,
          }),
          fn: async (abort) => {
            await prepare(abort)
            abort.throwIfAborted()
            await subcontainer.eager()
            return { result: 'success', message: null }
          },
        },
        requires: [],
      }
    })
    .addDaemon('primary', {
      subcontainer,
      exec: {
        command: sdk.useEntrypoint(),
        // runAsInit so the image's tini is PID 1 and reaps zombies — MeTube spawns
        // yt-dlp/ffmpeg subprocesses, and without an init those orphans leak.
        runAsInit: true,
        // The image entrypoint creates and chowns DOWNLOAD_DIR/TEMP_DIR/STATE_DIR
        // (not their parents) to PUID:PGID then drops privileges with gosu. PUID/PGID = 1000 match FileBrowser Quantum's uid. STATE_DIR is pinned to
        // the `main` volume (not the image default /downloads/.metube) so MeTube's
        // queue/history are included in backups. PORT pins MeTube's listen port to
        // the interface + health check. CHOWN_DIRS is off for a shared volume,
        // whose files belong to the user: its chown is recursive, on every start.
        env: {
          PUID: puid,
          PGID: pgid,
          PORT: String(uiPort),
          DOWNLOAD_DIR: downloadDir,
          TEMP_DIR: downloadDir,
          STATE_DIR: stateDir,
          CHOWN_DIRS: prepareSharedVolume ? 'false' : 'true',
        },
      },
      ready: {
        display: i18n('Web Interface'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, uiPort, {
            successMessage: i18n('The web interface is ready'),
            errorMessage: i18n('The web interface is not ready'),
          }),
        gracePeriod: 30_000,
      },
      requires,
    })
})
