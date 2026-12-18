#!/usr/bin/env python3
"""Writes the generated reference pages of Exponential Code in English and German from the sources, so they never
drift from the code:

  doc/<lang>/shortcuts.md                  the commands of the command palette and their default keys (workbench.js,
                                           classes/expcodestrings.php, translations/ger-DE/translation.ts)
  doc/<lang>/reference/settings.md         settings/code.ini.append.php: every section, setting, default, comment
  doc/<lang>/reference/console-commands.md bin/php/*.php: alias, usage and description of each console command
  doc/<lang>/reference/policies.md         modules/visual/module.php: the policy functions and their limitation

Usage: build/reference-docs.py [--check]   (--check: exit 1 when a page on disk differs from what would be written)
"""
import html
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHECK = '--check' in sys.argv
NOTE = {
    'eng-US': '*Generated from the sources by `build/reference-docs.py`; do not edit by hand.*',
    'ger-DE': '*Aus den Quellen erzeugt von `build/reference-docs.py`; nicht von Hand bearbeiten.*',
}


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        return f.read()


def cell(text):
    return text.replace('|', '\\|').replace('\n', ' ')


# ------------------------------------------------------------------ strings
def english_strings():
    out = {}
    for m in re.finditer(r"^\s*'([A-Za-z0-9]+)' => (?:'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"),", read('classes/expcodestrings.php'), re.M):
        out[m.group(1)] = (m.group(2) if m.group(2) is not None else m.group(3)).replace("\\'", "'")
    return out


def german_of():
    out = {}
    for m in re.finditer(r'<source>(.*?)</source>\s*<translation(?: type="unfinished")?>(.*?)</translation>', read('translations/ger-DE/translation.ts'), re.S):
        out[html.unescape(m.group(1))] = html.unescape(m.group(2))
    return out


# ------------------------------------------------------------------ shortcuts
def key_label(key, lang):
    names = {'ctrl': 'Ctrl' if lang == 'eng-US' else 'Strg', 'shift': 'Shift' if lang == 'eng-US' else 'Umschalt', 'alt': 'Alt'}
    chords = []
    for chord in key.split(' '):
        chords.append('+'.join(names.get(p, p.upper() if len(p) == 1 else p.capitalize()) for p in chord.split('+')))
    return ' '.join(chords)


def shortcuts(lang, en, de):
    js = read('design/standard/javascript/exp_code/workbench.js')
    block = js[js.index('var COMMANDS = ['):]
    commands = re.findall(r"^\s+\['([A-Za-z0-9_.:-]+)', '([A-Za-z0-9]+)'", block[:block.index('var DEFAULT_KEYS')], re.M)
    keys = {}
    for key, command in re.findall(r"\['([^']+)', '([A-Za-z0-9_.:-]+)'\]", block[block.index('var DEFAULT_KEYS'):block.index('];', block.index('var DEFAULT_KEYS'))]):
        keys.setdefault(command, []).append(key)
    if lang == 'eng-US':
        lines = ['# Exponential Code: commands and keyboard shortcuts', '', NOTE[lang], '',
                 'Every command of the command palette (Ctrl+Shift+P or F1) with its default keys. Keys are changed in',
                 '`keybindings.json` (Ctrl+K Ctrl+S): `{ "key": "ctrl+alt+s", "command": "code.publish" }` adds one,',
                 '`{ "key": "ctrl+w", "command": "-workbench.closeEditor" }` removes one. On a Mac, Ctrl is also Cmd.',
                 'Commands that extensions contribute appear in the palette too (see extending.md).', '',
                 '| Command | Id | Default keys |', '|---|---|---|']
    else:
        lines = ['# Exponential Code: Befehle und Tastenkürzel', '', NOTE[lang], '',
                 'Jeder Befehl der Befehlspalette (Strg+Umschalt+P oder F1) mit seinen Standardtasten. Tasten werden in',
                 '`keybindings.json` geändert (Strg+K Strg+S): `{ "key": "ctrl+alt+s", "command": "code.publish" }` fügt eine',
                 'hinzu, `{ "key": "ctrl+w", "command": "-workbench.closeEditor" }` entfernt eine. Auf dem Mac gilt Strg auch als',
                 'Cmd. Befehle, die Erweiterungen beitragen, stehen ebenfalls in der Palette (siehe erweitern.md).', '',
                 '| Befehl | Id | Standardtasten |', '|---|---|---|']
    missing = []
    for cid, skey in commands:
        label = en.get(skey)
        if label is None:
            missing.append(skey)
            label = skey
        if lang == 'ger-DE':
            label = de.get(label, label)
        lines.append('| %s | `%s` | %s |' % (cell(label), cid, ', '.join(key_label(k, lang) for k in keys.get(cid, []))))
    if lang == 'eng-US':
        lines += ['', 'In the editor, Monaco\'s own keys work as well (F12 go to definition, Ctrl+F find, Ctrl+H replace,',
                  'Alt+F1 accessibility help, Ctrl+/ toggle comment).', '']
    else:
        lines += ['', 'Im Editor gelten außerdem die Tasten von Monaco (F12 Gehe zu Definition, Strg+F Suchen, Strg+H Ersetzen,',
                  'Alt+F1 Hilfe zur Barrierefreiheit, Strg+/ Kommentar umschalten).', '']
    return '\n'.join(lines), missing


