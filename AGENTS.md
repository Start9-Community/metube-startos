# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep the Set Web UI Password task `critical` and raised on every init** (`init/watchPassword.ts`) — it is the only thing that stops MeTube running with no basic-auth gate.
- **Keep `PUID`/`PGID` at 1000** — NextExplorer and FileBrowser serve their `data` volumes as that uid.
- **Keep `STATE_DIR` on `/config`** — the image default puts the queue and history under the downloads directory, off the backup.
- **Store a shared volume's id, never its name, and keep `sharedVolumePath` at `/mnt/volumes/<name>`** — a user can rename a volume, and the path is the one qBittorrent and the \*arr packages use for the same volume.
- **Keep `CHOWN_DIRS` off for a shared volume** — the entrypoint would recursively change ownership on user storage.
