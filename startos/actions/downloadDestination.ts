import { T } from '@start9labs/start-sdk'
import { defaultStore, storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { addNextexplorerLocation } from '../dependencies'
import {
  locationOf,
  nextexplorerLocationPattern,
  sharedVolumePath,
  subfolderPattern,
} from '../utils'

const { InputSpec, Value, Variants } = sdk

const inputSpec = async ({ effects }: { effects: T.Effects }) => {
  const store = (await storeJson.read().once()) ?? defaultStore
  const grants = await sdk.getSharedVolumes(effects).once()
  const current = grants.find(
    (v) => v.id === store.sharedVolumeId && !v.readonly,
  )

  return InputSpec.of({
    destination: Value.union({
      name: i18n('Download Destination'),
      description: i18n(
        "Where MeTube saves new downloads. Files already downloaded stay where they are.\n- Local storage: kept in MeTube's own storage.\n- Shared volume: saved into a folder on a StartOS shared volume, where other services and devices with access to it can use them.\n- NextExplorer: saved into a folder in NextExplorer, where you can browse, download and manage them.\n- FileBrowser Quantum: saved into a folder in FileBrowser Quantum, where you can browse, download and manage them.",
      ),
      default: store.downloadDestination,
      variants: Variants.of({
        local: {
          name: i18n('Local storage'),
          spec: InputSpec.of({}),
        },
        volume: {
          name: i18n('Shared volume'),
          spec: InputSpec.of({
            volume: Value.dynamicSelect(async () => ({
              name: i18n('Shared Volume'),
              description: i18n(
                'The shared volume to save downloads on. Only volumes MeTube has read/write access to can be chosen; give it access under Shared Volumes in StartOS.',
              ),
              default: current?.id ?? null,
              // StartOS resolves selection IDs from unique display labels.
              values: Object.fromEntries(
                grants.map(({ id, name }) => [id, sharedVolumePath(name)]),
              ),
              disabled: grants.length
                ? grants.filter((v) => v.readonly).map((v) => v.id)
                : i18n(
                    'MeTube has no access to a shared volume yet. Give it access under Shared Volumes in StartOS, then run this action again.',
                  ),
            })),
            subfolder: Value.text({
              name: i18n('Shared Volume Subfolder'),
              description: i18n(
                'Folder on the shared volume where downloads are saved. Created automatically.',
              ),
              default: store.sharedVolumeSubpath,
              required: true,
              placeholder: defaultStore.sharedVolumeSubpath,
              patterns: [subfolderPattern],
            }),
          }),
        },
        nextexplorer: {
          name: i18n('NextExplorer'),
          spec: InputSpec.of({
            subfolder: Value.text({
              name: i18n('NextExplorer Subfolder'),
              description: i18n(
                'Folder inside NextExplorer where downloads are saved. The first folder is a NextExplorer location, such as Files; MeTube adds it to NextExplorer if it does not exist. NextExplorer must be installed.',
              ),
              default: store.nextexplorerSubpath,
              required: true,
              placeholder: defaultStore.nextexplorerSubpath,
              patterns: [subfolderPattern, nextexplorerLocationPattern],
            }),
          }),
        },
        filebrowser: {
          name: i18n('FileBrowser Quantum'),
          spec: InputSpec.of({
            subfolder: Value.text({
              name: i18n('FileBrowser Quantum Subfolder'),
              description: i18n(
                'Folder inside FileBrowser Quantum where downloads are saved. Created automatically; FileBrowser Quantum must be installed.',
              ),
              default: store.filebrowserSubpath,
              required: true,
              placeholder: defaultStore.filebrowserSubpath,
              patterns: [subfolderPattern],
            }),
          }),
        },
      }),
    }),
  })
}

export const downloadDestination = sdk.Action.withInput(
  // id
  'download-destination',

  // metadata
  async ({ effects }) => ({
    name: i18n('Select Download Destination'),
    description: i18n(
      'Choose where MeTube saves downloads — locally, on a shared volume, or into NextExplorer or FileBrowser Quantum.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  }),

  // form input specification
  inputSpec,

  // StartOS reads inactive variants' values from the input spec defaults.
  async () => null,

  // execution: persist the choice. main.ts + dependencies.ts read these
  // reactively, so saving re-mounts (or unmounts) FileBrowser Quantum, repoints the
  // save path, and restarts the service. Local leaves the stored subfolder
  // untouched so it survives a round-trip.
  async ({ effects, input }) => {
    const dest = input.destination
    if (dest.selection === 'volume') {
      const grant = (await sdk.getSharedVolumes(effects).once()).find(
        (v) => v.id === dest.value.volume,
      )
      if (!grant || grant.readonly) {
        throw new Error(
          i18n(
            'MeTube needs read/write access to that shared volume. Change its access under Shared Volumes in StartOS, then run this action again.',
          ),
        )
      }
      return storeJson.merge(effects, {
        downloadDestination: 'volume',
        sharedVolumeId: grant.id,
        sharedVolumeSubpath: dest.value.subfolder,
      })
    }
    if (dest.selection === 'nextexplorer') {
      // Before the store names it, so the image's mkdir -p never creates a location as root.
      await addNextexplorerLocation(effects, locationOf(dest.value.subfolder))
      return storeJson.merge(effects, {
        downloadDestination: 'nextexplorer',
        nextexplorerSubpath: dest.value.subfolder,
      })
    }
    if (dest.selection === 'filebrowser') {
      return storeJson.merge(effects, {
        downloadDestination: 'filebrowser',
        filebrowserSubpath: dest.value.subfolder,
      })
    }
    return storeJson.merge(effects, { downloadDestination: 'local' })
  },
)