# ------------------------------------------------------------------ settings
def settings(lang):
    text = read('settings/code.ini.append.php')
    body = text[text.index('?') + 1:]
    sections = []
    comment = []
    current = None
    for raw in body.split('\n'):
        line = raw.strip()
        if line.startswith('*/') or line.startswith('#?ini'):
            continue
        m = re.match(r'^\[(\w+)\]$', line)
        if m:
            current = {'name': m.group(1), 'settings': []}
            sections.append(current)
            comment = []
            continue
        if line.startswith('#'):
            comment.append(line.lstrip('#').strip())
            continue
        if line == '':
            continue
        m = re.match(r'^([A-Za-z0-9_]+)(\[[^\]]*\])?(?:=(.*))?$', line)
        if not m or current is None:
            continue
        name, idx, value = m.group(1), m.group(2), m.group(3)
        entry = next((s for s in current['settings'] if s['name'] == name), None)
        if entry is None:
            entry = {'name': name, 'list': idx is not None, 'values': [], 'comment': ' '.join(comment)}
            current['settings'].append(entry)
        elif comment and not entry['comment']:
            entry['comment'] = ' '.join(comment)
        if value is not None:
            entry['values'].append((idx[1:-1] + '=' if idx and idx != '[]' else '') + value)
        comment = []
    if lang == 'eng-US':
        lines = ['# Exponential Code: settings (code.ini)', '', NOTE[lang], '',
                 'The settings of `extension/exp_code/settings/code.ini.append.php` with their defaults. Change them in',
                 '`settings/override/code.ini.append.php` (or a siteaccess), never in the extension. Lists marked "list"',
                 'add to the defaults; start them with an empty `Name[]` line to replace them.', '']
        head = ['| Setting | Default | What it does |', '|---|---|---|']
    else:
        lines = ['# Exponential Code: Einstellungen (code.ini)', '', NOTE[lang], '',
                 'Die Einstellungen von `extension/exp_code/settings/code.ini.append.php` mit ihren Vorgaben. Geändert werden',
                 'sie in `settings/override/code.ini.append.php` (oder einem Siteaccess), nie in der Erweiterung. Listen',
                 '("Liste") ergänzen die Vorgaben; eine leere Zeile `Name[]` zuerst ersetzt sie. Die Beschreibungen sind die',
                 'Kommentare der Einstellungsdatei und deshalb englisch.', '']
        head = ['| Einstellung | Vorgabe | Wirkung (Kommentar der Datei) |', '|---|---|---|']
    for s in sections:
        lines += ['## [%s]' % s['name'], ''] + head
        for e in s['settings']:
            default = '<br>'.join('`%s`' % cell(v) for v in e['values']) if e['values'] else ('(empty list)' if lang == 'eng-US' else '(leere Liste)')
            kind = (' (list)' if lang == 'eng-US' else ' (Liste)') if e['list'] else ''
            note = cell(e['comment']) or ('See above.' if lang == 'eng-US' else 'Siehe oben.')
            lines.append('| `%s`%s | %s | %s |' % (e['name'], kind, default, note))
        lines.append('')
    return '\n'.join(lines)


