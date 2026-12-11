from contextlib import contextmanager
import os
from pathlib import Path
import sys
from uuid import uuid4


@contextmanager
def open_or_create_directory(path, access):
    parts = Path(path).parts
    if len(parts) < 2 or parts[0] != "/" or ".." in parts:
        raise ValueError("Expected an absolute directory path without '..'")

    flags = access | os.O_DIRECTORY | os.O_NOFOLLOW
    fd = os.open("/", flags)
    try:
        for part in parts[1:]:
            try:
                child = os.open(part, flags, dir_fd=fd)
            except FileNotFoundError:
                try:
                    os.mkdir(part, dir_fd=fd)
                except FileExistsError:
                    pass
                child = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = child
        yield fd
    finally:
        os.close(fd)


def prepare_state(path, uid, gid):
    try:
        with open_or_create_directory(path, os.O_RDONLY) as fd:
            os.fchown(fd, uid, gid)
    except (OSError, ValueError) as error:
        raise SystemExit(f"Cannot prepare MeTube state at {path}: {error}")


def prepare_downloads(path):
    try:
        with open_or_create_directory(path, os.O_PATH) as fd:
            # CIFS permissions do not reflect the server's write access.
            probe = f".metube-write-{uuid4().hex}"
            handle = os.open(
                probe, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600, dir_fd=fd
            )
            os.close(handle)
            os.unlink(probe, dir_fd=fd)
    except (OSError, ValueError) as error:
        raise SystemExit(f"Cannot prepare the download folder {path}: {error}")


uid, gid = map(int, sys.argv[1:3])
state_path, download_path = sys.argv[3:]
prepare_state(state_path, uid, gid)
os.setgroups([])
os.setgid(gid)
os.setuid(uid)
prepare_downloads(download_path)
