# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Keep the Set Web UI Password task `critical` and raised on every init** (`init/watchPassword.ts`) — it is the only thing that stops MeTube running with no basic-auth gate.
- **Keep `PUID`/`PGID` at 1000** — NextExplorer and FileBrowser serve their `data` volumes as that uid.
- **Keep `STATE_DIR` on `/config`** — the image default puts the queue and history under the downloads directory, off the backup.
- **Keep `runAsInit: true`** — without the image's init as PID 1, yt-dlp and ffmpeg orphans are never reaped.
- **Store a shared volume's id, never its name, and keep `sharedVolumePath` at `/mnt/volumes/<name>`** — a user can rename a volume, and the path is the one qBittorrent and the \*arr packages use for the same volume.
- **Keep `CHOWN_DIRS` off for a shared volume** — the entrypoint would recursively change ownership on user storage.