# ------------------------------------------------------------------ console commands
DE_COMMANDS = {
    'exp:addcodepolicies': 'Die Rolle Designer von Exponential Code: visual/read, edit und publish, begrenzt auf Design-Dateien (Probelauf ohne --apply).',
    'exp:code:install': 'Installiert ein optionales Werkzeug (phpactor, code-server): feste Version, SHA-256 geprüft, nach var/lib/<Werkzeug>/<Version>; Probelauf ohne --apply.',
    'exp:code:rollback': 'Listet die Veröffentlichungen, nimmt eine zurück (eine Datei oder ein benanntes Changeset) oder holt eine Datei aus einer Sicherung; Probelauf ohne --apply.',
    'exp:code:server': 'Startet code-server und seinen Single-Sign-on-Proxy: code-server auf 127.0.0.1 ohne eigenes Passwort, nur über den Proxy erreichbar. Nie als root.',
    'exp:code:status': 'Der Zustand von Exponential Code: Entwurfstabelle, Entwürfe, Editor-Bibliotheken, git, Wurzeln (nur lesend).',
    'exp:code:ws': 'Der WebSocket-Server von Exponential Code (gemeinsames Bearbeiten und, wenn eingeschaltet, das Terminal). Als Benutzer der Website, nie als root.',
}


def console_commands(lang):
    rows = []
    for name in sorted(os.listdir(os.path.join(ROOT, 'bin/php'))):
        if not name.endswith('.php'):
            continue
        src = read('bin/php/' + name)
        doc = src[src.index('/**') + 3:src.index('*/')]
        doc_lines = [re.sub(r'^\s*\* ?', '', l) for l in doc.split('\n')]
        alias = next((l.split()[1] for l in doc_lines if l.startswith('@alias')), 'ext:exp_code:' + name[:-4])
        desc, usage, in_usage = [], [], False
        for l in doc_lines:
            if l.startswith('@'):
                break
            if l.strip() == 'Usage:':
                in_usage = True
                continue
            if in_usage:
                if l.startswith('  '):
                    usage.append(l.strip())
                elif l.strip():
                    desc.append(l.strip())
            elif l.strip():
                desc.append(l.strip())
        opts = {}
        m = re.search(r"getOptions\(\s*'([^']*)'", src)
        for o in re.findall(r'\[([a-z-]+):?\]', m.group(1) if m else ''):
            om = re.search(r"'%s' => '([^']*)'" % re.escape(o), src)
            opts[o] = om.group(1) if om else ''
        rows.append((alias, name, ' '.join(desc), usage, opts))
    if lang == 'eng-US':
        lines = ['# Exponential Code: console commands', '', NOTE[lang], '',
                 'Run from the installation as the web site\'s user (`runuser -u <site user> -- ./console ...`). Each command',
                 'is also reachable as `ext:exp_code:<file name>`. Commands that change something are dry runs without',
                 '`--apply`.', '']
    else:
        lines = ['# Exponential Code: Konsolenbefehle', '', NOTE[lang], '',
                 'Aus der Installation als Benutzer der Website ausführen (`runuser -u <Website-Benutzer> -- ./console ...`).',
                 'Jeder Befehl ist auch als `ext:exp_code:<Dateiname>` erreichbar. Befehle, die etwas ändern, sind ohne',
                 '`--apply` Probeläufe. Die Optionen sind die Hilfetexte der Befehle (englisch).', '']
    for alias, name, desc, usage, opts in rows:
        lines += ['## `%s`' % alias, '', DE_COMMANDS.get(alias, desc) if lang == 'ger-DE' else desc, '']
        if usage:
            lines += ['```'] + usage + ['```', '']
        if opts:
            lines += (['| Option | |', '|---|---|'] if lang == 'eng-US' else ['| Option | |', '|---|---|'])
            lines += ['| `--%s` | %s |' % (o, cell(t)) for o, t in opts.items()]
            lines.append('')
        lines += [('Source: `bin/php/%s`' if lang == 'eng-US' else 'Quelle: `bin/php/%s`') % name, '']
    return '\n'.join(lines)


# ------------------------------------------------------------------ policies
DE_POLICIES = {
    'read': 'Dateien und ihre Override-Regeln sehen',
    'edit': 'Entwürfe von Dateien führen',
    'publish': 'Entwürfe in die Dateien veröffentlichen (mit Sicherung und git-Commit)',
    'git': 'Commit-Nachricht und Autor wählen, die Ansicht Quellcodeverwaltung, die Forge-Ansicht (Pull Requests, Reviews, Vorschläge)',
    'shell': 'Das Terminal und code-server (nur mit code.ini [ShellSettings] Shell=enabled; nur Administratoren)',
    'secrets': 'Geheimnis-Dateien öffnen und geheime Werte zeigen',
}


