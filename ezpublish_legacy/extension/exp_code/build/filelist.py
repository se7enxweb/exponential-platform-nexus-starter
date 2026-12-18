#!/usr/bin/env python3
"""Writes share/filelist.md5, the release manifest of exp_code: a header (name, version from ezinfo.php, files_count)
and "<md5>  <path>" for every file git tracks (the manifest itself left out). The help center lists the extension's
documentation from it on an installation without .git, and the upgrade check compares the files against it.
Run it after committing, then commit the manifest.

Usage: build/filelist.py [--check]   (--check: exit 1 when the manifest on disk differs)
"""
import hashlib
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET = 'share/filelist.md5'


def main():
    version = re.search(r"'Version'\s*=>\s*\"([^\"]+)\"", open(os.path.join(ROOT, 'ezinfo.php'), encoding='utf-8').read()).group(1)
    files = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z'], capture_output=True, check=True).stdout.decode().split('\0')
    files = sorted(f for f in files if f and f != TARGET and os.path.isfile(os.path.join(ROOT, f)))
    lines = ['name: exp_code', 'version: %s' % version, 'files_count: %d' % len(files), '']
    for f in files:
        with open(os.path.join(ROOT, f), 'rb') as fh:
            lines.append('%s  %s' % (hashlib.md5(fh.read()).hexdigest(), f))
    text = '\n'.join(lines) + '\n'
    path = os.path.join(ROOT, TARGET)
    old = open(path, encoding='utf-8').read() if os.path.exists(path) else None
    if '--check' in sys.argv:
        print('PASS %s is current (%d files)' % (TARGET, len(files)) if old == text else 'FAIL %s is out of date' % TARGET)
        sys.exit(0 if old == text else 1)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text)
    print('PASS %s written (%d files, version %s)' % (TARGET, len(files), version))


main()