def policies(lang):
    src = read('modules/visual/module.php')
    funcs = re.findall(r"^// (.+)\n\$FunctionList\['(\w+)'\] = (\$expCodeScope|array\(\));", src, re.M)
    scope = re.findall(r"array\( 'Name' => '([^']+)', 'value' => '(\w+)' \)", src)
    views = re.findall(r"\$ViewList\['(\w+)'\] = array\((.*?)\);", src, re.S)
    if lang == 'eng-US':
        lines = ['# Exponential Code: policies', '', NOTE[lang], '',
                 'The policy functions of the module `visual` that Exponential Code adds (Roles and policies, module',
                 '"visual"). The classic kernel views of `visual` (toolbars, menus, the override pages) keep needing',
                 '`visual/*`. Administrators (`*/*`) have everything; `./console exp:addcodepolicies --apply` creates the',
                 'Designer role (read, edit and publish with the limitation "Design files").', '',
                 '| Function | Allows | Limitation |', '|---|---|---|']
    else:
        lines = ['# Exponential Code: Richtlinien', '', NOTE[lang], '',
                 'Die Richtlinien-Funktionen des Moduls `visual`, die Exponential Code hinzufügt (Rollen und Richtlinien,',
                 'Modul "visual"). Die klassischen Kernel-Ansichten von `visual` (Werkzeugleisten, Menüs, Override-Seiten)',
                 'brauchen weiter `visual/*`. Administratoren (`*/*`) haben alles; `./console exp:addcodepolicies --apply`',
                 'legt die Rolle Designer an (read, edit und publish mit der Begrenzung "Design files").', '',
                 '| Funktion | Erlaubt | Begrenzung |', '|---|---|---|']
    for comment, name, kind in funcs:
        limit = ('Scope: ' + ', '.join('%s (`%s`)' % s for s in scope)) if kind == '$expCodeScope' else ''
        lines.append('| `visual/%s` | %s | %s |' % (name, cell(DE_POLICIES.get(name, comment) if lang == 'ger-DE' else comment), limit))
    lines += ['', '## Views' if lang == 'eng-US' else '## Ansichten', '',
              '| View | Needs |' if lang == 'eng-US' else '| Ansicht | Braucht |', '|---|---|']
    for view, body in views:
        f = re.search(r"'functions' => array\( '(\w+)' \)", body)
        need = '`visual/%s`' % f.group(1) if f else ('a signed, short-lived token (no policy)' if lang == 'eng-US' else 'ein signiertes, kurzlebiges Token (keine Richtlinie)')
        lines.append('| `visual/%s` | %s |' % (view, need))
    lines.append('')
    return '\n'.join(lines), len(funcs)


def main():
    en, de = english_strings(), german_of()
    fails = 0
    pages = {}
    for lang in ('eng-US', 'ger-DE'):
        text, missing = shortcuts(lang, en, de)
        if missing:
            print('FAIL commands without a label: %s' % ', '.join(missing))
            fails += 1
        pages['doc/%s/shortcuts.md' % lang] = text
        pages['doc/%s/reference/settings.md' % lang] = settings(lang)
        pages['doc/%s/reference/console-commands.md' % lang] = console_commands(lang)
        text, n = policies(lang)
        if n != 6:
            print('FAIL %d policy functions found, 6 expected' % n)
            fails += 1
        pages['doc/%s/reference/policies.md' % lang] = text
    for path, text in sorted(pages.items()):
        target = os.path.join(ROOT, path)
        old = open(target, encoding='utf-8').read() if os.path.exists(target) else None
        if CHECK:
            if old != text:
                print('FAIL out of date: %s' % path)
                fails += 1
            continue
        os.makedirs(os.path.dirname(target), exist_ok=True)
        if old != text:
            with open(target, 'w', encoding='utf-8') as f:
                f.write(text)
        print('PASS %s (%d lines)' % (path, text.count('\n')))
    print('FAIL %d' % fails if fails else 'PASS all')
    sys.exit(1 if fails else 0)


main()
