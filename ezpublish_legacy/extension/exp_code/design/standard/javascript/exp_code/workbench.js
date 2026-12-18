/*
 * Exponential Code: the workbench of visual/code, visual/templatelist and visual/templateedit.
 *
 * Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * License: GNU General Public License v2.0 (or any later version)
 *
 * The page holds one element, #a4-code, with the configuration in data-config (code.php). This script builds the
 * workbench around it: activity bar, side bar (Explorer, Overrides, Drafts), tabs, the editor (Monaco from
 * exponential_editor_assets, a plain text field without it), the panel (Output, Problems), the status bar, the
 * command palette and the publish dialog. Everything on the server goes through visual/codeapi (expCodeApi).
 * No inline styles in the markup: the look is stylesheets/modules/code.css; only the side bar width and the
 * workbench height are set as custom properties.
 */
(function expCodeWorkbench() {
    'use strict';

    // the script is loaded in the page head: the workbench element exists once the document is parsed
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', expCodeWorkbench);
        return;
    }
    var root = document.getElementById('a4-code');
    if (!root || root.classList.contains('is-ready')) {
        return;
    }
    var config = {};
    try {
        config = JSON.parse(root.getAttribute('data-config') || '{}');
    } catch (e) {
        config = {};
    }
    var S = config.strings || {};

    function t(key, values) {
        var text = Object.prototype.hasOwnProperty.call(S, key) ? S[key] : key;
        if (values) {
            Object.keys(values).forEach(function (k) {
                text = text.split('%' + k).join(String(values[k]));
            });
        }
        return text;
    }

    // ---------------------------------------------------------------- small DOM helpers

    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) {
            Object.keys(attrs).forEach(function (k) {
                var v = attrs[k];
                if (v === null || v === undefined || v === false) {
                    return;
                }
                if (k === 'text') {
                    node.textContent = v;
                } else if (k === 'class') {
                    node.className = v;
                } else if (k.indexOf('on') === 0 && typeof v === 'function') {
                    node.addEventListener(k.substring(2), v);
                } else {
                    node.setAttribute(k, v === true ? '' : v);
                }
            });
        }
        (children || []).forEach(function (c) {
            if (c !== null && c !== undefined) {
                node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
            }
        });
        return node;
    }

    function icon(name) {
        return el('span', { 'class': 'codicon codicon-' + name, 'aria-hidden': 'true' });
    }

    function clear(node) {
        while (node.firstChild) {
            node.removeChild(node.firstChild);
        }
    }

    function basename(path) {
        var i = path.lastIndexOf('/');
        return i < 0 ? path : path.substring(i + 1);
    }

    // ---------------------------------------------------------------- the server

    function api(action, data) {
        var body = Object.assign({ action: action }, data || {});
        return fetch(config.api, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-Token': config.token || ''
            },
            body: JSON.stringify(body)
        }).then(function (response) {
            return response.text().then(function (text) {
                var json;
                try {
                    json = JSON.parse(text);
                } catch (e) {
                    json = { error: 'failed', message: text.substring(0, 300) };
                }
                if (!response.ok) {
                    var err = new Error(json.message || response.statusText);
                    err.status = response.status;
                    err.data = json;
                    throw err;
                }
                return json;
            });
        });
    }

    function failed(err) {
        if (err && err.data && err.data.error === 'reauth_required') {
            showReauth(err.data.url);
            return;
        }
        var message = err && err.message ? err.message : String(err);
        log(t('error', { message: message }), 'error');
        announce(t('error', { message: message }));
        if (err && err.data && err.data.output) {
            err.data.output.forEach(function (line) {
                log(line);
            });
        }
    }

    // ---------------------------------------------------------------- state

    var state = {
        bootstrap: null,
        tabs: [],            // { path, name, model, viewState, file, saved (draft or published text), published, dirty, drafted, virtual }
        active: null,
        view: config.view || 'explorer',
        siteAccess: config.siteAccess || '',
        filter: 'all',
        settings: {},
        keybindings: [],
        chord: null,
        sideHidden: false,
        panelHidden: false,
        monaco: null,
        editor: null,
        diff: null,
        problems: []
    };

    // ---------------------------------------------------------------- layout

    var ui = {};

    function build() {
        clear(root);
        root.classList.add('is-ready');
        ui.live = el('div', { 'class': 'a4-sr-only', role: 'status', 'aria-live': 'polite' });
        ui.activity = el('div', { 'class': 'a4-code-activity', role: 'toolbar', 'aria-orientation': 'vertical', 'aria-label': t('workspace') });
        [['explorer', 'files', t('explorer')], ['outline', 'symbol-structure', t('outline')], ['overrides', 'layers', t('overrides')], ['drafts', 'git-pull-request-draft', t('drafts')], ['tokens', 'symbol-color', t('tokens')], ['scm', 'source-control', t('sourceControl')], ['forge', 'git-pull-request', t('forge')], ['search', 'search', t('search')]].forEach(function (v) {
            var b = el('button', { type: 'button', 'class': 'a4-code-act', 'aria-pressed': 'false', 'data-view': v[0], 'aria-label': v[2], title: v[2],
                onclick: function () { showView(v[0]); } }, [icon(v[1])]);
            ui.activity.appendChild(b);
        });
        ui.activity.appendChild(el('span', { 'class': 'a4-code-act-gap', 'aria-hidden': 'true' }));
        ui.activity.appendChild(el('button', { type: 'button', 'class': 'a4-code-act', 'aria-label': t('commandPalette'), title: t('commandPalette') + ' (Ctrl+Shift+P)',
            onclick: function () { palette('>'); } }, [icon('symbol-event')]));
        ui.activity.appendChild(el('button', { type: 'button', 'class': 'a4-code-act', 'aria-label': t('settings'), title: t('settings'),
            onclick: function () { openVirtual('user:settings.json'); } }, [icon('settings-gear')]));

        ui.sideTitle = el('h2', { 'class': 'a4-code-side-title', id: 'a4-code-side-title' });
        ui.sideTools = el('div', { 'class': 'a4-code-side-tools' });
        ui.sideBody = el('div', { 'class': 'a4-code-side-body' });
        ui.side = el('aside', { 'class': 'a4-code-side', 'aria-labelledby': 'a4-code-side-title' }, [
            el('div', { 'class': 'a4-code-side-head' }, [ui.sideTitle, ui.sideTools]), ui.sideBody]);
        ui.sash = el('div', { 'class': 'a4-code-sash', role: 'separator', tabindex: '0', 'aria-orientation': 'vertical',
            'aria-label': t('toggleSidebar'), 'aria-valuemin': '160', 'aria-valuemax': '640', 'aria-valuenow': '280' });

        ui.tabs = el('div', { 'class': 'a4-code-tabs', role: 'group', 'aria-label': t('openEditors') });
        ui.crumbs = el('nav', { 'class': 'a4-code-crumbs', 'aria-label': t('workspace') });
        ui.banner = el('div', { 'class': 'a4-code-banner', hidden: true });
        ui.editorHost = el('div', { 'class': 'a4-code-editor', id: 'a4-code-editor' });
        ui.empty = el('div', { 'class': 'a4-code-empty' }, [el('p', { text: t('noFile', { key: 'Ctrl+P' }) })]);
        ui.panelTabs = el('div', { 'class': 'a4-code-panel-tabs', role: 'toolbar', 'aria-label': t('output') });
        ui.output = el('div', { 'class': 'a4-code-output', role: 'log', 'aria-label': t('output'), tabindex: '0' });
        ui.problems = el('ul', { 'class': 'a4-code-problems', 'aria-label': t('errors') });
        [['output', t('output')], ['problems', t('errors')]].forEach(function (p) {
            ui.panelTabs.appendChild(el('button', { type: 'button', 'aria-pressed': 'false', 'class': 'a4-code-ptab', 'data-panel': p[0],
                onclick: function () { showPanel(p[0]); } }, [p[1]]));
        });
        ui.panelTabs.appendChild(el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-label': t('togglePanel'), title: t('togglePanel') + ' (Ctrl+J)',
            onclick: function () { togglePanel(); } }, [icon('close')]));
        ui.panel = el('section', { 'class': 'a4-code-panel', 'aria-label': t('output') }, [ui.panelTabs, ui.output, ui.problems]);
        ui.assetView = el('div', { 'class': 'a4-code-asset', hidden: true, tabindex: '0' });
        ui.center = el('div', { 'class': 'a4-code-center' }, [ui.editorHost, ui.assetView, ui.empty]);
        ui.previewPane = el('section', { 'class': 'a4-code-preview', hidden: true, 'aria-label': t('preview') });
        ui.row = el('div', { 'class': 'a4-code-row-split' }, [ui.center, ui.previewPane]);
        ui.main = el('div', { 'class': 'a4-code-main' }, [ui.tabs, ui.crumbs, ui.banner, ui.row, ui.panel]);

        ui.statusPath = el('span', { 'class': 'a4-code-st' });
        ui.statusDraft = el('span', { 'class': 'a4-code-st' });
        ui.statusPos = el('span', { 'class': 'a4-code-st' });
        ui.statusLang = el('span', { 'class': 'a4-code-st' });
        ui.saSelect = el('select', { 'class': 'a4-code-st-select', 'aria-label': t('siteAccess'), title: t('siteAccess'),
            onchange: function () { state.siteAccess = ui.saSelect.value; refreshOverrides(); } });
        ui.publishBtn = el('button', { type: 'button', 'class': 'a4-code-st-btn', disabled: true, onclick: function () { publishDialog(); } },
            [icon('cloud-upload'), ' ' + t('publish')]);
        ui.previewBtn = el('button', { type: 'button', 'class': 'a4-code-st-btn', 'aria-pressed': 'false', title: t('preview') + ' (Ctrl+K V)',
            onclick: function () { togglePreview(); } }, [icon('open-preview'), ' ' + t('preview')]);
        ui.focusBtn = el('button', { type: 'button', 'class': 'a4-code-st-btn', 'aria-pressed': 'false', title: t('focusMode') + ' (Ctrl+K Z)',
            onclick: function () { toggleFocus(); } }, [icon('screen-full'), ' ' + t('focusMode')]);
        ui.status = el('footer', { 'class': 'a4-code-status' }, [
            ui.statusPath, ui.statusDraft, el('span', { 'class': 'a4-code-st-gap' }), ui.statusPos, ui.statusLang,
            el('label', { 'class': 'a4-code-st' }, [icon('globe'), ' ', ui.saSelect]), ui.publishBtn, ui.previewBtn, ui.focusBtn]);

        ui.body = el('div', { 'class': 'a4-code-body' }, [ui.activity, ui.side, ui.sash, ui.main]);
        root.appendChild(ui.live);
        root.appendChild(ui.body);
        root.appendChild(ui.status);
        sash();
        showPanel('output');
        fit();
        window.addEventListener('resize', fit);
    }

    // the workbench fills the content area down to the bottom of the window: no page scroll
    function fit() {
        if (document.documentElement.classList.contains('a4-code-focus')) {
            root.style.removeProperty('--a4-code-height');
        } else {
            var rect = root.getBoundingClientRect();
            var top = rect.top + window.pageYOffset;
            // what the admin frame draws below the workbench (footer, margins) stays on screen too; where a side
            // column is taller than the window (the classic admin), the page scrolls anyway and the workbench keeps
            // its minimum height inside the window
            var below = Math.max(0, document.documentElement.scrollHeight - (top + rect.height));
            var h = Math.max(360, Math.min(window.innerHeight - top - 4, window.innerHeight - top - below - 4));
            root.style.setProperty('--a4-code-height', h + 'px');
        }
        if (state.editor) {
            state.editor.layout();
        }
        if (state.diff) {
            state.diff.layout();
        }
    }

    function sash() {
        var dragging = false;
        function setWidth(w) {
            w = Math.max(160, Math.min(640, Math.round(w)));
            root.style.setProperty('--a4-code-side-w', w + 'px');
            ui.sash.setAttribute('aria-valuenow', String(w));
            try { window.localStorage.setItem('exp-code-side-w', String(w)); } catch (e) { /* not remembered */ }
            fit();
        }
        try {
            var saved = parseInt(window.localStorage.getItem('exp-code-side-w') || '', 10);
            if (saved) { setWidth(saved); }
        } catch (e) { /* storage blocked */ }
        ui.sash.addEventListener('pointerdown', function (e) {
            dragging = true;
            ui.sash.setPointerCapture(e.pointerId);
        });
        ui.sash.addEventListener('pointermove', function (e) {
            if (dragging) {
                setWidth(e.clientX - ui.side.getBoundingClientRect().left);
            }
        });
        ui.sash.addEventListener('pointerup', function () { dragging = false; });
        ui.sash.addEventListener('keydown', function (e) {
            var w = ui.side.getBoundingClientRect().width;
            if (e.key === 'ArrowLeft') { setWidth(w - 16); e.preventDefault(); }
            if (e.key === 'ArrowRight') { setWidth(w + 16); e.preventDefault(); }
        });
    }

    function announce(text) {
        ui.live.textContent = '';
        window.setTimeout(function () { ui.live.textContent = text; }, 30);
    }

    function log(line, kind) {
        var time = new Date().toTimeString().substring(0, 8);
        ui.output.appendChild(el('div', { 'class': 'a4-code-log' + (kind ? ' is-' + kind : '') }, [el('time', { text: time }), ' ' + line]));
        ui.output.scrollTop = ui.output.scrollHeight;
    }

    function showPanel(which) {
        Array.prototype.forEach.call(ui.panelTabs.querySelectorAll('[data-panel]'), function (b) {
            b.setAttribute('aria-pressed', b.getAttribute('data-panel') === which ? 'true' : 'false');
        });
        ui.output.hidden = which !== 'output';
        ui.problems.hidden = which !== 'problems';
        if (ui.terminal) {
            ui.terminal.hidden = which !== 'terminal';
            if (which === 'terminal' && state.term) { state.term.xterm.focus(); }
        }
        if (state.panelHidden) {
            togglePanel();
        }
    }

    function togglePanel() {
        state.panelHidden = !state.panelHidden;
        root.classList.toggle('is-panel-hidden', state.panelHidden);
        fit();
    }

    function toggleSide() {
        state.sideHidden = !state.sideHidden;
        root.classList.toggle('is-side-hidden', state.sideHidden);
        fit();
    }

    function toggleFocus() {
        var on = !document.documentElement.classList.contains('a4-code-focus');
        document.documentElement.classList.toggle('a4-code-focus', on);
        ui.focusBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        fit();
        announce(t('focusMode') + (on ? ' +' : ' -'));
    }

    // ---------------------------------------------------------------- side bar views

    function showView(view) {
        state.view = view;
        Array.prototype.forEach.call(ui.activity.querySelectorAll('[data-view]'), function (b) {
            var on = b.getAttribute('data-view') === view;
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
            b.classList.toggle('is-active', on);
        });
        if (state.sideHidden) {
            toggleSide();
        }
        clear(ui.sideTools);
        clear(ui.sideBody);
        if (view === 'explorer') {
            explorer();
        } else if (view === 'overrides') {
            overridesView();
        } else if (view === 'drafts') {
            draftsView();
        } else if (view === 'outline') {
            outlineView();
        } else if (view === 'tokens') {
            tokensView();
        } else if (view === 'scm') {
            scmView();
        } else if (view === 'forge') {
            forgeView();
        } else if (view === 'ai') {
            aiView();
        } else if (view.indexOf('contrib:') === 0) {
            contributedView(view);
        } else if (view === 'search') {
            searchView();
        }
    }

    // Explorer: the roots of the workspace, folders loaded when opened. A tree with arrow keys.
    function explorer() {
        ui.sideTitle.textContent = t('explorer');
        var filter = el('select', { 'class': 'a4-code-side-select', 'aria-label': t('filter'),
            onchange: function () { state.filter = filter.value; showView('explorer'); } }, [
            el('option', { value: 'all', text: t('workspace') }),
            el('option', { value: 'design', text: t('designOnly') }),
            el('option', { value: 'drafts', text: t('drafts') })]);
        filter.value = state.filter;
        ui.sideTools.appendChild(filter);
        ui.sideTools.appendChild(el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-label': t('refresh'), title: t('refresh'),
            onclick: function () { showView('explorer'); } }, [icon('refresh')]));
        var tree = el('ul', { 'class': 'a4-code-tree', role: 'tree', 'aria-label': t('explorer') });
        ui.sideBody.appendChild(tree);
        if (state.filter === 'drafts') {
            (state.bootstrap.drafts || []).forEach(function (d) {
                tree.appendChild(fileItem({ name: basename(d.path), path: d.path, type: 'file' }, 1));
            });
            if (!state.bootstrap.drafts.length) {
                ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('noDrafts') }));
            }
        } else {
            state.bootstrap.roots.forEach(function (r) {
                if (state.filter === 'design' && !/^(design|ext:)/.test(r.id)) {
                    return;
                }
                tree.appendChild(dirItem({ name: r.label, path: r.path, type: 'dir', root: true }, 1));
            });
        }
        treeKeys(tree);
        var first = tree.querySelector('[role=treeitem]');
        if (first) {
            first.setAttribute('tabindex', '0');
        }
    }

    function dirItem(entry, level) {
        var group = el('ul', { role: 'group', hidden: true });
        var row = el('div', { 'class': 'a4-code-row' + (entry.root ? ' is-root' : '') }, [
            icon('chevron-right'), icon(entry.root ? 'root-folder' : 'folder'), el('span', { 'class': 'a4-code-name', text: entry.name })]);
        var li = el('li', { role: 'treeitem', 'aria-expanded': 'false', 'aria-level': String(level), tabindex: '-1', 'data-path': entry.path, title: entry.path || entry.name },
            [row, group]);
        var loaded = false;
        function toggle() {
            var open = li.getAttribute('aria-expanded') !== 'true';
            li.setAttribute('aria-expanded', open ? 'true' : 'false');
            group.hidden = !open;
            if (open && !loaded) {
                loaded = true;
                group.appendChild(el('li', { 'class': 'a4-code-note', role: 'none', text: t('loading') }));
                api('tree', { path: entry.path }).then(function (res) {
                    clear(group);
                    res.entries.forEach(function (e) {
                        if (state.filter === 'design' && e.type === 'file' && !e.design) {
                            return;
                        }
                        group.appendChild(e.type === 'dir' ? dirItem(e, level + 1) : fileItem(e, level + 1));
                    });
                }).catch(function (err) {
                    clear(group);
                    loaded = false;
                    failed(err);
                });
            }
        }
        li.expToggle = toggle;
        row.addEventListener('click', function (e) { e.stopPropagation(); focusItem(li); toggle(); });
        return li;
    }

    function fileItem(entry, level) {
        var draft = (state.bootstrap.drafts || []).some(function (d) { return d.path === entry.path; });
        var li = el('li', { role: 'treeitem', 'aria-level': String(level), tabindex: '-1', 'data-path': entry.path, title: entry.path }, [
            el('div', { 'class': 'a4-code-row' }, [el('span', { 'class': 'a4-code-twist' }), icon(entry.secret ? 'lock' : 'file'),
                el('span', { 'class': 'a4-code-name', text: entry.name }),
                draft ? el('span', { 'class': 'a4-code-mark', title: t('hasDraft'), text: 'D' }) : null])]);
        li.expOpen = function () { openFile(entry.path); };
        li.addEventListener('click', function (e) { e.stopPropagation(); focusItem(li); li.expOpen(); });
        return li;
    }

    function focusItem(li) {
        var tree = li.closest('[role=tree]');
        Array.prototype.forEach.call(tree.querySelectorAll('[role=treeitem][tabindex="0"]'), function (x) { x.setAttribute('tabindex', '-1'); });
        li.setAttribute('tabindex', '0');
        li.focus();
    }

    function visibleItems(tree) {
        return Array.prototype.filter.call(tree.querySelectorAll('[role=treeitem]'), function (li) {
            return !li.closest('[hidden]');
        });
    }

    function treeKeys(tree) {
        tree.addEventListener('keydown', function (e) {
            var li = e.target.closest('[role=treeitem]');
            if (!li) {
                return;
            }
            var items = visibleItems(tree);
            var i = items.indexOf(li);
            if (e.key === 'ArrowDown' && i < items.length - 1) { focusItem(items[i + 1]); e.preventDefault(); }
            else if (e.key === 'ArrowUp' && i > 0) { focusItem(items[i - 1]); e.preventDefault(); }
            else if (e.key === 'ArrowRight' && li.expToggle && li.getAttribute('aria-expanded') === 'false') { li.expToggle(); e.preventDefault(); }
            else if (e.key === 'ArrowLeft') {
                if (li.expToggle && li.getAttribute('aria-expanded') === 'true') { li.expToggle(); }
                else { var parent = li.parentNode.closest('[role=treeitem]'); if (parent) { focusItem(parent); } }
                e.preventDefault();
            } else if (e.key === 'Enter' || e.key === ' ') {
                if (li.expToggle) { li.expToggle(); } else if (li.expOpen) { li.expOpen(); }
                e.preventDefault();
            } else if (e.key === 'Home') { focusItem(items[0]); e.preventDefault(); }
            else if (e.key === 'End') { focusItem(items[items.length - 1]); e.preventDefault(); }
        });
    }

    // Overrides: the rules of the open file, a page's winning template, and every source template with its chain
    function overridesView() {
        ui.sideTitle.textContent = t('overrides');
        ui.sideTools.appendChild(el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-label': t('refresh'), title: t('refresh'),
            onclick: function () { refreshOverrides(); } }, [icon('refresh')]));
        var url = el('input', { type: 'text', 'class': 'a4-code-input', 'aria-label': t('goToUrl'), placeholder: t('typeUrl') });
        url.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
                goToUrl(url.value);
            }
        });
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'class': 'a4-code-label', text: t('goToUrl') }), url]));
        ui.fileRules = el('div', { 'class': 'a4-code-rules' });
        ui.sideBody.appendChild(ui.fileRules);
        var filter = el('input', { type: 'search', 'class': 'a4-code-input', 'aria-label': t('filter'), placeholder: t('filter'), value: config.filter || '' });
        var list = el('ul', { 'class': 'a4-code-list', 'aria-label': t('overrides') });
        var timer = null;
        filter.addEventListener('input', function () {
            window.clearTimeout(timer);
            timer = window.setTimeout(function () { loadSources(list, filter.value); }, 250);
        });
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [filter]));
        ui.sideBody.appendChild(list);
        ui.sourceList = list;
        ui.sourceFilter = filter;
        loadSources(list, filter.value);
        renderFileRules();
    }

    function refreshOverrides() {
        if (state.view === 'overrides') {
            showView('overrides');
        }
        var tab = activeTab();
        if (tab && !tab.virtual && tab.file && tab.file.design) {
            api('overrides', { path: tab.path, siteAccess: state.siteAccess }).then(function (res) {
                tab.file.overrides = res.places;
                renderFileRules();
            }).catch(failed);
        }
    }

    function loadSources(list, filter) {
        clear(list);
        list.appendChild(el('li', { 'class': 'a4-code-note', text: t('loading') }));
        api('sources', { filter: filter, siteAccess: state.siteAccess }).then(function (res) {
            clear(list);
            res.sources.forEach(function (s) {
                var item = el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', 'aria-expanded': 'false' }, [
                    el('span', { 'class': 'a4-code-name', text: s.source }), el('span', { 'class': 'a4-tag', text: String(s.rules) })])]);
                var btn = item.firstChild;
                btn.addEventListener('click', function () {
                    var open = btn.getAttribute('aria-expanded') !== 'true';
                    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
                    var old = item.querySelector('.a4-code-chain');
                    if (old) { item.removeChild(old); }
                    if (open) {
                        api('sources', { source: s.source, siteAccess: state.siteAccess }).then(function (r) {
                            item.appendChild(chainList(r.chain));
                        }).catch(failed);
                    }
                });
                list.appendChild(item);
            });
            if (!res.sources.length) {
                list.appendChild(el('li', { 'class': 'a4-code-note', text: t('noMatches') }));
            }
        }).catch(function (err) { clear(list); failed(err); });
    }

    function chainList(chain) {
        var ul = el('ul', { 'class': 'a4-code-chain' });
        if (!chain) {
            return ul;
        }
        if (chain.base) {
            ul.appendChild(el('li', {}, [el('span', { 'class': 'a4-code-label', text: t('base') }), ' ', fileLink(chain.base, chain.base_exists)]));
        }
        chain.rules.forEach(function (r) {
            var conds = Object.keys(r.conditions || {}).map(function (k) { return k + '=' + r.conditions[k]; }).join(', ');
            ul.appendChild(el('li', {}, [el('span', { 'class': 'a4-code-label', text: t('rule') + ' ' + r.name }), ' ',
                r.file ? fileLink(r.file, r.exists) : el('em', { text: t('missing') }),
                conds ? el('div', { 'class': 'a4-code-cond', text: t('conditions') + ': ' + conds }) : null]));
        });
        var manage = config.base.replace(/\/visual\/code$/, '/visual/templateview') + chain.source;
        ul.appendChild(el('li', {}, [el('a', { href: manage, text: t('manageRules', { source: chain.source }) })]));
        ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { overrideWizard(chain.source); } }, [t('newOverride')])]));
        return ul;
    }

    function fileLink(path, exists) {
        path = path.replace(/^\.\//, '');
        return el('button', { type: 'button', 'class': 'a4-code-link', title: path, onclick: function () { openFile(path); } },
            [path + (exists === false ? ' (' + t('missing') + ')' : '')]);
    }

    function renderFileRules() {
        if (!ui.fileRules || state.view !== 'overrides') {
            return;
        }
        clear(ui.fileRules);
        var tab = activeTab();
        if (!tab || tab.virtual || !tab.file || !tab.file.design) {
            return;
        }
        if (tab.file.overrides === undefined) {
            tab.file.overrides = null;
            ui.fileRules.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
            api('overrides', { path: tab.path, siteAccess: state.siteAccess }).then(function (res) {
                tab.file.overrides = res.places;
                renderFileRules();
            }).catch(function (err) { tab.file.overrides = undefined; failed(err); });
            return;
        }
        if (tab.file.overrides === null) {
            return;
        }
        ui.fileRules.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('rulesOf', { file: basename(tab.path) }) }));
        var places = tab.file.overrides || [];
        if (!places.length) {
            ui.fileRules.appendChild(el('p', { 'class': 'a4-code-note', text: t('noRules') }));
        }
        places.forEach(function (p) {
            ui.fileRules.appendChild(el('p', { 'class': 'a4-code-note' }, [el('strong', { text: p.source }), ' (' + (p.role === 'base' ? t('base') : t('rule') + ' ' + p.rule) + ')']));
            ui.fileRules.appendChild(chainList(p.chain));
        });
    }

    function goToUrl(value) {
        if (!value) {
            return;
        }
        api('resolveUrl', { url: value, siteAccess: state.siteAccess }).then(function (res) {
            var line = t('winner', { name: res.node.name, file: res.file || '-' }) + (res.rule ? ' ' + t('winnerRule', { rule: res.rule }) : '');
            log(line);
            announce(line);
            if (res.file && res.readable) {
                openFile(res.file.replace(/^\.\//, ''));
            }
        }).catch(failed);
    }

    // Outline of the open file, and for a template where it is used
    function outlineView() {
        clear(ui.sideTools);
        clear(ui.sideBody);
        ui.sideTitle.textContent = t('outline');
        var tab = activeTab();
        if (!tab || !tab.model || !state.lang) {
            ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('noFile', { key: 'Ctrl+P' }) }));
            return;
        }
        var list = el('ul', { 'class': 'a4-code-tree', role: 'tree', 'aria-label': t('outline') });
        ui.sideBody.appendChild(list);
        state.lang.outline(tab.model).then(function (symbols) {
            function add(parent, syms, level) {
                syms.forEach(function (s) {
                    var li = el('li', { role: 'treeitem', 'aria-level': String(level), tabindex: '-1', 'aria-expanded': s.children && s.children.length ? 'true' : null }, [
                        el('div', { 'class': 'a4-code-row' }, [icon(s.kind === 13 ? 'symbol-variable' : s.kind === 2 ? 'symbol-namespace' : s.kind === 4 ? 'symbol-class' : 'symbol-method'),
                            el('span', { 'class': 'a4-code-name', text: s.name }), el('span', { 'class': 'a4-code-palette-hint', text: String(s.range.startLineNumber) })])]);
                    li.expOpen = function () {
                        state.editor.revealLineInCenter(s.range.startLineNumber);
                        state.editor.setPosition({ lineNumber: s.range.startLineNumber, column: s.selectionRange.startColumn });
                        state.editor.focus();
                    };
                    li.addEventListener('click', function (e) { e.stopPropagation(); li.expOpen(); });
                    parent.appendChild(li);
                    if (s.children && s.children.length) {
                        var group = el('ul', { role: 'group' });
                        li.appendChild(group);
                        add(group, s.children, level + 1);
                    }
                });
            }
            add(list, symbols, 1);
            if (!symbols.length) {
                ui.sideBody.insertBefore(el('p', { 'class': 'a4-code-note', text: t('noSymbols') }), list);
            }
            treeKeys(list);
            var first = list.querySelector('[role=treeitem]');
            if (first) { first.setAttribute('tabindex', '0'); }
        });
        if (!tab.virtual) {
            timelineSection(tab);
        }
        if (/\/templates\/.+\.tpl$/.test(tab.path)) {
            var used = el('div', { 'class': 'a4-code-rules a4-code-used' });
            ui.sideBody.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('whereUsed') }));
            ui.sideBody.appendChild(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-code-side-btn', onclick: function () { whereUsed(tab, used); } }, [t('findUses')]));
            ui.sideBody.appendChild(used);
        }
    }

    function whereUsed(tab, host) {
        clear(host);
        host.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
        api('whereUsed', { path: tab.path, siteAccess: state.siteAccess }).then(function (r) {
            clear(host);
            host.appendChild(el('p', { 'class': 'a4-code-note', text: t('usesOf', { needle: r.needle, count: r.includes.length }) + (r.complete ? '' : ' ' + t('incomplete')) }));
            var ul = el('ul', { 'class': 'a4-code-list' });
            r.includes.forEach(function (i) {
                ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', title: i.text, onclick: function () {
                    openFile(i.path).then(function () { if (state.editor) { state.editor.revealLineInCenter(i.line); state.editor.setPosition({ lineNumber: i.line, column: 1 }); } });
                } }, [icon('references'), el('span', { 'class': 'a4-code-name', text: i.path + ':' + i.line })])]));
            });
            host.appendChild(ul);
            (r.rules || []).forEach(function (p) {
                host.appendChild(el('p', { 'class': 'a4-code-note' }, [el('strong', { text: p.source }), ' (' + (p.role === 'base' ? t('base') : t('rule') + ' ' + p.rule) + ')']));
            });
        }).catch(function (err) { clear(host); failed(err); });
    }

    function symbolCrumb() {
        var tab = activeTab();
        if (!tab || !tab.model || !state.lang || !state.editor) {
            return;
        }
        var line = state.editor.getPosition().lineNumber;
        state.lang.outline(tab.model).then(function (symbols) {
            var path = [];
            (function walk(list) {
                list.forEach(function (s) {
                    if (s.range.startLineNumber <= line && s.range.endLineNumber >= line) {
                        path.push(s.name.split(' ')[0]);
                        walk(s.children || []);
                    }
                });
            }(symbols));
            renderCrumbs(path);
        });
    }

    // The override wizard: a rule and its template, the target chosen per action
    function overrideWizard(source) {
        api('overrideTargets').then(function (r) {
            var src = el('input', { id: 'a4-code-ow-source', type: 'text', 'class': 'a4-code-input', value: source || '/node/view/full.tpl' });
            var name = el('input', { id: 'a4-code-ow-name', type: 'text', 'class': 'a4-code-input', value: '' });
            var target = el('select', { id: 'a4-code-ow-target', 'class': 'a4-code-input' }, r.targets.map(function (x) { return el('option', { value: x.spec, text: x.label }); }));
            var sa = el('select', { id: 'a4-code-ow-sa', 'class': 'a4-code-input' }, state.bootstrap.siteAccesses.map(function (x) { return el('option', { value: x, text: x }); }));
            if (state.siteAccess) { sa.value = state.siteAccess; }
            var rows = [];
            var conds = el('div', { 'class': 'a4-code-field' }, [el('span', { 'class': 'a4-code-label', text: t('conditions') })]);
            for (var i = 0; i < 3; i++) {
                var k = el('select', { 'class': 'a4-code-input', 'aria-label': t('conditionKey', { n: i + 1 }) }, [el('option', { value: '', text: '-' })].concat(r.keys.map(function (x) { return el('option', { value: x, text: x }); })));
                var v = el('input', { type: 'text', 'class': 'a4-code-input', 'aria-label': t('conditionValue', { n: i + 1 }) });
                if (i === 0) { k.value = 'class_identifier'; }
                rows.push([k, v]);
                conds.appendChild(el('div', { 'class': 'a4-code-pair' }, [k, v]));
            }
            var result = el('div', { 'class': 'a4-code-wizard-result', role: 'status' });
            function request() {
                var c = {};
                rows.forEach(function (row) { if (row[0].value && row[1].value) { c[row[0].value] = row[1].value; } });
                return { source: src.value, name: name.value, conditions: c, target: target.value, siteAccess: sa.value };
            }
            function plan() {
                clear(result);
                result.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
                api('overridePlan', request()).then(function (p) {
                    clear(result);
                    result.appendChild(el('p', {}, [el('strong', { text: p.path }), p.from ? ' (' + t('copyOf', { file: p.from }) + ')' : '']));
                    result.appendChild(el('pre', { 'class': 'a4-code-diff', text: p.diff || '' }));
                    p.problems.forEach(function (x) { result.appendChild(el('p', { 'class': 'a4-code-note is-warn', text: x })); });
                }).catch(function (err) { clear(result); result.appendChild(el('p', { 'class': 'a4-code-note is-warn', text: err.message })); });
                return false;
            }
            modal(t('newOverride'), [
                el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-ow-source', 'class': 'a4-code-label', text: t('sourceTemplate') }), src]),
                conds,
                el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-ow-name', 'class': 'a4-code-label', text: t('ruleName') }), name]),
                el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-ow-target', 'class': 'a4-code-label', text: t('ruleTarget') }), target]),
                el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-ow-sa', 'class': 'a4-code-label', text: t('siteAccess') }), sa]),
                result
            ], [{ label: t('preview'), run: plan }, { label: t('createOverride'), primary: true, run: function () {
                api('overrideApply', request()).then(function (p) {
                    (p.output || []).forEach(function (l) { log(l); });
                    announce(t('overrideCreated', { name: p.name }));
                    openFile(p.path);
                }).catch(failed);
            } }]);
        }).catch(failed);
    }

    // ------------------------------------------------------------ C3: preview, compare with overridden, assets, tokens

    var preview = { open: false, url: '', node: '', live: true, inspect: false, theme: '' };

    function togglePreview() {
        preview.open = !preview.open;
        ui.previewPane.hidden = !preview.open;
        ui.previewBtn.setAttribute('aria-pressed', preview.open ? 'true' : 'false');
        root.classList.toggle('has-preview', preview.open);
        if (preview.open && !ui.previewFrame) {
            buildPreview();
        }
        fit();
    }

    function buildPreview() {
        var node = el('input', { id: 'a4-code-pv-node', type: 'text', 'class': 'a4-code-input', value: preview.node || '2', 'aria-label': t('previewNode') });
        var sa = el('select', { 'class': 'a4-code-input', 'aria-label': t('siteAccess') },
            state.bootstrap.siteAccesses.map(function (x) { return el('option', { value: x, text: x }); }));
        sa.value = state.bootstrap.siteAccesses.indexOf('site') >= 0 ? 'site' : state.bootstrap.siteAccesses[0];
        var lang = el('select', { 'class': 'a4-code-input', 'aria-label': t('language') }, [el('option', { value: '', text: t('siteLanguage') })]);
        var width = el('select', { 'class': 'a4-code-input', 'aria-label': t('previewWidth') }, [['full', t('widthFull')], ['1280', t('widthDesktop')],
            ['768', t('widthTablet')], ['375', t('widthPhone')]].map(function (w) { return el('option', { value: w[0], text: w[1] }); }));
        var theme = el('select', { 'class': 'a4-code-input', 'aria-label': t('previewTheme') }, [['', t('themeSite')], ['light', t('themeLight')], ['dark', t('themeDark')]]
            .map(function (w) { return el('option', { value: w[0], text: w[1] }); }));
        var live = el('input', { type: 'checkbox', id: 'a4-code-pv-live', checked: true });
        var inspect = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', 'aria-pressed': 'false', title: t('inspectHint') }, [icon('inspect'), ' ' + t('inspect')]);
        var go = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary' }, [t('previewShow')]);
        ui.previewNewWin = el('a', { 'class': 'a4-btn a4-btn-small', href: '#', target: '_blank', rel: 'noopener', hidden: true }, [icon('link-external'), ' ' + t('openWindow')]);
        ui.previewFrame = el('iframe', { 'class': 'a4-code-preview-frame', title: t('preview'), src: 'about:blank' });
        ui.previewStage = el('div', { 'class': 'a4-code-preview-stage', 'data-width': 'full', tabindex: '0', role: 'region', 'aria-label': t('preview') }, [ui.previewFrame]);
        ui.previewPane.appendChild(el('div', { 'class': 'a4-code-preview-bar' }, [node, sa, lang, width, theme,
            el('label', { 'class': 'a4-code-check', 'for': 'a4-code-pv-live' }, [live, ' ' + t('liveReload')]), inspect, go, ui.previewNewWin]));
        ui.previewPane.appendChild(ui.previewStage);
        function load() {
            preview.node = node.value;
            api('previewUrl', { node: node.value, siteAccess: sa.value, language: lang.value }).then(function (r) {
                preview.url = r.url;
                ui.previewNewWin.href = r.url;
                ui.previewNewWin.hidden = false;
                if (lang.options.length === 1) {
                    r.languages.forEach(function (l) { lang.appendChild(el('option', { value: l, text: l })); });
                }
                ui.previewFrame.src = r.url;
                log(t('previewOf', { name: r.node.name, sa: sa.value }));
            }).catch(failed);
        }
        go.addEventListener('click', load);
        node.addEventListener('keydown', function (e) { if (e.key === 'Enter') { load(); } });
        lang.addEventListener('change', load);
        sa.addEventListener('change', load);
        width.addEventListener('change', function () { ui.previewStage.setAttribute('data-width', width.value); });
        theme.addEventListener('change', function () { preview.theme = theme.value; applyPreviewTheme(); });
        live.addEventListener('change', function () { preview.live = live.checked; });
        inspect.addEventListener('click', function () {
            preview.inspect = !preview.inspect;
            inspect.setAttribute('aria-pressed', preview.inspect ? 'true' : 'false');
            announce(t('inspect') + (preview.inspect ? ' +' : ' -'));
        });
        ui.previewFrame.addEventListener('load', function () { applyPreviewTheme(); hookInspect(); });
        load();
    }

    function previewReload() {
        if (preview.open && preview.live && preview.url && ui.previewFrame) {
            window.clearTimeout(preview.timer);
            preview.timer = window.setTimeout(function () {
                try { ui.previewFrame.contentWindow.location.reload(); } catch (e) { ui.previewFrame.src = preview.url; }
            }, 300);
        }
    }

    function previewDoc() {
        try {
            return ui.previewFrame.contentDocument;
        } catch (e) {
            return null;
        }
    }

    function applyPreviewTheme() {
        var doc = previewDoc();
        if (!doc || !doc.documentElement) {
            return;
        }
        if (preview.theme) {
            doc.documentElement.setAttribute('data-a4-theme', preview.theme);
            doc.documentElement.setAttribute('data-theme', preview.theme);
            doc.documentElement.style.colorScheme = preview.theme;
        } else {
            doc.documentElement.style.colorScheme = '';
        }
    }

    // the template a node of the preview comes from: the innermost START/STOP debug comment pair around it
    function templateOf(doc, node) {
        var walker = doc.createTreeWalker(doc, NodeFilter.SHOW_COMMENT);
        var stack = [];
        var c;
        while ((c = walker.nextNode())) {
            if (!(c.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)) {
                break;
            }
            var m = /^\s*(START|STOP): including template: (\S+)/.exec(c.nodeValue);
            if (m && m[1] === 'START') {
                stack.push(m[2]);
            } else if (m && stack.length) {
                stack.pop();
            }
        }
        return stack.length ? stack[stack.length - 1] : null;
    }

    function hookInspect() {
        var doc = previewDoc();
        if (!doc) {
            log(t('inspectCrossOrigin'), 'warn');
            return;
        }
        var ring = getComputedStyle(document.documentElement).getPropertyValue('--a4-ring').trim();
        var last = null;
        doc.addEventListener('mouseover', function (e) {
            if (!preview.inspect) { return; }
            if (last) { last.style.outline = ''; }
            last = e.target;
            last.style.outline = '2px solid ' + (ring || 'currentColor');
        }, true);
        doc.addEventListener('mouseout', function () { if (last) { last.style.outline = ''; } }, true);
        doc.addEventListener('click', function (e) {
            if (!preview.inspect) { return; }
            e.preventDefault();
            e.stopPropagation();
            var file = templateOf(doc, e.target);
            if (!file) {
                log(t('inspectNone'), 'warn');
                return;
            }
            file = file.replace(/^\.\//, '');
            log(t('inspectFound', { file: file }));
            openFile(file);
        }, true);
    }

    function compareOverridden() {
        var tab = activeTab();
        if (!tab || tab.virtual || !tab.model) {
            return;
        }
        api('compareBase', { path: tab.path, siteAccess: state.siteAccess }).then(function (r) {
            compare(undefined, r.content);
            log(t('comparedWith', { base: r.base, source: r.source }));
            var u = r.upstream || {};
            if (u.baseChanged) {
                var body = [el('p', { text: t('upstreamChanged', { count: (u.commits || []).length, since: (u.since || '').substring(0, 10), how: u.how }) })];
                var list = el('ul', { 'class': 'a4-code-list' });
                (u.commits || []).forEach(function (c) { list.appendChild(el('li', { 'class': 'a4-code-note', text: c.hash + ' ' + c.date.substring(0, 10) + ' ' + c.author + ': ' + c.subject })); });
                body.push(list);
                if (u.diff) {
                    body.push(el('pre', { 'class': 'a4-code-diff', text: u.diff }));
                }
                modal(t('upstreamTitle', { base: r.base }), body, []);
            } else {
                log(u.since ? t('upstreamNone', { since: u.since.substring(0, 10), how: u.how }) : t('upstreamUnknown'));
            }
        }).catch(failed);
    }

    function openAsset(path, asImage) {
        return api('assetInfo', { path: path }).then(function (info) {
            var name = path + (asImage ? ' (image)' : '');
            var existing = state.tabs.filter(function (x) { return x.path === name; })[0];
            if (existing) {
                activate(name);
                return existing;
            }
            var tab = { path: name, realPath: path, name: basename(path), asset: info, virtual: 'asset',
                file: { readOnly: true, language: info.type, canPublish: false }, published: '', saved: '', dirty: false, drafted: false };
            state.tabs.push(tab);
            activate(name);
            return tab;
        }).catch(failed);
    }

    function formatBytes(n) {
        return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n > 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
    }

    function renderAsset(tab) {
        var a = tab.asset;
        clear(ui.assetView);
        var meta = [a.type, formatBytes(a.size)];
        if (a.width) {
            meta.push(a.width + ' x ' + a.height + ' px');
        }
        ui.assetView.appendChild(el('h2', { 'class': 'a4-code-h3', text: tab.realPath }));
        ui.assetView.appendChild(el('p', { 'class': 'a4-code-note', text: meta.join(' - ') }));
        if (a.kind === 'image' && a.data) {
            ui.assetView.appendChild(el('div', { 'class': 'a4-code-asset-stage' }, [el('img', { src: 'data:' + a.type + ';base64,' + a.data, alt: tab.name, 'class': 'a4-code-asset-img' })]));
        } else if (a.kind === 'font' && a.data && window.FontFace) {
            var family = 'expcode-' + tab.name.replace(/[^a-z0-9]/gi, '');
            var bytes = Uint8Array.from(atob(a.data), function (ch) { return ch.charCodeAt(0); });
            new FontFace(family, bytes.buffer).load().then(function (face) {
                document.fonts.add(face);
                var sample = el('div', { 'class': 'a4-code-font-sample' });
                sample.style.fontFamily = family;
                ['The quick brown fox jumps over the lazy dog', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789'].forEach(function (line) {
                    sample.appendChild(el('p', { text: line }));
                });
                ui.assetView.insertBefore(sample, ui.assetView.children[2] || null);
            }).catch(function () { ui.assetView.appendChild(el('p', { 'class': 'a4-code-note', text: t('readOnlyBinary') })); });
        } else {
            ui.assetView.appendChild(el('p', { 'class': 'a4-code-note', text: t('readOnlyBinary') }));
        }
        ui.assetView.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('whereUsed') + ' (' + a.used.length + ')' }));
        var ul = el('ul', { 'class': 'a4-code-list' });
        a.used.forEach(function (u) {
            ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', title: u.text, onclick: function () {
                openFile(u.path).then(function () { if (state.editor) { state.editor.revealLineInCenter(u.line); } });
            } }, [icon('references'), el('span', { 'class': 'a4-code-name', text: u.path + ':' + u.line })])]));
        });
        ui.assetView.appendChild(ul);
        ui.assetView.appendChild(el('p', { 'class': 'a4-code-note', text: t('imageEditorNote') }));
    }

    // Tokens: the light and dark values of a design's tokens, color pickers, contrast checks; edits go into a draft
    var FG = ['--a4-ink', '--a4-muted', '--a4-accent-text', '--a4-bad', '--a4-ok', '--a4-warn', '--a4-info'];

    function parseColor(v) {
        if (!v) { return null; }
        var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim());
        if (m) {
            var h = m[1].length === 3 ? m[1].replace(/./g, '$&$&') : m[1];
            return [parseInt(h.substring(0, 2), 16), parseInt(h.substring(2, 4), 16), parseInt(h.substring(4, 6), 16)];
        }
        m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(v.trim());
        return m ? [+m[1], +m[2], +m[3]] : null;
    }

    function luminance(c) {
        var a = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
        return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }

    function contrastRatio(a, b) {
        var l1 = luminance(a);
        var l2 = luminance(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function contrastBadge(ratio) {
        var level = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : t('contrastFail');
        return el('span', { 'class': 'a4-tag ' + (ratio < 4.5 ? 'is-bad' : ratio >= 7 ? 'is-ok' : 'is-info'), text: ratio.toFixed(2) + ' ' + level });
    }

    function resolveToken(tokens, value, mode, depth) {
        var m = /^var\(\s*(--[\w-]+)/.exec(value || '');
        if (m && tokens[m[1]] && (depth || 0) < 5) {
            return resolveToken(tokens, tokens[m[1]][mode] || tokens[m[1]].light, mode, (depth || 0) + 1);
        }
        return value;
    }

    function tokensView() {
        ui.sideTitle.textContent = t('tokens');
        var path = el('input', { id: 'a4-code-tk-file', type: 'text', 'class': 'a4-code-input', value: state.tokenFile || 'design/admin4/stylesheets/components.css' });
        var load = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small' }, [t('refresh')]);
        var host = el('div', {});
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'class': 'a4-code-label', 'for': 'a4-code-tk-file', text: t('tokenFile') }), path, load]));
        ui.sideBody.appendChild(host);
        function render() {
            state.tokenFile = path.value;
            clear(host);
            api('tokens', { path: path.value }).then(function (r) {
                var tokens = r.tokens;
                var surface = tokens['--a4-surface'] || {};
                var bg = { light: parseColor(resolveToken(tokens, surface.light, 'light')), dark: parseColor(resolveToken(tokens, surface.dark, 'dark')) };
                var list = el('ul', { 'class': 'a4-code-tokens', 'aria-label': t('tokens') });
                Object.keys(tokens).forEach(function (name) {
                    var tk = tokens[name];
                    if (!parseColor(resolveToken(tokens, tk.light, 'light')) && !parseColor(resolveToken(tokens, tk.dark, 'dark'))) {
                        return;
                    }
                    var row = el('li', { 'class': 'a4-code-token' }, [el('code', { 'class': 'a4-code-token-name', text: name })]);
                    ['light', 'dark'].forEach(function (mode) {
                        var raw = tk[mode];
                        var c = parseColor(resolveToken(tokens, raw, mode));
                        var cell = el('div', { 'class': 'a4-code-token-cell' }, [el('span', { 'class': 'a4-code-label', text: mode === 'light' ? t('themeLight') : t('themeDark') })]);
                        if (raw && c && /^#[0-9a-f]{3,6}$/i.test(raw.trim())) {
                            var hex = '#' + c.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
                            var picker = el('input', { type: 'color', value: hex, 'aria-label': name + ' ' + (mode === 'light' ? t('themeLight') : t('themeDark')) });
                            picker.addEventListener('change', function () { editToken(path.value, tk[mode + 'Line'], name, picker.value); });
                            cell.appendChild(picker);
                        }
                        cell.appendChild(el('span', { 'class': 'a4-code-token-value', text: raw || '-' }));
                        if (c && FG.indexOf(name) >= 0 && bg[mode]) {
                            cell.appendChild(contrastBadge(contrastRatio(c, bg[mode])));
                        }
                        row.appendChild(cell);
                    });
                    list.appendChild(row);
                });
                host.appendChild(el('p', { 'class': 'a4-code-note', text: t('tokensNote') }));
                host.appendChild(list);
            }).catch(failed);
        }
        load.addEventListener('click', render);
        render();
    }

    function editToken(file, line, name, value) {
        if (!line) {
            return;
        }
        openFile(file).then(function (tab) {
            if (!tab || !tab.model || tab.file.readOnly) {
                announce(t('readOnly'));
                return;
            }
            var text = tab.model.getLineContent(line);
            var updated = text.replace(new RegExp('(' + name.replace(/-/g, '\\-') + '\\s*:\\s*)([^;]+)'), '$1' + value);
            if (updated === text) {
                return;
            }
            tab.model.pushEditOperations([], [{ range: new state.monaco.Range(line, 1, line, text.length + 1), text: updated }], function () { return null; });
            state.editor.revealLineInCenter(line);
            saveDraft(tab).then(function () { log(t('tokenChanged', { name: name, value: value })); showView('tokens'); });
        });
    }

    // ------------------------------------------------------------ C7: contributions, AI, logs, touch mode, AAA

    // window.ExpCode.register({ commands, languages, snippets, panels, fileActions }) for other extensions
    var contrib = { panels: [], fileActions: [], snippets: [], pending: [] };

    function contributionContext() {
        return {
            openFile: function (path, line) {
                return openFile(path).then(function () { if (line && state.editor) { state.editor.revealLineInCenter(line); state.editor.setPosition({ lineNumber: line, column: 1 }); } });
            },
            activePath: function () { var tab = activeTab(); return tab && !tab.virtual ? tab.path : null; },
            getText: function () { var tab = activeTab(); return tab ? textOf(tab) : ''; },
            getSelection: function () { return state.editor ? state.editor.getModel().getValueInRange(state.editor.getSelection()) : ''; },
            insertText: function (text) {
                if (state.editor) { state.editor.executeEdits('contribution', [{ range: state.editor.getSelection(), text: String(text) }]); }
            },
            log: function (line) { log(String(line)); },
            monaco: function () { return state.monaco; }
        };
    }

    function registerContribution(spec) {
        spec = spec || {};
        (spec.commands || []).forEach(function (c) {
            if (!c || !c.id || typeof c.run !== 'function') { return; }
            S['contrib:' + c.id] = c.label || c.id;
            COMMANDS.push([c.id, 'contrib:' + c.id, function () { c.run(contributionContext()); }]);
            if (c.keys) { DEFAULT_KEYS.push([String(c.keys).toLowerCase(), c.id]); }
        });
        (spec.languages || []).forEach(function (l) {
            if (state.monaco && l && l.id) {
                state.monaco.languages.register({ id: l.id, extensions: l.extensions || [], aliases: l.aliases || [l.id] });
                if (l.monarch) { state.monaco.languages.setMonarchTokensProvider(l.id, l.monarch); }
            }
        });
        (spec.snippets || []).forEach(function (sn) { contrib.snippets.push(sn); });
        (spec.panels || []).forEach(function (p) {
            if (!p || !p.id || typeof p.render !== 'function') { return; }
            contrib.panels.push(p);
            if (ui.activity) {
                var b = el('button', { type: 'button', 'class': 'a4-code-act', 'aria-pressed': 'false', 'data-view': 'contrib:' + p.id, 'aria-label': p.label || p.id, title: p.label || p.id,
                    onclick: function () { showView('contrib:' + p.id); } }, [icon(p.icon || 'extensions')]);
                ui.activity.insertBefore(b, ui.activity.querySelector('.a4-code-act-gap'));
            }
        });
        (spec.fileActions || []).forEach(function (a) {
            if (!a || !a.id || typeof a.run !== 'function') { return; }
            contrib.fileActions.push(a);
            S['contrib:' + a.id] = a.label || a.id;
            COMMANDS.push([a.id, 'contrib:' + a.id, function () {
                var tab = activeTab();
                if (tab && !tab.virtual && (!a.when || a.when(tab.path))) { a.run(tab.path, contributionContext()); } else { announce(t('noAccess')); }
            }]);
        });
        parseKeybindings();
        registerSnippets();
    }

    var snippetLanguages = {};

    function registerSnippets() {
        if (!state.monaco) { return; }
        contrib.snippets.forEach(function (sn) {
            if (snippetLanguages[sn.language]) { return; }
            snippetLanguages[sn.language] = true;
            state.monaco.languages.registerCompletionItemProvider(sn.language, {
                provideCompletionItems: function (model, position) {
                    var word = model.getWordUntilPosition(position);
                    var range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
                    return { suggestions: contrib.snippets.filter(function (x) { return x.language === sn.language; }).map(function (x) {
                        return { label: x.label, kind: state.monaco.languages.CompletionItemKind.Snippet, insertText: x.body, detail: x.detail || '',
                            insertTextRules: state.monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet, range: range };
                    }) };
                }
            });
        });
    }

    window.ExpCode = { register: function (spec) { if (state.bootstrap) { registerContribution(spec); } else { contrib.pending.push(spec); } }, version: '0.0.0.1' };

    function loadContributions() {
        var c = state.bootstrap.contributions || { scripts: [], snippets: [], problems: [] };
        (c.problems || []).forEach(function (p) { log('contribution: ' + p, 'warn'); });
        contrib.snippets = contrib.snippets.concat(c.snippets || []);
        contrib.pending.splice(0).forEach(registerContribution);
        registerSnippets();
        (c.scripts || []).forEach(function (src) {
            loadScript(src).catch(function () { log('contribution: ' + src + ' did not load', 'warn'); });
        });
    }

    function contributedView(id) {
        var p = contrib.panels.filter(function (x) { return 'contrib:' + x.id === id; })[0];
        if (!p) { return; }
        ui.sideTitle.textContent = p.label || p.id;
        try { p.render(ui.sideBody, contributionContext()); } catch (e) { log('contribution ' + p.id + ': ' + e.message, 'error'); }
    }

    // the AI panel: nothing is sent until "Ask"; the selection or the file only when ticked
    function aiView() {
        ui.sideTitle.textContent = t('aiPanel');
        if (!state.bootstrap.ai) {
            ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('aiOff') }));
            return;
        }
        var q = el('textarea', { id: 'a4-code-ai-q', 'class': 'a4-code-input a4-code-forge-input', rows: '4' });
        var sel = el('input', { type: 'checkbox', id: 'a4-code-ai-sel' });
        var file = el('input', { type: 'checkbox', id: 'a4-code-ai-file' });
        var answer = el('div', { 'class': 'a4-code-ai-answer', role: 'region', 'aria-live': 'polite', 'aria-label': t('aiAnswer'), tabindex: '0' });
        var insert = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', hidden: true }, [t('aiInsert')]);
        var ask = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary' }, [t('aiAsk')]);
        ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('aiPrivacy') }));
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-ai-q', 'class': 'a4-code-label', text: t('aiQuestion') }), q,
            el('label', { 'class': 'a4-code-check', 'for': 'a4-code-ai-sel' }, [sel, ' ' + t('aiWithSelection')]),
            el('label', { 'class': 'a4-code-check', 'for': 'a4-code-ai-file' }, [file, ' ' + t('aiWithFile')]), ask]));
        ui.sideBody.appendChild(answer);
        ui.sideBody.appendChild(insert);
        var last = '';
        ask.addEventListener('click', function () {
            var tab = activeTab();
            var context = '';
            if (tab && !tab.virtual && state.editor) {
                if (file.checked) { context = textOf(tab); } else if (sel.checked) { context = state.editor.getModel().getValueInRange(state.editor.getSelection()); }
            }
            clear(answer);
            answer.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
            api('ai', { question: q.value, context: context, path: tab && !tab.virtual ? tab.path : '' }).then(function (r) {
                clear(answer);
                last = r.text;
                answer.appendChild(el('pre', { 'class': 'a4-code-diff a4-code-ai-text', text: r.text }));
                answer.appendChild(el('p', { 'class': 'a4-code-note', text: r.model }));
                insert.hidden = !state.editor;
                log(t('aiAnswered', { bytes: context.length }));
            }).catch(function (err) { clear(answer); failed(err); });
        });
        insert.addEventListener('click', function () {
            var m = /```[\w-]*\n([\s\S]*?)```/.exec(last);
            contributionContext().insertText(m ? m[1] : last);
        });
    }

    // log lines that name a file and a line
    function showLogs() {
        if (!ui.logs) {
            ui.logs = el('div', { 'class': 'a4-code-output', role: 'region', 'aria-label': t('logs'), tabindex: '0' });
            ui.panel.appendChild(ui.logs);
            ui.panelTabs.insertBefore(el('button', { type: 'button', 'aria-pressed': 'false', 'class': 'a4-code-ptab', 'data-panel': 'logs',
                onclick: function () { showLogs(); } }, [t('logs')]), ui.panelTabs.lastChild);
        }
        showPanel('logs');
        clear(ui.logs);
        ui.logs.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
        api('logEntries').then(function (r) {
            clear(ui.logs);
            var ul = el('ul', { 'class': 'a4-code-list' });
            r.entries.forEach(function (e) {
                ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', disabled: !e.exists, title: e.message, onclick: function () {
                    contributionContext().openFile(e.path, e.line);
                } }, [icon(e.log === 'error.log' ? 'error' : 'warning'), el('span', { 'class': 'a4-code-palette-hint', text: e.time }),
                    el('span', { 'class': 'a4-code-name', text: e.path + ':' + e.line + ' ' + e.message })])]));
            });
            ui.logs.appendChild(r.entries.length ? ul : el('p', { 'class': 'a4-code-note', text: t('noLogEntries') }));
        }).catch(function (err) { clear(ui.logs); failed(err); });
    }

    // touch mode: CodeMirror 6 in place of Monaco on phones and tablets (or by setting)
    function touchMode() {
        var choice = state.settings['workbench.editor'] || 'auto';
        if (choice === 'codemirror') { return true; }
        if (choice === 'monaco') { return false; }
        return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 1100);
    }

    function cmLanguage(path) {
        var L = window.ExpCM.languages;
        if (/\.(tpl|stpl|html?|twig)$/.test(path)) { return L.html(); }
        if (/\.css$/.test(path)) { return L.css(); }
        if (/\.m?js$/.test(path)) { return L.javascript(); }
        if (/\.php$/.test(path)) { return L.php(); }
        if (/\.json$/.test(path)) { return L.json(); }
        if (/\.(xml|ts|svg)$/.test(path)) { return L.xml(); }
        return [];
    }

    function cmShow(tab) {
        if (!window.ExpCM || !ui.cmHost) { return; }
        var C = window.ExpCM;
        if (ui.cm) { ui.cm.destroy(); }
        ui.cm = new C.EditorView({
            parent: ui.cmHost,
            state: C.EditorState.create({ doc: tab.plainText || '', extensions: [C.basicSetup, C.keymap.of([C.indentWithTab]), cmLanguage(tab.path),
                C.EditorState.readOnly.of(!!tab.file.readOnly), C.EditorView.contentAttributes.of({ 'aria-label': tab.path }),
                C.EditorView.updateListener.of(function (u) {
                    if (u.docChanged) { tab.plainText = u.state.doc.toString(); changed(tab); }
                })] })
        });
        // the scroller is reachable by keyboard and named (axe: scrollable-region-focusable)
        ui.cm.scrollDOM.setAttribute('tabindex', '0');
        ui.cm.scrollDOM.setAttribute('role', 'region');
        ui.cm.scrollDOM.setAttribute('aria-label', tab.path);
    }

    // the AAA contrast mode of the workbench (and Monaco's high-contrast theme)
    function applyContrast() {
        var aaa = state.settings['workbench.contrast'] === 'aaa';
        root.classList.toggle('is-aaa', aaa);
        if (aaa && state.monaco) {
            state.monaco.editor.setTheme(document.documentElement.getAttribute('data-a4-theme') === 'dark' ? 'hc-black' : 'hc-light');
        }
    }

    // ------------------------------------------------------------ C6: forges (GitHub, GitLab, Gitea), code-server

    function forgeView() {
        ui.sideTitle.textContent = t('forge');
        if (!state.bootstrap.access.git.length) {
            ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('needsGit') }));
            return;
        }
        var repo = el('select', { 'class': 'a4-code-side-select', 'aria-label': t('repository') });
        ui.sideTools.appendChild(repo);
        var bar = el('div', { 'class': 'a4-code-toggles a4-code-forge-tabs', role: 'toolbar', 'aria-label': t('forge') });
        var host = el('div', { 'class': 'a4-code-forge' });
        ui.sideBody.appendChild(bar);
        ui.sideBody.appendChild(host);
        var mode = 'pulls';
        var push = false;
        [['pulls', t('pullRequests')], ['issues', t('issues')], ['propose', t('propose')]].forEach(function (m) {
            bar.appendChild(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', 'data-mode': m[0], 'aria-pressed': m[0] === mode ? 'true' : 'false',
                onclick: function () {
                    mode = m[0];
                    Array.prototype.forEach.call(bar.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false'); });
                    load();
                } }, [m[1]]));
        });
        function load() {
            clear(host);
            if (!repo.value && repo.options.length === 0) { return; }
            if (mode === 'propose') { return proposeForm(); }
            host.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
            api(mode === 'pulls' ? 'forgePulls' : 'forgeIssues', { repository: repo.value }).then(function (r) {
                clear(host);
                var items = mode === 'pulls' ? r.pulls : r.issues;
                var ul = el('ul', { 'class': 'a4-code-list' });
                items.forEach(function (it) {
                    ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', title: it.title, onclick: function () {
                        if (mode === 'pulls') { pullDetail(it.number); } else { window.open(it.url, '_blank', 'noopener'); }
                    } }, [icon(mode === 'pulls' ? 'git-pull-request' : 'issues'), el('span', { 'class': 'a4-code-palette-hint', text: '#' + it.number }),
                        el('span', { 'class': 'a4-code-name', text: it.title }), el('span', { 'class': 'a4-tag', text: it.state })])]));
                });
                host.appendChild(items.length ? ul : el('p', { 'class': 'a4-code-note', text: t('nothingOpen') }));
            }).catch(function (err) { clear(host); failed(err); });
        }
        function pullDetail(number) {
            clear(host);
            host.appendChild(el('p', { 'class': 'a4-code-note', text: t('loading') }));
            api('forgePull', { repository: repo.value, number: number }).then(function (r) {
                clear(host);
                var p = r.pull;
                host.appendChild(el('h3', { 'class': 'a4-code-h3', text: '#' + p.number + ' ' + p.title }));
                host.appendChild(el('p', { 'class': 'a4-code-note', text: p.author + ' - ' + p.head + ' -> ' + p.base + ' - ' + p.state }));
                if (p.body) { host.appendChild(el('p', { 'class': 'a4-code-forge-body', text: p.body })); }
                host.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('filesChanged') + ' (' + r.files.length + ')' }));
                var fl = el('ul', { 'class': 'a4-code-list' });
                r.files.forEach(function (f) {
                    fl.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn', onclick: function () {
                        modal(f.path, [el('pre', { 'class': 'a4-code-diff', text: f.patch || '-' })], []);
                    } }, [el('span', { 'class': 'a4-tag is-mono', text: f.status.charAt(0).toUpperCase() }), el('span', { 'class': 'a4-code-name', text: f.path })])]));
                });
                host.appendChild(fl);
                host.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('comments') + ' (' + r.comments.length + ')' }));
                r.comments.forEach(function (c) {
                    host.appendChild(el('div', { 'class': 'a4-code-forge-comment' }, [el('p', { 'class': 'a4-code-note', text: c.author + (c.path ? ' - ' + c.path + ':' + c.line : '') }),
                        el('p', { 'class': 'a4-code-forge-body', text: c.body })]));
                });
                var box = el('textarea', { id: 'a4-code-forge-comment', 'class': 'a4-code-input a4-code-forge-input', rows: '3' });
                host.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-forge-comment', 'class': 'a4-code-label', text: t('addComment') }), box,
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary', onclick: function () {
                        if (!box.value.trim()) { return; }
                        api('forgeComment', { repository: repo.value, number: number, body: box.value }).then(function () {
                            log(t('commented', { number: number }), 'ok');
                            pullDetail(number);
                        }).catch(failed);
                    } }, [t('comment')]),
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { review('approve'); } }, [icon('check'), ' ' + t('approve')]),
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { review('request_changes'); } }, [icon('request-changes'), ' ' + t('requestChanges')]),
                    el('a', { href: p.url, target: '_blank', rel: 'noopener', 'class': 'a4-btn a4-btn-small' }, [icon('link-external'), ' ' + t('openOnForge')])]));
                function review(event) {
                    api('forgeReview', { repository: repo.value, number: number, event: event, body: box.value }).then(function (x) {
                        log(t('reviewed', { number: number, state: x.state }), 'ok');
                        announce(t('reviewed', { number: number, state: x.state }));
                        pullDetail(number);
                    }).catch(failed);
                }
            }).catch(function (err) { clear(host); failed(err); });
        }
        function proposeForm() {
            if (!push) {
                host.appendChild(el('p', { 'class': 'a4-code-note', text: t('pushDisabled') }));
                return;
            }
            api('changesets').then(function (r) {
                var pick = el('select', { id: 'a4-code-pr-journal', 'class': 'a4-code-input' }, r.journal.filter(function (e) { return !e.reverted && e.commits.length; }).map(function (e) {
                    return el('option', { value: e.id, text: (e.name || e.paths[0]) + ' (' + e.commits.join(', ') + ')' });
                }));
                var branch = el('input', { id: 'a4-code-pr-branch', type: 'text', 'class': 'a4-code-input', value: 'exp-code/' + new Date().toISOString().substring(0, 10) });
                var title = el('input', { id: 'a4-code-pr-title', type: 'text', 'class': 'a4-code-input' });
                host.appendChild(el('p', { 'class': 'a4-code-note', text: t('proposeExplain') }));
                host.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-pr-journal', 'class': 'a4-code-label', text: t('changeset') }), pick,
                    el('label', { 'for': 'a4-code-pr-branch', 'class': 'a4-code-label', text: t('branch') }), branch,
                    el('label', { 'for': 'a4-code-pr-title', 'class': 'a4-code-label', text: t('title') }), title,
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary', onclick: function () {
                        api('forgePropose', { repository: repo.value, journal: pick.value, branch: branch.value, title: title.value }).then(function (x) {
                            (x.output || []).forEach(function (l) { log(l, 'ok'); });
                            announce(t('proposed', { number: x.pull.number }));
                            mode = 'pulls';
                            load();
                        }).catch(failed);
                    } }, [t('propose')])]));
            }).catch(failed);
        }
        repo.addEventListener('change', load);
        api('forgeRepos').then(function (r) {
            push = r.push;
            r.repositories.forEach(function (x) { repo.appendChild(el('option', { value: x.id, text: x.label + ' (' + x.forge + ': ' + x.project + ')' })); });
            if (r.repositories.length) { load(); } else { host.appendChild(el('p', { 'class': 'a4-code-note', text: t('noForges') })); }
        }).catch(failed);
    }

    function openCodeServer() {
        api('codeServerLink').then(function (r) {
            window.open(r.url, '_blank', 'noopener');
            log(t('codeServerOpened'));
        }).catch(failed);
    }

    // ------------------------------------------------------------ C5: soft locks, merge, co-editing, the terminal

    function loadScript(src) {
        return new Promise(function (resolve, reject) {
            if (document.querySelector('script[data-exp-src="' + src + '"]')) { resolve(); return; }
            var s = el('script', { src: src, 'data-exp-src': src });
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    // a UMD library: through Monaco's AMD loader when it is on the page (the library then defines a module, not a global)
    function loadModule(src, global) {
        if (window.require && window.require.config && window.define && window.define.amd) {
            return new Promise(function (resolve, reject) { window.require([src], resolve, reject); });
        }
        return loadScript(src).then(function () { return window[global]; });
    }

    function loadCss(href) {
        if (!document.querySelector('link[data-exp-href="' + href + '"]')) {
            document.head.appendChild(el('link', { rel: 'stylesheet', href: href, 'data-exp-href': href }));
        }
    }

    // a soft lock while a file is open for editing; the others see who edits it
    function lockTab(tab) {
        if (!tab || tab.virtual || !tab.file || tab.file.readOnly) {
            return;
        }
        api('lock', { path: tab.path }).then(function (r) {
            tab.lockOthers = r.others;
            if (tab.path === state.active) { renderBanner(); }
        }).catch(function () { /* the lock is a courtesy */ });
    }

    function unlockTab(tab) {
        if (tab && !tab.virtual) {
            api('unlock', { path: tab.path }).catch(function () { /* expires anyway */ });
        }
    }

    window.setInterval(function () {
        state.tabs.forEach(function (tab) { lockTab(tab); });
    }, 240000);

    function mergeDraft(tab) {
        tab = tab || activeTab();
        if (!tab || !tab.model) {
            return;
        }
        api('mergeDraft', { path: tab.path }).then(function (r) {
            tab.model.setValue(r.content);
            tab.saved = r.content;
            tab.baseHash = r.hash;
            tab.drafted = true;
            tab.dirty = false;
            if (tab.file.draft) { tab.file.draft.outdated = false; }
            tab.problems = r.lines.filter(function (l, i) { return i % 4 === 0; }).map(function (l) {
                return { severity: 'error', source: 'merge', line: l, column: 1, message: t('conflictHere') };
            });
            renderProblems(allProblems(tab));
            renderTabs();
            renderBanner();
            renderStatus();
            log(r.conflicts ? t('mergedConflicts', { count: r.conflicts, file: tab.path }) : t('mergedClean', { file: tab.path }), r.conflicts ? 'warn' : 'ok');
            announce(r.conflicts ? t('mergedConflicts', { count: r.conflicts, file: tab.name }) : t('mergedClean', { file: tab.name }));
            if (r.conflicts) { showPanel('problems'); }
        }).catch(failed);
    }

    // co-editing: Yjs over the WebSocket (Velocity or exp:code:ws); without it the soft locks remain
    function toggleCoedit() {
        var tab = activeTab();
        if (!tab || tab.virtual || !tab.model || !state.monaco) {
            return;
        }
        if (tab.collab) {
            stopCoedit(tab, t('coeditStopped'));
            return;
        }
        if (!state.bootstrap.coedit || !config.collab) {
            log(t('coeditUnavailable'), 'warn');
            announce(t('coeditUnavailable'));
            return;
        }
        loadScript(config.collab + '/exp-collab.js').then(function () {
            return api('wsTicket', { kind: 'coedit', path: tab.path });
        }).then(function (r) {
            var C = window.ExpCollab;
            var doc = new C.Y.Doc();
            var text = doc.getText('content');
            var provider = new C.WebsocketProvider(r.url, 'room', doc, { params: { ticket: r.ticket }, maxBackoffTime: 600000 });
            var colors = ['#c2410c', '#1d4ed8', '#047857', '#7c3aed', '#b91c1c'];
            provider.awareness.setLocalStateField('user', { name: state.bootstrap.user.name, color: colors[Math.floor(Math.random() * colors.length)] });
            var collab = { doc: doc, provider: provider, binding: null, connected: false };
            tab.collab = collab;
            var seeded = false;
            function bind() {
                if (collab.binding || tab.collab !== collab) { return; }
                if (text.length === 0 && !seeded) {
                    seeded = true;
                    text.insert(0, tab.model.getValue());
                }
                collab.binding = new C.MonacoBinding(text, tab.model, new Set([state.editor]), provider.awareness);
                log(t('coeditOn', { file: tab.path }), 'ok');
                announce(t('coeditOn', { file: tab.name }));
                renderStatus();
            }
            provider.on('sync', function (synced) { if (synced) { bind(); } });
            provider.on('status', function (e) {
                if (e.status === 'connected') {
                    collab.connected = true;
                    // alone in the room: nobody answers the sync, the open text starts the document
                    window.setTimeout(bind, 1500);
                } else if (e.status === 'disconnected' && collab.connected) {
                    // a ticket is good for one connection: no reconnect
                    stopCoedit(tab, t('coeditStopped'));
                }
            });
            provider.on('connection-error', function () { if (!collab.connected) { stopCoedit(tab, t('coeditFailed')); } });
            provider.awareness.on('change', function () { renderStatus(); });
        }).catch(failed);
    }

    function stopCoedit(tab, why) {
        var c = tab.collab;
        if (!c) { return; }
        tab.collab = null;
        try { if (c.binding) { c.binding.destroy(); } } catch (e) { /* gone */ }
        try { c.provider.disconnect(); c.provider.destroy(); } catch (e) { /* gone */ }
        try { c.doc.destroy(); } catch (e) { /* gone */ }
        log(why);
        renderStatus();
    }

    function coeditCount(tab) {
        if (!tab || !tab.collab) { return 0; }
        return tab.collab.provider.awareness.getStates().size;
    }

    // the terminal: a bottom panel tab, xterm.js over the WebSocket; only when enabled and for administrators
    function openTerminal() {
        if (!state.bootstrap.shell) {
            log(t('shellUnavailable'), 'warn');
            announce(t('shellUnavailable'));
            return;
        }
        if (!ui.terminal) {
            ui.terminal = el('div', { 'class': 'a4-code-terminal', role: 'region', 'aria-label': t('terminal') });
            ui.panel.appendChild(ui.terminal);
            ui.panelTabs.insertBefore(el('button', { type: 'button', 'aria-pressed': 'false', 'class': 'a4-code-ptab', 'data-panel': 'terminal',
                onclick: function () { showPanel('terminal'); } }, [t('terminal')]), ui.panelTabs.lastChild);
        }
        showPanel('terminal');
        if (state.term && state.term.ws && state.term.ws.readyState <= 1) {
            state.term.xterm.focus();
            return;
        }
        loadCss(config.xterm + '/css/xterm.css');
        var libs = {};
        loadModule(config.xterm + '/lib/xterm.js', 'Terminal').then(function (m) {
            libs.Terminal = m.Terminal || m;
            return loadModule(config.fit + '/addon-fit.js', 'FitAddon');
        }).then(function (m) {
            libs.FitAddon = m.FitAddon || m;
            return api('wsTicket', { kind: 'shell' });
        }).then(function (r) {
            clear(ui.terminal);
            var cs = getComputedStyle(document.documentElement);
            var xterm = new libs.Terminal({ cols: 120, rows: 32, cursorBlink: true, fontFamily: cs.getPropertyValue('--a4-mono').trim() || 'monospace',
                theme: { background: cs.getPropertyValue('--a4-code-bg').trim(), foreground: cs.getPropertyValue('--a4-code-ink').trim() },
                screenReaderMode: true });
            var fit = new libs.FitAddon();
            xterm.loadAddon(fit);
            xterm.open(ui.terminal);
            var ws = new WebSocket(r.url + '?ticket=' + encodeURIComponent(r.ticket));
            state.term = { xterm: xterm, ws: ws };
            ws.onmessage = function (e) {
                var m;
                try { m = JSON.parse(e.data); } catch (err) { return; }
                if (m.type === 'output') { xterm.write(m.data); }
                if (m.type === 'closed') { xterm.write('\r\n[' + m.reason + ']\r\n'); log(t('shellClosed', { reason: m.reason })); }
            };
            // the terminal lives only while the web session does: a fresh ticket every four minutes
            var renew = window.setInterval(function () {
                if (ws.readyState !== 1) { window.clearInterval(renew); return; }
                api('wsTicket', { kind: 'renew' }).then(function (x) { ws.send(JSON.stringify({ type: 'renew', ticket: x.ticket })); })
                    .catch(function () { /* the server closes the terminal when no renewal comes */ });
            }, 240000);
            ws.onopen = function () { log(t('shellOpen')); xterm.focus(); };
            ws.onclose = function () { window.clearInterval(renew); xterm.write('\r\n[' + t('shellEnded') + ']\r\n'); };
            xterm.onData(function (d) {
                if (ws.readyState === 1) { ws.send(JSON.stringify({ type: 'input', data: d })); }
            });
        }).catch(failed);
    }

    // ------------------------------------------------------------ C4: source control, changesets, search, history

    function scmView() {
        ui.sideTitle.textContent = t('sourceControl');
        if (!state.bootstrap.access.git.length) {
            ui.sideBody.appendChild(el('p', { 'class': 'a4-code-note', text: t('needsGit') }));
            return;
        }
        var repo = el('select', { 'class': 'a4-code-side-select', 'aria-label': t('repository') });
        ui.sideTools.appendChild(repo);
        ui.sideTools.appendChild(el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-label': t('refresh'), title: t('refresh'), onclick: function () { load(); } }, [icon('refresh')]));
        var list = el('ul', { 'class': 'a4-code-list', 'aria-label': t('changes') });
        var prefix = el('select', { id: 'a4-code-scm-prefix', 'class': 'a4-code-input' }, state.bootstrap.commitPrefixes.map(function (p) { return el('option', { value: p, text: p }); }));
        var message = el('input', { id: 'a4-code-scm-message', type: 'text', 'class': 'a4-code-input', placeholder: t('commitMessage') });
        var author = el('select', { id: 'a4-code-scm-author', 'class': 'a4-code-input' }, [el('option', { value: 'user', text: t('authorUser') }), el('option', { value: 'installation', text: t('authorInstallation') })]);
        var commit = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary' }, [icon('check'), ' ' + t('commitSelected')]);
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-scm-prefix', 'class': 'a4-code-label', text: t('commitPrefix') }), prefix,
            el('label', { 'for': 'a4-code-scm-message', 'class': 'a4-code-label', text: t('commitMessage') }), message,
            el('label', { 'for': 'a4-code-scm-author', 'class': 'a4-code-label', text: t('commitAuthor') }), author, commit]));
        ui.sideBody.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('changes') }));
        ui.sideBody.appendChild(list);
        function load() {
            clear(list);
            list.appendChild(el('li', { 'class': 'a4-code-note', text: t('loading') }));
            api('scmChanges', { repository: repo.value }).then(function (r) {
                clear(list);
                r.changes.forEach(function (c) {
                    var box = el('input', { type: 'checkbox', value: c.path, 'aria-label': t('selectFile', { file: c.path }) });
                    list.appendChild(el('li', { 'class': 'a4-code-scm-row' }, [box, el('button', { type: 'button', 'class': 'a4-code-list-btn', title: c.path, onclick: function () { diffHead(c.path, c.status); } }, [
                        el('span', { 'class': 'a4-tag is-mono', text: c.status }), el('span', { 'class': 'a4-code-name', text: c.path })])]));
                });
                if (!r.changes.length) {
                    list.appendChild(el('li', { 'class': 'a4-code-note', text: t('noChanges') }));
                }
            }).catch(function (err) { clear(list); failed(err); });
        }
        commit.addEventListener('click', function () {
            var paths = Array.prototype.map.call(list.querySelectorAll('input:checked'), function (b) { return b.value; });
            if (!paths.length) {
                announce(t('chooseFiles'));
                return;
            }
            api('scmCommit', { repository: repo.value, paths: paths, prefix: prefix.value, message: message.value, author: author.value }).then(function (r) {
                (r.output || []).forEach(function (l) { log(l); });
                announce(t('committed'));
                load();
            }).catch(failed);
        });
        repo.addEventListener('change', load);
        api('scmRepos').then(function (r) {
            r.repositories.forEach(function (x) { repo.appendChild(el('option', { value: x.id, text: x.label })); });
            if (r.repositories.length) {
                load();
            } else {
                list.appendChild(el('li', { 'class': 'a4-code-note', text: t('noRepositories') }));
            }
        }).catch(failed);
    }

    function diffHead(path, status) {
        if (status === 'D') {
            log(t('deletedInWorkingTree', { file: path }), 'warn');
            return;
        }
        openFile(path).then(function (tab) {
            if (!tab || !tab.model) {
                return;
            }
            api('scmShow', { path: path, rev: 'HEAD' }).then(function (r) {
                compare(undefined, r.content);
                log(t('comparedHead', { file: path }));
            }).catch(failed);
        });
    }

    // Blame as text after each line
    function toggleBlame() {
        var tab = activeTab();
        if (!tab || !tab.model || !state.editor) {
            return;
        }
        if (tab.blame && tab.blame.length) {
            tab.blame = tab.model.deltaDecorations(tab.blame, []);
            return;
        }
        api('scmBlame', { path: tab.path }).then(function (r) {
            var decos = r.lines.map(function (b) {
                var end = b.line <= tab.model.getLineCount() ? tab.model.getLineMaxColumn(b.line) : 1;
                return { range: new state.monaco.Range(b.line, end, b.line, end), options: { isWholeLine: false, showIfCollapsed: true,
                    after: { content: '    ' + b.commit + ' ' + (b.author || '') + ' ' + (b.date || '') + ' ' + (b.summary || '').substring(0, 60), inlineClassName: 'a4-code-blame' },
                    hoverMessage: { value: b.commit + ' ' + (b.author || '') + ', ' + (b.date || '') + '\n\n' + (b.summary || '') } } };
            });
            tab.blame = tab.model.deltaDecorations(tab.blame || [], decos);
            log(t('blameShown', { file: tab.path, count: r.lines.length }));
        }).catch(failed);
    }

    // Timeline: commits, backups and publishes of the open file
    function timelineSection(tab) {
        var host = el('div', { 'class': 'a4-code-rules' });
        ui.sideBody.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('timeline') }));
        ui.sideBody.appendChild(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-code-side-btn', onclick: function () { loadTimeline(tab, host); } }, [t('showTimeline')]));
        ui.sideBody.appendChild(host);
    }

    function loadTimeline(tab, host) {
        clear(host);
        api('timeline', { path: tab.path }).then(function (r) {
            var ul = el('ul', { 'class': 'a4-code-list' });
            r.items.forEach(function (it) {
                var when = new Date(it.time * 1000).toISOString().substring(0, 16).replace('T', ' ');
                var actions = [];
                if (it.kind === 'commit') {
                    actions.push(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () {
                        api('scmShow', { path: tab.path, rev: it.rev }).then(function (x) { compare(undefined, x.content); log(t('comparedRev', { rev: it.rev })); }).catch(failed);
                    } }, [t('compare')]));
                } else if (it.kind === 'backup') {
                    actions.push(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () {
                        api('backupRead', { path: tab.path, backup: it.backup }).then(function (x) { compare(undefined, x.content); }).catch(failed);
                    } }, [t('compare')]));
                    actions.push(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { restoreBackup(tab.path, it.backup); } }, [t('restore')]));
                } else if (it.kind === 'publish') {
                    actions.push(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { revertEntry(it.journal); } }, [t('revert')]));
                }
                ul.appendChild(el('li', { 'class': 'a4-code-timeline-item' }, [icon(it.kind === 'commit' ? 'git-commit' : it.kind === 'backup' ? 'archive' : 'cloud-upload'),
                    el('span', { 'class': 'a4-code-name', text: when + ' ' + it.label }), el('span', { 'class': 'a4-code-palette-hint', text: it.detail })].concat(actions)));
            });
            host.appendChild(ul);
            if (!r.items.length) {
                host.appendChild(el('p', { 'class': 'a4-code-note', text: t('noHistory') }));
            }
        }).catch(failed);
    }

    function restoreBackup(path, backup) {
        api('restoreBackup', { path: path, backup: backup }).then(function () {
            log(t('restoredAsDraft', { file: path }));
            var tab = state.tabs.filter(function (x) { return x.path === path; })[0];
            if (tab) {
                tab.dirty = false;
                closeTab(path);
                window.setTimeout(function () { openFile(path); }, 200);
            } else {
                openFile(path);
            }
            reloadDrafts();
        }).catch(failed);
    }

    function revertEntry(id, force) {
        api('revert', { id: id, force: !!force }).then(function (r) {
            (r.output || []).forEach(function (l) { log(l); });
            announce(t('reverted'));
            reloadOpenTabs();
            if (state.view === 'drafts') { showView('drafts'); }
        }).catch(function (err) {
            if (err.status === 409 && !force && /changed after/.test(err.message)) {
                modal(t('revert'), [el('p', { text: err.message })], [{ label: t('revertAnyway'), primary: true, run: function () { revertEntry(id, true); } }]);
                return;
            }
            failed(err);
        });
    }

    // the open files after a revert or restore: their tabs show the file as it is now
    function reloadOpenTabs() {
        state.tabs.filter(function (x) { return !x.virtual && !x.dirty && !x.drafted; }).forEach(function (tab) {
            api('open', { path: tab.path, siteAccess: state.siteAccess }).then(function (file) {
                if (file.binary || file.huge) { return; }
                tab.file = file;
                tab.published = file.content;
                tab.saved = file.content;
                tab.baseHash = file.hash;
                if (tab.model && tab.model.getValue() !== file.content) { tab.model.setValue(file.content); tab.dirty = false; }
            }).catch(function () { /* removed */ });
        });
    }

    // Drafts, grouped in named changesets; the recent publishes with revert; deleted files to restore
    function draftsView() {
        ui.sideTitle.textContent = t('drafts');
        ui.sideTools.appendChild(el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-label': t('refresh'), title: t('refresh'),
            onclick: function () { reloadDrafts().then(function () { showView('drafts'); }); } }, [icon('refresh')]));
        var host = el('div', {});
        ui.sideBody.appendChild(host);
        var names = el('datalist', { id: 'a4-code-cs-names' });
        ui.sideBody.appendChild(names);
        api('changesets').then(function (r) {
            var inSet = {};
            r.changesets.forEach(function (c) { names.appendChild(el('option', { value: c.name })); c.paths.forEach(function (p) { inSet[p] = c.name; }); });
            function draftRow(d) {
                var input = el('input', { type: 'text', 'class': 'a4-code-input a4-code-cs-input', list: 'a4-code-cs-names', value: inSet[d.path] || '',
                    'aria-label': t('changesetOf', { file: d.path }), placeholder: t('changeset') });
                input.addEventListener('change', function () {
                    api('assignChangeset', { path: d.path, name: input.value.trim() }).then(function () { showView('drafts'); }).catch(failed);
                });
                return el('li', { 'class': 'a4-code-cs-row' }, [el('button', { type: 'button', 'class': 'a4-code-list-btn', title: d.path, onclick: function () { openFile(d.path); } }, [
                    icon('file'), el('span', { 'class': 'a4-code-name', text: d.path }), d.outdated ? el('span', { 'class': 'a4-tag is-warn', text: t('outdated') }) : null]), input]);
            }
            var drafts = state.bootstrap.drafts || [];
            r.changesets.forEach(function (c) {
                if (!c.paths.length) { return; }
                var ul = el('ul', { 'class': 'a4-code-list' });
                drafts.filter(function (d) { return c.paths.indexOf(d.path) >= 0; }).forEach(function (d) { ul.appendChild(draftRow(d)); });
                host.appendChild(el('div', { 'class': 'a4-code-cs' }, [el('h3', { 'class': 'a4-code-h3' }, [icon('package'), ' ' + c.name + ' (' + c.paths.length + ')']), ul,
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary a4-code-side-btn', onclick: function () { publishChangeset(c.name); } }, [t('publishChangeset')])]));
            });
            var loose = drafts.filter(function (d) { return !inSet[d.path]; });
            if (loose.length) {
                var ul = el('ul', { 'class': 'a4-code-list' });
                loose.forEach(function (d) { ul.appendChild(draftRow(d)); });
                host.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('draftsLoose') }));
                host.appendChild(ul);
            }
            if (!drafts.length) {
                host.appendChild(el('p', { 'class': 'a4-code-note', text: t('noDrafts') }));
            }
            host.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('recentPublishes') }));
            var jl = el('ul', { 'class': 'a4-code-list' });
            r.journal.forEach(function (e) {
                jl.appendChild(el('li', { 'class': 'a4-code-timeline-item' }, [icon(e.name ? 'package' : 'cloud-upload'),
                    el('span', { 'class': 'a4-code-name', title: e.paths.join('\n'), text: new Date(e.time * 1000).toISOString().substring(0, 16).replace('T', ' ') + ' ' + (e.name || e.paths[0]) + (e.reverted ? ' (' + t('reverted') + ')' : '') }),
                    e.reverted ? null : el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { revertEntry(e.id); } }, [t('revert')])]));
            });
            host.appendChild(jl);
            var deleted = el('div', {});
            host.appendChild(el('h3', { 'class': 'a4-code-h3', text: t('deletedFiles') }));
            host.appendChild(el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-code-side-btn', onclick: function () {
                api('deletedFiles').then(function (x) {
                    clear(deleted);
                    var ul = el('ul', { 'class': 'a4-code-list' });
                    x.files.forEach(function (f) {
                        ul.appendChild(el('li', { 'class': 'a4-code-timeline-item' }, [icon('trash'), el('span', { 'class': 'a4-code-name', text: f.path }),
                            el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { restoreBackup(f.path, f.backup); } }, [t('restore')])]));
                    });
                    deleted.appendChild(x.files.length ? ul : el('p', { 'class': 'a4-code-note', text: t('noDeletedFiles') }));
                }).catch(failed);
            } }, [t('findDeleted')]));
            host.appendChild(deleted);
        }).catch(failed);
    }

    function publishChangeset(name) {
        var b = state.bootstrap;
        var git = b.access.git.length > 0;
        var prefix = el('select', { id: 'a4-code-cs-prefix', 'class': 'a4-code-input' }, b.commitPrefixes.map(function (p) { return el('option', { value: p, text: p }); }));
        var message = el('input', { id: 'a4-code-cs-message', type: 'text', 'class': 'a4-code-input', value: name });
        var body = [el('p', { 'class': 'a4-code-note', text: t('changesetAllOrNothing') })];
        if (git && b.gitCommit) {
            body.push(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-cs-prefix', 'class': 'a4-code-label', text: t('commitPrefix') }), prefix]));
            body.push(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-cs-message', 'class': 'a4-code-label', text: t('commitMessage') }), message]));
        }
        modal(t('publishTitle', { file: name }), body, [{ label: t('publishChangeset'), primary: true, run: function () {
            showPanel('output');
            api('publishChangeset', { name: name, prefix: prefix.value, message: message.value }).then(function (r) {
                (r.output || []).forEach(function (l) { log(l); });
                log(t('published', { file: name }), 'ok');
                announce(t('published', { file: name }));
                r.files.forEach(function (p) {
                    var tab = state.tabs.filter(function (x) { return x.path === p; })[0];
                    if (tab) { tab.drafted = false; tab.dirty = false; }
                });
                reloadDrafts().then(function () { reloadOpenTabs(); showView('drafts'); });
            }).catch(function (err) {
                ((err.data || {}).output || []).forEach(function (l) { log(l); });
                if (err.data && err.data.problems) { renderProblems(err.data.problems); showPanel('problems'); }
                failed(err);
            });
        } }]);
    }

    // Search and replace across files
    function searchView() {
        ui.sideTitle.textContent = t('search');
        var q = el('input', { id: 'a4-code-s-q', type: 'search', 'class': 'a4-code-input', placeholder: t('search'), value: state.searchQuery || '' });
        var rep = el('input', { id: 'a4-code-s-r', type: 'text', 'class': 'a4-code-input', placeholder: t('replace') });
        var inc = el('input', { id: 'a4-code-s-inc', type: 'text', 'class': 'a4-code-input', placeholder: t('filesToInclude'), value: state.searchInclude || '' });
        var exc = el('input', { id: 'a4-code-s-exc', type: 'text', 'class': 'a4-code-input', placeholder: t('filesToExclude') });
        function toggle(label, title) {
            return el('button', { type: 'button', 'class': 'a4-code-icon-btn', 'aria-pressed': 'false', 'aria-label': title, title: title, onclick: function (e) {
                var b = e.currentTarget;
                b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
            } }, [label]);
        }
        var cs = toggle('Aa', t('matchCase'));
        var wd = toggle('ab', t('wholeWord'));
        var rx = toggle('.*', t('useRegex'));
        var everywhere = el('input', { type: 'checkbox', id: 'a4-code-s-all' });
        var results = el('div', { 'class': 'a4-code-results', role: 'region', 'aria-label': t('searchResults'), tabindex: '0' });
        var go = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary' }, [t('search')]);
        var replaceAll = el('button', { type: 'button', 'class': 'a4-btn a4-btn-small' }, [t('replaceAllDrafts')]);
        ui.sideBody.appendChild(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-s-q', 'class': 'a4-code-sr-label a4-sr-only', text: t('search') }), q,
            el('div', { 'class': 'a4-code-toggles' }, [cs, wd, rx, go]),
            el('label', { 'for': 'a4-code-s-r', 'class': 'a4-sr-only', text: t('replace') }), rep, replaceAll,
            el('label', { 'for': 'a4-code-s-inc', 'class': 'a4-sr-only', text: t('filesToInclude') }), inc,
            el('label', { 'for': 'a4-code-s-exc', 'class': 'a4-sr-only', text: t('filesToExclude') }), exc,
            el('label', { 'class': 'a4-code-check', 'for': 'a4-code-s-all' }, [everywhere, ' ' + t('searchEverywhere')])]));
        ui.sideBody.appendChild(results);
        function params() {
            state.searchQuery = q.value;
            state.searchInclude = inc.value;
            return { query: q.value, include: inc.value, exclude: exc.value, everywhere: everywhere.checked, case: cs.getAttribute('aria-pressed') === 'true',
                word: wd.getAttribute('aria-pressed') === 'true', regex: rx.getAttribute('aria-pressed') === 'true' };
        }
        // the search streams: one request per workspace root, the results shown as each answers
        var searchRun = 0;
        function run() {
            if (!q.value) { return; }
            var mine = ++searchRun;
            clear(results);
            var status = el('p', { 'class': 'a4-code-note', role: 'status', text: t('loading') });
            results.appendChild(status);
            var p = params();
            var roots = state.bootstrap.roots.filter(function (r) { return p.everywhere ? r.path === '' : r.path !== ''; });
            if (!roots.length) { roots = state.bootstrap.roots; }
            var total = 0;
            var nfiles = 0;
            var complete = true;
            var seen = {};
            function next(i) {
                if (mine !== searchRun) { return; }
                if (i >= roots.length) {
                    status.textContent = t('searchCount', { total: total, files: nfiles }) + (complete ? '' : ' ' + t('incomplete'));
                    return;
                }
                status.textContent = t('searchIn', { root: roots[i].label, total: total }) ;
                api('search', Object.assign({}, p, { folder: roots[i].path, everywhere: p.everywhere })).then(function (r) {
                    if (mine !== searchRun) { return; }
                    complete = complete && r.complete;
                    r.files.forEach(function (f) {
                        if (seen[f.path]) { return; }
                        seen[f.path] = true;
                        nfiles++;
                        total += f.matches.length;
                        results.appendChild(resultFile(f));
                    });
                    next(i + 1);
                }).catch(function (err) { failed(err); next(i + 1); });
            }
            next(0);
        }
        function resultFile(f) {
            var ul = el('ul', { 'class': 'a4-code-list' });
            f.matches.slice(0, 50).forEach(function (m) {
                ul.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn a4-code-match', onclick: function () {
                    openFile(f.path).then(function () {
                        if (state.editor) {
                            state.editor.revealLineInCenter(m.line);
                            state.editor.setSelection(new state.monaco.Range(m.line, m.column, m.line, m.column + m.length));
                            state.editor.focus();
                        }
                    });
                } }, [el('span', { 'class': 'a4-code-palette-hint', text: String(m.line) }), el('span', { 'class': 'a4-code-name', text: m.text.trim() })])]));
            });
            return el('details', { open: true }, [el('summary', { 'class': 'a4-code-result-file', 'data-path': f.path, text: f.path + ' (' + f.matches.length + ')' }), ul]);
        }
        go.addEventListener('click', run);
        [q, inc, exc].forEach(function (input) { input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { run(); } }); });
        replaceAll.addEventListener('click', function () {
            if (!q.value) { return; }
            var name = el('input', { id: 'a4-code-s-cs', type: 'text', 'class': 'a4-code-input', value: 'Replace ' + q.value.substring(0, 40) });
            modal(t('replaceAllDrafts'), [el('p', { text: t('replaceExplain', { query: q.value, replacement: rep.value }) }),
                el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-s-cs', 'class': 'a4-code-label', text: t('changeset') }), name])],
                [{ label: t('replaceAllDrafts'), primary: true, run: function () {
                    var paths = Array.prototype.map.call(results.querySelectorAll('.a4-code-result-file'), function (x) { return x.getAttribute('data-path'); });
                    api('replace', Object.assign(params(), { replacement: rep.value, changeset: name.value, paths: paths })).then(function (r) {
                        log(t('replaced', { count: r.replacements, files: r.files, name: r.changeset }), 'ok');
                        announce(t('replaced', { count: r.replacements, files: r.files, name: r.changeset }));
                        reloadDrafts().then(function () { showView('drafts'); });
                    }).catch(failed);
                } }]);
        });
        q.focus();
        if (q.value) { run(); }
    }

    // Large files: one megabyte at a time, read-only
    function openChunk(path, offset) {
        return api('readChunk', { path: path, offset: offset || 0 }).then(function (r) {
            var tab = state.tabs.filter(function (x) { return x.path === path; })[0];
            if (!tab) {
                tab = { path: path, name: basename(path), virtual: 'chunk', file: { readOnly: true, readOnlyReason: 'huge', language: 'plaintext', canPublish: false },
                    published: '', saved: '', dirty: false, drafted: false };
                if (state.monaco) {
                    tab.model = state.monaco.editor.createModel('', 'plaintext', state.monaco.Uri.from({ scheme: 'exp-code-chunk', path: '/' + path }));
                }
                state.tabs.push(tab);
            }
            tab.chunk = r;
            if (tab.model) { tab.model.setValue(r.content); } else { tab.plainText = r.content; }
            activate(path);
            return tab;
        }).catch(failed);
    }

    function chunkBanner(tab) {
        var c = tab.chunk;
        var bar = el('span', { 'class': 'a4-code-chunk-nav' }, [
            el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', disabled: c.offset <= 0, onclick: function () { openChunk(tab.path, Math.max(0, c.offset - 1048576)); } }, [t('previousPart')]),
            el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', disabled: c.offset + c.length >= c.size, onclick: function () { openChunk(tab.path, c.offset + c.length); } }, [t('nextPart')])]);
        return [t('hugeFile', { from: formatBytes(c.offset), to: formatBytes(c.offset + c.length), size: formatBytes(c.size) }), bar];
    }

    function reloadDrafts() {
        return api('drafts').then(function (res) {
            state.bootstrap.drafts = res.drafts;
        }).catch(failed);
    }

    // ---------------------------------------------------------------- the editor

    function themeOf(setting) {
        var choice = setting || 'auto';
        if (choice === 'light') { return 'vs'; }
        if (choice === 'dark') { return 'vs-dark'; }
        if (choice === 'hc') { return 'hc-black'; }
        if (choice === 'hc-light') { return 'hc-light'; }
        return document.documentElement.getAttribute('data-a4-theme') === 'dark' ? 'exp-dark' : 'exp-light';
    }

    function token(name) {
        var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        if (/^#[0-9a-f]{3}$/i.test(v)) {
            v = '#' + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
        }
        return /^#[0-9a-f]{6}$/i.test(v) ? v : null;
    }

    // Monaco themes from the admin's tokens: the light one on the surface colors, the dark one with the code colors
    function defineThemes(monaco) {
        function colors(map) {
            var out = {};
            Object.keys(map).forEach(function (k) {
                var v = token(map[k]);
                if (v) { out[k] = v; }
            });
            return out;
        }
        function rules(map) {
            var out = [];
            Object.keys(map).forEach(function (k) {
                var v = token(map[k]);
                if (v) { out.push({ token: k, foreground: v.substring(1) }); }
            });
            return out;
        }
        var light = document.documentElement.getAttribute('data-a4-theme') !== 'dark';
        var base = { 'editor.background': '--a4-surface', 'editor.foreground': '--a4-ink', 'editorLineNumber.foreground': '--a4-muted',
            'editorLineNumber.dimmedForeground': '--a4-muted', 'editorLineNumber.activeForeground': '--a4-ink',
            'editor.lineHighlightBackground': '--a4-soft', 'editorCursor.foreground': '--a4-accent', 'editorWidget.background': '--a4-card',
            'editorWidget.border': '--a4-line', 'focusBorder': '--a4-accent' };
        monaco.editor.defineTheme(light ? 'exp-light' : 'exp-dark', {
            base: light ? 'vs' : 'vs-dark',
            inherit: true,
            rules: light ? rules({ comment: '--a4-muted', keyword: '--a4-accent-text', string: '--a4-ok', number: '--a4-info',
                regexp: '--a4-bad', type: '--a4-info', tag: '--a4-info', metatag: '--a4-info', 'attribute.name': '--a4-warn',
                'attribute.value': '--a4-ok', variable: '--a4-bad', delimiter: '--a4-ink', operator: '--a4-ink', predefined: '--a4-accent-text',
                constant: '--a4-info', identifier: '--a4-ink', '': '--a4-ink' }) : rules({ comment: '--a4-code-comment', keyword: '--a4-code-keyword', string: '--a4-code-string', number: '--a4-code-number',
                'variable': '--a4-code-variable', 'type': '--a4-code-type', 'tag': '--a4-code-keyword', 'attribute.name': '--a4-code-attr',
                'delimiter': '--a4-code-operator', 'predefined': '--a4-code-function' }),
            colors: colors(base)
        });
    }

    // TPL (Exponential templates): {...} blocks with functions, $variables, |operators, strings, {* comments *}, around HTML
    function registerTpl(monaco) {
        monaco.languages.register({ id: 'exptpl', extensions: ['.tpl'], aliases: ['Exponential template', 'tpl'] });
        var tplTokens = {
            defaultToken: '',
            functions: ['if', 'elseif', 'else', 'foreach', 'while', 'do', 'for', 'def', 'set', 'undef', 'let', 'default', 'include',
                'section', 'switch', 'case', 'cache-block', 'append-block', 'run-once', 'delimiter', 'break', 'continue', 'skip',
                'literal', 'ldelim', 'rdelim', 'set-block', 'sequence', 'tool_bar', 'menu', 'attribute_view_gui', 'attribute_edit_gui',
                'node_view_gui', 'content_view_gui', 'content_version_view_gui', 'event_edit_gui', 'class_attribute_edit_gui',
                'shop_account_view_gui', 'ezscript_require', 'ezcss_require', 'ezscript_load', 'ezcss_load'],
            tokenizer: {
                root: [
                    [/\{\*/, 'comment', '@tplComment'],
                    [/\{(?=[\/$a-zA-Z'"(-])/, 'delimiter.tpl', '@tpl'],
                    [/<!--/, 'comment', '@htmlComment'],
                    [/<\/?[\w-]+/, 'tag', '@tag'],
                    [/[^<{]+/, '']
                ],
                tplComment: [[/\*\}/, 'comment', '@pop'], [/./, 'comment']],
                htmlComment: [[/-->/, 'comment', '@pop'], [/./, 'comment']],
                tag: [
                    [/\/?>/, 'tag', '@pop'],
                    [/\{\*/, 'comment', '@tplComment'],
                    [/\{(?=[\/$a-zA-Z'"(-])/, 'delimiter.tpl', '@tpl'],
                    [/[\w:-]+(?=\s*=)/, 'attribute.name'],
                    [/"[^"]*"|'[^']*'/, 'attribute.value'],
                    [/=/, 'delimiter'],
                    [/\s+/, '']
                ],
                tpl: [
                    [/\}/, 'delimiter.tpl', '@pop'],
                    [/\/?[a-zA-Z_][\w-]*/, { cases: { '@functions': 'keyword', '/[a-zA-Z_][\\w-]*': 'keyword', '@default': 'predefined' } }],
                    [/\$[\w.\-\[\]#]+/, 'variable'],
                    [/\|[\w-]+/, 'predefined'],
                    [/"([^"\\]|\\.)*"/, 'string'],
                    [/'([^'\\]|\\.)*'/, 'string'],
                    [/\d+(\.\d+)?/, 'number'],
                    [/[=(),:]/, 'delimiter'],
                    [/\s+/, '']
                ]
            }
        };
        monaco.languages.setMonarchTokensProvider('exptpl', tplTokens);
        if (!monaco.languages.getLanguages().some(function (l) { return l.id === 'smarty'; })) {
            monaco.languages.register({ id: 'smarty', extensions: ['.stpl'], aliases: ['Smarty template'] });
        }
        monaco.languages.setMonarchTokensProvider('smarty', tplTokens);
        monaco.languages.setLanguageConfiguration('exptpl', {
            comments: { blockComment: ['{*', '*}'] },
            brackets: [['{', '}'], ['(', ')'], ['[', ']']],
            autoClosingPairs: [{ open: '{', close: '}' }, { open: '(', close: ')' }, { open: '"', close: '"' }, { open: "'", close: "'" }]
        });
    }

    function loadMonaco() {
        return new Promise(function (resolve) {
            if (!config.monaco) {
                resolve(null);
                return;
            }
            var script = document.createElement('script');
            script.src = config.monaco + '/loader.js';
            script.onload = function () {
                var langs = { ger: 'de', fre: 'fr', ita: 'it', esl: 'es', spa: 'es', pol: 'pl', rus: 'ru', jpn: 'ja', kor: 'ko', cze: 'cs', tur: 'tr' };
                var code = (config.locale || '').split('-')[0];
                var cfg = { paths: { vs: config.monaco } };
                if (langs[code]) {
                    cfg['vs/nls'] = { availableLanguages: { '*': langs[code] } };
                }
                window.require.config(cfg);
                // workers from the site's own addresses (a Content Security Policy with worker-src 'self' refuses
                // Monaco's blob: workers)
                var workers = config.monacoWorkers || {};
                if (workers.editor) {
                    var NativeWorker = window.Worker;
                    var NativeBlob = window.Blob;
                    var nativeObjectUrl = URL.createObjectURL;
                    var blobText = {};
                    var workerOf = function (label) {
                        var kind = label === 'json' ? 'json' : /^(css|scss|less)$/.test(label) ? 'css' : /^(html|handlebars|razor)$/.test(label) ? 'html'
                            : /^(typescript|javascript)$/.test(label) ? 'ts' : /^(editor|css|html|json|ts)$/.test(label) ? label : 'editor';
                        return new NativeWorker(workers[kind] || workers.editor, { name: label });
                    };
                    window.MonacoEnvironment = { getWorker: function (id, label) { return workerOf(label); } };
                    // Monaco starts its workers from a blob: bootstrap that names the worker's file
                    // (.../assets/<kind>.worker-<hash>.js); the text of such a blob is kept, and a worker asked for it
                    // starts that same-origin file instead
                    window.Blob = function (parts, options) {
                        var b = new NativeBlob(parts, options);
                        if (parts && parts.length && typeof parts[0] === 'string') {
                            b.expCodeText = parts.join('');
                        }
                        return b;
                    };
                    window.Blob.prototype = NativeBlob.prototype;
                    URL.createObjectURL = function (obj) {
                        var url = nativeObjectUrl.call(URL, obj);
                        if (obj && obj.expCodeText) {
                            blobText[url] = obj.expCodeText;
                        }
                        return url;
                    };
                    window.Worker = function (url, options) {
                        var text = blobText[String(url)];
                        if (text !== undefined) {
                            var m = /assets\/(editor|css|html|json|ts)\.worker-/.exec(text);
                            return workerOf(m ? m[1] : (options && options.name) || '');
                        }
                        return new NativeWorker(url, options);
                    };
                    window.Worker.prototype = NativeWorker.prototype;
                }
                window.require(['vs/editor/editor.main'], function () { resolve(window.monaco); }, function () { resolve(null); });
            };
            script.onerror = function () { resolve(null); };
            document.head.appendChild(script);
        });
    }

    function loadCodicons() {
        if (!config.codicons) {
            return;
        }
        document.head.appendChild(el('link', { rel: 'stylesheet', href: config.codicons + '/codicon.css' }));
    }

    function editorOptions() {
        var s = state.settings;
        return {
            fontSize: Number(s['editor.fontSize']) || 13,
            tabSize: Number(s['editor.tabSize']) || 4,
            insertSpaces: s['editor.insertSpaces'] !== false,
            wordWrap: s['editor.wordWrap'] === 'on' ? 'on' : 'off',
            minimap: { enabled: s['editor.minimap.enabled'] !== false },
            automaticLayout: false,
            accessibilitySupport: 'auto',
            ariaLabel: t('workspace'),
            renderWhitespace: 'selection',
            scrollBeyondLastLine: false,
            theme: themeOf(s['workbench.colorTheme'])
        };
    }

    function createEditor(monaco) {
        state.monaco = monaco;
        if (!monaco) {
            if (state.cmMode && window.ExpCM) {
                ui.cmHost = el('div', { 'class': 'a4-code-cm' });
                ui.editorHost.appendChild(ui.cmHost);
                log(t('touchMode'));
                return;
            }
            ui.plain = el('textarea', { 'class': 'a4-code-plain', spellcheck: 'false', 'aria-label': t('workspace') });
            ui.plain.addEventListener('input', function () { var tab = activeTab(); if (tab) { tab.plainText = ui.plain.value; changed(tab); } });
            ui.editorHost.appendChild(ui.plain);
            log(t('monacoMissing'), 'warn');
            return;
        }
        defineThemes(monaco);
        registerTpl(monaco);
        state.editor = monaco.editor.create(ui.editorHost, editorOptions());
        // Monaco lays out again only when its box really changes size (a banner shown, a panel resized), on the
        // next frame, instead of a forced layout of the whole page on every tab switch
        if (window.ResizeObserver) {
            var layoutFrame = 0;
            state.resizer = new ResizeObserver(function () {
                if (layoutFrame) { return; }
                layoutFrame = window.requestAnimationFrame(function () { layoutFrame = 0; if (state.editor) { state.editor.layout(); } });
            });
            state.resizer.observe(ui.editorHost);
        }
        state.editor.onDidChangeCursorPosition(function (e) {
            ui.statusPos.textContent = t('line', { line: e.position.lineNumber, col: e.position.column });
        });
        state.editor.onDidChangeModelContent(function () {
            var tab = activeTab();
            if (tab) { changed(tab); }
        });
        if (window.expCodeLanguage) {
            state.lang = window.expCodeLanguage({
                monaco: monaco, api: api, t: t, log: log,
                openFile: function (path) { return openFile(path); },
                activeTab: activeTab,
                editor: function () { return state.editor; },
                siteAccess: function () { return state.siteAccess; },
                phpactor: function () { return !!state.bootstrap.phpactor; },
                setProblems: function (tab) { if (tab.path === state.active) { renderProblems(allProblems(tab)); } }
            });
        }
        state.editor.onDidChangeCursorPosition(function () {
            window.clearTimeout(state.crumbTimer);
            state.crumbTimer = window.setTimeout(symbolCrumb, 300);
        });
        // the admin's light/dark switch
        new MutationObserver(function () {
            defineThemes(monaco);
            monaco.editor.setTheme(themeOf(state.settings['workbench.colorTheme']));
        }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-a4-theme'] });
    }

    function applySettings() {
        if (state.editor) {
            var o = editorOptions();
            state.editor.updateOptions(o);
            state.monaco.editor.setTheme(o.theme);
            state.tabs.forEach(function (tab) {
                if (tab.model) {
                    tab.model.updateOptions({ tabSize: o.tabSize, insertSpaces: o.insertSpaces });
                }
            });
        }
        parseKeybindings();
    }

    // ---------------------------------------------------------------- tabs and files

    function activeTab() {
        return state.tabs.filter(function (x) { return x.path === state.active; })[0] || null;
    }

    function textOf(tab) {
        if (tab.model) {
            return tab.model.getValue();
        }
        return tab.plainText !== undefined ? tab.plainText : tab.saved;
    }

    function openFile(path) {
        var existing = state.tabs.filter(function (x) { return x.path === path; })[0];
        if (existing) {
            activate(path);
            return Promise.resolve(existing);
        }
        log(t('loading') + ' ' + path);
        var t0 = window.performance ? performance.now() : 0;
        return api('open', { path: path, siteAccess: state.siteAccess }).then(function (file) {
            var t1 = window.performance ? performance.now() : 0;
            // measured to the first frame drawn with the file in it
            window.requestAnimationFrame(function () { window.setTimeout(function () { if (window.performance) { window.ExpCodePerf.opens.push(Math.round(performance.now() - t0)); window.ExpCodePerf.server.push(Math.round(t1 - t0)); } }, 0); });
            if (file.binary) {
                return openAsset(path);
            }
            if (file.huge) {
                return openChunk(path, 0);
            }
            var draft = file.draft;
            var text = draft ? draft.content : file.content;
            var tab = { path: path, name: basename(path), file: file, published: file.content, saved: text, drafted: !!draft,
                baseHash: draft ? draft.baseHash : file.hash, dirty: false, virtual: false };
            if (state.monaco) {
                var uri = state.monaco.Uri.from({ scheme: 'exp-code', path: '/' + path });
                var lang = file.large ? 'plaintext' : file.language;
                tab.model = state.monaco.editor.getModel(uri) || state.monaco.editor.createModel(text, lang, uri);
                tab.model.setValue(text);
            } else {
                tab.plainText = text;
            }
            state.tabs.push(tab);
            activate(path);
            if (state.lang) {
                state.lang.opened(tab);
            }
            lockTab(tab);
            if (draft && draft.outdated) {
                log(path + ': ' + t('draftOutdated'), 'warn');
            }
            return tab;
        }).catch(failed);
    }

    function openVirtual(name) {
        var existing = state.tabs.filter(function (x) { return x.path === name; })[0];
        if (existing) {
            activate(name);
            return;
        }
        var which = name === 'user:keybindings.json' ? 'keybindings' : 'settings';
        var text = which === 'keybindings' ? (state.bootstrap.keybindingsText || defaultKeybindingsText()) : (state.bootstrap.settingsText || defaultSettingsText());
        var tab = { path: name, name: which + '.json', published: text, saved: text, virtual: which, dirty: false, drafted: false,
            file: { readOnly: false, language: 'json', canPublish: false } };
        if (state.monaco) {
            tab.model = state.monaco.editor.createModel(text, 'json', state.monaco.Uri.from({ scheme: 'exp-code-user', path: '/' + which + '.json' }));
        } else {
            tab.plainText = text;
        }
        state.tabs.push(tab);
        activate(name);
        log(t('saveSettingsHint', { key: 'Ctrl+S' }));
    }

    function defaultSettingsText() {
        var s = state.bootstrap.settings || {};
        return '// ' + t('saveSettingsHint', { key: 'Ctrl+S' }) + '\n' + JSON.stringify(s, null, 4) + '\n';
    }

    function defaultKeybindingsText() {
        return '// ' + t('saveSettingsHint', { key: 'Ctrl+S' }) + '\n// [ { "key": "ctrl+alt+p", "command": "code.publish" } ]\n' +
            JSON.stringify(DEFAULT_KEYS.map(function (b) { return { key: b[0], command: b[1] }; }), null, 4) + '\n';
    }

    function activate(path) {
        var prev = activeTab();
        if (prev && state.editor && prev.model) {
            prev.viewState = state.editor.saveViewState();
        }
        if (prev && !state.editor && ui.plain) {
            prev.plainText = ui.plain.value;
        }
        state.active = path;
        var tab = activeTab();
        closeDiff();
        ui.empty.hidden = !!tab;
        ui.editorHost.hidden = !tab || !!tab.asset;
        ui.assetView.hidden = !tab || !tab.asset;
        if (tab && tab.asset) {
            renderAsset(tab);
        } else if (tab) {
            if (state.editor) {
                state.editor.setModel(tab.model);
                if (tab.viewState) { state.editor.restoreViewState(tab.viewState); }
                state.editor.updateOptions({ readOnly: !!tab.file.readOnly });
                state.editor.focus();
            } else if (ui.cmHost) {
                cmShow(tab);
            } else {
                ui.plain.value = tab.plainText;
                ui.plain.readOnly = !!tab.file.readOnly;
            }
        }
        renderTabs();
        renderCrumbs();
        renderBanner();
        renderStatus();
        renderFileRules();
        renderProblems(tab ? allProblems(tab) : []);
        if (state.view === 'outline') {
            outlineView();
        }
        if (!state.resizer) {
            fit();
        }
    }

    function renderTabs() {
        clear(ui.tabs);
        state.tabs.forEach(function (tab) {
            var on = tab.path === state.active;
            var close = el('button', { type: 'button', 'class': 'a4-code-tab-close', 'aria-label': t('closeEditor') + ' ' + tab.name, title: t('closeEditor') + ' (Ctrl+W)',
                onclick: function (e) { e.stopPropagation(); closeTab(tab.path); } }, [icon(tab.dirty ? 'circle-filled' : 'close')]);
            var label = el('button', { type: 'button', 'class': 'a4-code-tab-btn', 'aria-current': on ? 'true' : null,
                title: tab.path + (tab.dirty ? ' (' + t('unsaved') + ')' : tab.drafted ? ' (' + t('hasDraft') + ')' : '') }, [
                icon(tab.asset ? 'file-media' : tab.virtual ? 'settings-gear' : tab.file && tab.file.secretFile ? 'lock' : 'file'),
                el('span', { 'class': 'a4-code-tab-name', text: tab.name }),
                tab.drafted && !tab.dirty ? el('span', { 'class': 'a4-code-mark', text: 'D', 'aria-label': t('drafted') }) : null,
                tab.dirty ? el('span', { 'class': 'a4-sr-only', text: t('dirtyMark') }) : null]);
            var b = el('div', { 'class': 'a4-code-tab' + (on ? ' is-active' : '') + (tab.drafted ? ' is-draft' : '') }, [label, close]);
            label.addEventListener('click', function () { activate(tab.path); });
            b.addEventListener('auxclick', function (e) { if (e.button === 1) { closeTab(tab.path); } });
            label.addEventListener('keydown', function (e) {
                var i = state.tabs.indexOf(tab);
                if (e.key === 'ArrowRight' && state.tabs[i + 1]) { activate(state.tabs[i + 1].path); ui.tabs.querySelector('.is-active .a4-code-tab-btn').focus(); }
                if (e.key === 'ArrowLeft' && state.tabs[i - 1]) { activate(state.tabs[i - 1].path); ui.tabs.querySelector('.is-active .a4-code-tab-btn').focus(); }
                if (e.key === 'Delete') { closeTab(tab.path); }
            });
            ui.tabs.appendChild(b);
        });
    }

    function renderCrumbs(symbols) {
        clear(ui.crumbs);
        var tab = activeTab();
        if (!tab) {
            return;
        }
        var parts = (tab.virtual ? [tab.name] : tab.path.split('/')).concat(symbols || []);
        var ol = el('ol', {});
        parts.forEach(function (p, i) {
            ol.appendChild(el('li', { 'aria-current': i === parts.length - 1 ? 'page' : null, text: p }));
        });
        ui.crumbs.appendChild(ol);
    }

    function renderBanner() {
        clear(ui.banner);
        var tab = activeTab();
        var lines = [];
        if (tab && tab.chunk) {
            lines.push(chunkBanner(tab));
        }
        if (tab && !tab.virtual) {
            var f = tab.file;
            if (f.readOnly) {
                lines.push([f.readOnlyReason === 'policy' ? t('readOnlyPolicy') : f.readOnlyReason === 'large' ? t('readOnlyLarge') : t('readOnlyManaged'), null]);
            }
            if (f.masked) {
                lines.push([t('secretMasked', { count: f.masked }), state.bootstrap.access.secrets.length ?
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: revealLine }, [t('reveal')]) : null]);
            }
            if (f.draft && f.draft.outdated && tab.drafted) {
                lines.push([t('draftOutdated'), el('span', { 'class': 'a4-code-chunk-nav' }, [
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { compare(); } }, [t('compare')]),
                    el('button', { type: 'button', 'class': 'a4-btn a4-btn-small a4-btn-primary', onclick: function () { mergeDraft(tab); } }, [t('merge')])])]);
            }
            if (tab.lockOthers && tab.lockOthers.length) {
                lines.push([t('editedBy', { names: tab.lockOthers.map(function (o) { return o.name + ' (' + new Date(o.since * 1000).toTimeString().substring(0, 5) + ')'; }).join(', ') }),
                    state.bootstrap.coedit ? el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { toggleCoedit(); } }, [t('coeditStart')]) : null]);
            }
        }
        lines.forEach(function (l) {
            ui.banner.appendChild(el('div', { 'class': 'a4-code-banner-line' }, [icon('info'), el('span', { text: l[0] }), l[1]]));
        });
        ui.banner.hidden = !lines.length;
    }

    function renderStatus() {
        var tab = activeTab();
        ui.statusPath.textContent = tab ? tab.path : '';
        ui.statusLang.textContent = tab && tab.file ? (tab.file.language || '') : '';
        ui.statusDraft.textContent = (!tab ? '' : tab.dirty ? t('unsaved') : tab.drafted ? t('hasDraft') : t('saved')) +
            (tab && tab.collab ? ' - ' + t('coeditPeople', { count: coeditCount(tab) }) : '');
        ui.publishBtn.disabled = !tab || tab.virtual || !tab.file.canPublish || (!tab.drafted && !tab.dirty);
        if (!tab) {
            ui.statusPos.textContent = '';
        }
    }

    var saveTimer = null;

    function changed(tab) {
        var text = textOf(tab);
        tab.dirty = text !== tab.saved;
        renderTabs();
        renderStatus();
        if (tab.virtual) {
            return;
        }
        if (state.lang) {
            state.lang.changed(tab);
        }
        window.clearTimeout(saveTimer);
        if (tab.dirty && !tab.publishing && state.settings['files.autoSaveDraft'] !== 'off' && !tab.file.readOnly) {
            saveTimer = window.setTimeout(function () { saveDraft(tab, true); }, 1500);
        }
    }

    function saveDraft(tab, quiet) {
        tab = tab || activeTab();
        if (!tab) {
            return Promise.resolve();
        }
        if (tab.virtual === 'asset' || tab.virtual === 'chunk') {
            return Promise.resolve();
        }
        if (tab.virtual) {
            return saveUserFile(tab);
        }
        if (tab.file.readOnly) {
            announce(t('readOnly'));
            return Promise.resolve();
        }
        window.clearTimeout(saveTimer);
        if (tab.publishing) {
            return Promise.resolve();
        }
        var text = textOf(tab);
        if (text === tab.published) {
            return tab.drafted ? discardDraft(tab) : Promise.resolve();
        }
        return api('saveDraft', { path: tab.path, content: text, baseHash: tab.baseHash }).then(function () {
            tab.saved = text;
            tab.drafted = text !== tab.published;
            tab.dirty = textOf(tab) !== tab.saved;
            previewReload();
            if (!quiet) {
                announce(t('draftSaved'));
                log(t('draftSaved') + ': ' + tab.path);
            }
            renderTabs();
            renderStatus();
            reloadDrafts();
        }).catch(failed);
    }

    function saveUserFile(tab) {
        var text = textOf(tab);
        return api('saveSettings', { which: tab.virtual, text: text }).then(function (res) {
            tab.saved = text;
            tab.dirty = false;
            if (tab.virtual === 'keybindings') {
                state.bootstrap.keybindingsText = text;
            } else {
                state.bootstrap.settingsText = text;
            }
            state.settings = res.settings;
            applySettings();
            renderTabs();
            renderStatus();
            announce(t('settingsSaved'));
            log(t('settingsSaved'));
        }).catch(failed);
    }

    function discardDraft(tab) {
        tab = tab || activeTab();
        if (!tab || tab.virtual) {
            return Promise.resolve();
        }
        return api('discardDraft', { path: tab.path }).then(function () {
            tab.drafted = false;
            tab.saved = tab.published;
            tab.baseHash = tab.file.hash;
            if (tab.model) { tab.model.setValue(tab.published); } else { tab.plainText = tab.published; if (tab.path === state.active) { if (ui.cmHost) { cmShow(tab); } else { ui.plain.value = tab.published; } } }
            tab.dirty = false;
            renderTabs();
            renderStatus();
            renderBanner();
            announce(t('draftDiscarded'));
            log(t('draftDiscarded') + ': ' + tab.path);
            reloadDrafts();
        }).catch(failed);
    }

    function closeTab(path) {
        var tab = state.tabs.filter(function (x) { return x.path === path; })[0];
        if (!tab) {
            return;
        }
        var done = tab.dirty && !tab.virtual && !tab.file.readOnly ? saveDraft(tab, true) : Promise.resolve();
        if (tab.dirty && tab.virtual && !window.confirm(t('unsavedClose'))) {
            return;
        }
        done.then(function () {
            unlockTab(tab);
            stopCoedit(tab, t('coeditStopped'));
            var i = state.tabs.indexOf(tab);
            state.tabs.splice(i, 1);
            if (tab.model) {
                tab.model.dispose();
            }
            if (state.active === path) {
                var next = state.tabs[i] || state.tabs[i - 1];
                state.active = null;
                if (next) { activate(next.path); } else { activate(null); }
            } else {
                renderTabs();
            }
        });
    }

    // ---------------------------------------------------------------- compare, problems, secrets

    function compare(rightText, leftText) {
        var tab = activeTab();
        if (!tab || !state.monaco) {
            return;
        }
        closeDiff();
        var left = state.monaco.editor.createModel(leftText !== undefined ? leftText : tab.published, tab.model.getLanguageId());
        ui.editorHost.hidden = true;
        ui.diffHost = el('div', { 'class': 'a4-code-editor', role: 'region', 'aria-label': t('compareTitle', { file: tab.name }) });
        ui.center.insertBefore(ui.diffHost, ui.empty);
        ui.diffBar = el('div', { 'class': 'a4-code-banner' }, [el('div', { 'class': 'a4-code-banner-line' }, [icon('diff'),
            el('span', { text: t('compareTitle', { file: tab.name }) }),
            el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: closeDiff }, [t('close')])])]);
        ui.center.insertBefore(ui.diffBar, ui.diffHost);
        state.diff = state.monaco.editor.createDiffEditor(ui.diffHost, { automaticLayout: false, readOnly: false, originalEditable: false,
            originalAriaLabel: t('compareLeft', { file: tab.name }), modifiedAriaLabel: t('compareRight', { file: tab.name }), ariaLabel: t('compareTitle', { file: tab.name }),
            theme: themeOf(state.settings['workbench.colorTheme']), renderSideBySide: ui.center.getBoundingClientRect().width > 700 });
        state.diff.setModel({ original: left, modified: tab.model });
        state.diff.getOriginalEditor().updateOptions({ ariaLabel: t('compareLeft', { file: tab.name }) });
        state.diff.getModifiedEditor().updateOptions({ ariaLabel: t('compareRight', { file: tab.name }) });
        state.diffLeft = left;
        fit();
    }

    function closeDiff() {
        if (state.diff) {
            state.diff.setModel(null);
            state.diff.dispose();
            state.diff = null;
            if (state.diffLeft) { state.diffLeft.dispose(); state.diffLeft = null; }
            ui.diffHost.parentNode.removeChild(ui.diffHost);
            ui.diffBar.parentNode.removeChild(ui.diffBar);
            ui.editorHost.hidden = !activeTab();
            fit();
        }
    }

    function allProblems(tab) {
        return [].concat(tab.problems || [], tab.liveProblems || [], tab.runtimeProblems || []);
    }

    function renderProblems(problems) {
        clear(ui.problems);
        var tab = activeTab();
        problems.forEach(function (p) {
            ui.problems.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'a4-code-list-btn' + (p.severity === 'error' ? ' is-error' : ''), onclick: function () {
                if (state.editor && p.line) { state.editor.revealLineInCenter(p.line); state.editor.setPosition({ lineNumber: p.line, column: 1 }); state.editor.focus(); }
            } }, [icon(p.severity === 'error' ? 'error' : 'warning'), el('span', { text: (p.line ? p.line + ': ' : '') + p.message + ' (' + p.source + ')' })])]));
        });
        if (state.monaco && tab && tab.model) {
            state.monaco.editor.setModelMarkers(tab.model, 'exp-code', problems.map(function (p) {
                var sev = p.severity === 'error' ? state.monaco.MarkerSeverity.Error : p.severity === 'warning' ? state.monaco.MarkerSeverity.Warning : state.monaco.MarkerSeverity.Info;
                var col = p.column || 1;
                return { severity: sev, message: p.message, source: p.source, startLineNumber: p.line || 1, endLineNumber: p.line || 1,
                    startColumn: col, endColumn: p.endColumn && p.endColumn > col ? p.endColumn : (col > 1 ? col + 1 : 1000) };
            }));
        }
        var b = ui.panelTabs.querySelector('[data-panel=problems]');
        b.textContent = t('errors') + (problems.length ? ' (' + problems.length + ')' : '');
    }

    function revealLine() {
        var tab = activeTab();
        if (!tab || !state.editor) {
            return;
        }
        var line = state.editor.getPosition().lineNumber;
        api('reveal', { path: tab.path, line: line }).then(function (res) {
            modal(t('reveal'), [el('p', {}, [el('strong', { text: res.key }), ': ', el('code', { 'class': 'a4-code-secret', text: res.value })])], []);
        }).catch(failed);
    }

    // ---------------------------------------------------------------- dialogs

    function modal(title, body, actions, onClose) {
        var lastFocus = document.activeElement;
        var dlg = el('div', { 'class': 'a4-code-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'a4-code-dialog-title' });
        var closeIt = function () {
            if (dlg.parentNode) { dlg.parentNode.removeChild(dlg); }
            if (veil.parentNode) { veil.parentNode.removeChild(veil); }
            if (lastFocus && lastFocus.focus) { lastFocus.focus(); }
            if (onClose) { onClose(); }
        };
        var veil = el('div', { 'class': 'a4-code-veil', onclick: closeIt });
        dlg.appendChild(el('h2', { 'class': 'a4-code-dialog-title', id: 'a4-code-dialog-title', text: title }));
        body.forEach(function (b) { dlg.appendChild(b); });
        var bar = el('div', { 'class': 'a4-code-dialog-actions' });
        actions.forEach(function (a) {
            bar.appendChild(el('button', { type: 'button', 'class': 'a4-btn' + (a.primary ? ' a4-btn-primary' : ''), onclick: function () { if (a.run() !== false) { closeIt(); } } }, [a.label]));
        });
        bar.appendChild(el('button', { type: 'button', 'class': 'a4-btn', onclick: closeIt }, [actions.length ? t('cancel') : t('close')]));
        dlg.appendChild(bar);
        dlg.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { e.stopPropagation(); closeIt(); }
            if (e.key === 'Tab') {
                var f = dlg.querySelectorAll('button, input, select, textarea, a[href]');
                if (!f.length) { return; }
                if (e.shiftKey && document.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
                else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
            }
        });
        root.appendChild(veil);
        root.appendChild(dlg);
        var first = dlg.querySelector('input, select, textarea, button');
        if (first) { first.focus(); }
        return closeIt;
    }

    function showReauth(url) {
        log(t('reauthNeeded'), 'warn');
        modal(t('reauthOpen'), [el('p', { text: t('reauthNeeded') })], [{ label: t('reauthOpen'), primary: true, run: function () { window.open(url, '_blank', 'noopener'); } }]);
    }

    function publishDialog(force) {
        var tab = activeTab();
        if (!tab || tab.virtual || !tab.file.canPublish) {
            return;
        }
        var b = state.bootstrap;
        var git = b.access.git.length > 0;
        var prefix = el('select', { id: 'a4-code-prefix', 'class': 'a4-code-input' }, b.commitPrefixes.map(function (p) { return el('option', { value: p, text: p }); }));
        var suggested = 'The ' + tab.name + ' file';
        var message = el('input', { id: 'a4-code-message', type: 'text', 'class': 'a4-code-input', value: suggested });
        var author = el('select', { id: 'a4-code-author', 'class': 'a4-code-input' }, [el('option', { value: 'user', text: t('authorUser') }), el('option', { value: 'installation', text: t('authorInstallation') })]);
        var body = [el('p', { 'class': 'a4-code-note', text: tab.path })];
        if (b.gitCommit && git) {
            body.push(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-prefix', 'class': 'a4-code-label', text: t('commitPrefix') }), prefix]));
            body.push(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-message', 'class': 'a4-code-label', text: t('commitMessage') }), message,
                el('button', { type: 'button', 'class': 'a4-btn a4-btn-small', onclick: function () { message.value = suggested; } }, [t('suggested')])]));
            body.push(el('div', { 'class': 'a4-code-field' }, [el('label', { 'for': 'a4-code-author', 'class': 'a4-code-label', text: t('commitAuthor') }), author]));
        }
        if (force) {
            body.push(el('p', { 'class': 'a4-code-note is-warn', text: t('draftOutdated') }));
        }
        modal(t('publishTitle', { file: tab.name }), body, [{ label: force ? t('publishAnyway') : t('publish'), primary: true, run: function () {
            doPublish(tab, { prefix: prefix.value, message: message.value, author: author.value });
        } }]);
    }

    function doPublish(tab, commit) {
        window.clearTimeout(saveTimer);
        tab.publishing = true;
        var text = textOf(tab);
        showPanel('output');
        log(t('publish') + ': ' + tab.path);
        api('publish', Object.assign({ path: tab.path, content: text, baseHash: tab.baseHash }, commit)).then(function (res) {
            tab.publishing = false;
            (res.output || []).forEach(function (l) { log(l); });
            tab.published = text;
            tab.saved = text;
            tab.drafted = false;
            tab.dirty = textOf(tab) !== text;
            tab.baseHash = res.hash;
            tab.file.hash = res.hash;
            tab.file.draft = null;
            tab.problems = [];
            renderProblems([]);
            renderTabs();
            renderStatus();
            renderBanner();
            announce(t('published', { file: tab.name }));
            log(t('published', { file: tab.path }), 'ok');
            reloadDrafts();
        }).catch(function (err) {
            tab.publishing = false;
            var d = err.data || {};
            (d.output || []).forEach(function (l) { log(l); });
            if (err.status === 409 && d.current !== undefined) {
                log(err.message, 'warn');
                compare(undefined, d.current);
                tab.pendingHash = d.hash;
                modal(t('publish'), [el('p', { text: err.message })], [{ label: t('merge'), primary: true, run: function () { closeDiff(); mergeDraft(tab); } },
                    { label: t('publishAnyway'), run: function () {
                        tab.baseHash = tab.pendingHash;
                        publishDialog(true);
                    } }]);
                return;
            }
            if (err.status === 422 && d.problems) {
                tab.problems = d.problems;
                renderProblems(d.problems);
                showPanel('problems');
            }
            failed(err);
        });
    }

    // ---------------------------------------------------------------- command palette and keys

    var COMMANDS = [
        ['workbench.commandPalette', 'commandPalette', function () { palette('>'); }],
        ['workbench.quickOpen', 'goToFile', function () { palette(''); }],
        ['code.goToUrl', 'goToUrl', function () { palette('@'); }],
        ['code.saveDraft', 'saveDraft', function () { saveDraft(); }],
        ['code.discardDraft', 'discardDraft', function () { discardDraft(); }],
        ['code.publish', 'publish', function () { publishDialog(); }],
        ['code.compare', 'compare', function () { compare(); }],
        ['code.reveal', 'reveal', function () { revealLine(); }],
        ['code.checkFile', 'checkFile', function () { var tab = activeTab(); if (tab && state.lang) { state.lang.check(tab).then(function () { showPanel('problems'); }); } }],
        ['code.newOverride', 'newOverride', function () {
            var tab = activeTab();
            if (tab && !tab.virtual && tab.file && tab.file.design && !tab.file.overrides) {
                api('overrides', { path: tab.path, siteAccess: state.siteAccess }).then(function (res) {
                    tab.file.overrides = res.places;
                    overrideWizard(res.places[0] ? res.places[0].source : '');
                }).catch(failed);
                return;
            }
            overrideWizard(tab && tab.file && tab.file.overrides && tab.file.overrides[0] ? tab.file.overrides[0].source : '');
        }],
        ['editor.formatDocument', 'formatDocument', function () { if (state.editor) { state.editor.getAction('editor.action.formatDocument').run(); } }],
        ['editor.goToDefinition', 'goToDefinition', function () { if (state.editor) { state.editor.getAction('editor.action.revealDefinition').run(); } }],
        ['workbench.view.outline', 'outline', function () { showView('outline'); }],
        ['code.preview', 'preview', function () { togglePreview(); }],
        ['code.compareOverridden', 'compareOverridden', function () { compareOverridden(); }],
        ['workbench.view.scm', 'sourceControl', function () { showView('scm'); }],
        ['workbench.view.search', 'search', function () { showView('search'); }],
        ['code.blame', 'toggleBlame', function () { toggleBlame(); }],
        ['code.merge', 'merge', function () { mergeDraft(); }],
        ['code.coedit', 'coeditStart', function () { toggleCoedit(); }],
        ['code.terminal', 'terminal', function () { openTerminal(); }],
        ['workbench.view.forge', 'forge', function () { showView('forge'); }],
        ['workbench.view.ai', 'aiPanel', function () { showView('ai'); }],
        ['code.logs', 'logs', function () { showLogs(); }],
        ['workbench.contrastAAA', 'contrastAAA', function () { state.settings['workbench.contrast'] = state.settings['workbench.contrast'] === 'aaa' ? '' : 'aaa'; applySettings(); applyContrast(); }],
        ['code.openCodeServer', 'openCodeServer', function () { openCodeServer(); }],
        ['code.compareHead', 'compareHead', function () { var tab = activeTab(); if (tab && !tab.virtual) { diffHead(tab.path, 'M'); } }],
        ['code.timeline', 'timeline', function () { showView('outline'); }],
        ['workbench.view.tokens', 'tokens', function () { showView('tokens'); }],
        ['code.showImage', 'showAsImage', function () { var tab = activeTab(); if (tab && /\.svg$/i.test(tab.path)) { openAsset(tab.path, true); } }],
        ['workbench.closeEditor', 'closeEditor', function () { if (state.active) { closeTab(state.active); } }],
        ['workbench.toggleSidebar', 'toggleSidebar', function () { toggleSide(); }],
        ['workbench.togglePanel', 'togglePanel', function () { togglePanel(); }],
        ['workbench.focusMode', 'focusMode', function () { toggleFocus(); }],
        ['workbench.openSettings', 'openSettings', function () { openVirtual('user:settings.json'); }],
        ['workbench.openKeybindings', 'openKeybindings', function () { openVirtual('user:keybindings.json'); }],
        ['workbench.view.explorer', 'explorer', function () { showView('explorer'); }],
        ['workbench.view.overrides', 'overrides', function () { showView('overrides'); }],
        ['workbench.view.drafts', 'drafts', function () { showView('drafts'); }],
        ['workbench.theme.auto', 'themeAuto', function () { setTheme('auto'); }],
        ['workbench.theme.light', 'themeLight', function () { setTheme('light'); }],
        ['workbench.theme.dark', 'themeDark', function () { setTheme('dark'); }],
        ['workbench.theme.hc', 'themeHc', function () { setTheme('hc'); }],
        ['workbench.theme.hcLight', 'themeHcLight', function () { setTheme('hc-light'); }]
    ];

    var DEFAULT_KEYS = [
        ['ctrl+shift+p', 'workbench.commandPalette'], ['f1', 'workbench.commandPalette'], ['ctrl+p', 'workbench.quickOpen'],
        ['ctrl+s', 'code.saveDraft'], ['ctrl+alt+p', 'code.publish'], ['ctrl+w', 'workbench.closeEditor'], ['ctrl+b', 'workbench.toggleSidebar'],
        ['ctrl+j', 'workbench.togglePanel'], ['ctrl+k z', 'workbench.focusMode'], ['ctrl+,', 'workbench.openSettings'],
        ['ctrl+k ctrl+s', 'workbench.openKeybindings'], ['ctrl+shift+e', 'workbench.view.explorer'], ['ctrl+alt+g', 'code.goToUrl'],
        ['shift+alt+f', 'editor.formatDocument'], ['ctrl+alt+o', 'workbench.view.outline'], ['ctrl+alt+n', 'code.newOverride'], ['ctrl+k v', 'code.preview'], ['ctrl+shift+f', 'workbench.view.search'], ['ctrl+shift+g', 'workbench.view.scm'], ['ctrl+alt+b', 'code.blame'], ['ctrl+`', 'code.terminal']
    ];

    function setTheme(choice) {
        state.settings['workbench.colorTheme'] = choice;
        applySettings();
    }

    function run(id) {
        var c = COMMANDS.filter(function (x) { return x[0] === id; })[0];
        if (c) {
            c[2]();
            return true;
        }
        return false;
    }

    function normalizeKey(e) {
        var k = e.key.length === 1 ? e.key.toLowerCase() : e.key.toLowerCase();
        if (k === ' ') { k = 'space'; }
        if (['control', 'shift', 'alt', 'meta'].indexOf(k) >= 0) { return null; }
        var parts = [];
        if (e.ctrlKey || e.metaKey) { parts.push('ctrl'); }
        if (e.shiftKey && k.length > 1) { parts.push('shift'); }
        else if (e.shiftKey && /[a-z0-9]/.test(k)) { parts.push('shift'); }
        if (e.altKey) { parts.push('alt'); }
        if (e.altKey && e.code && /^Key[A-Z]$/.test(e.code)) { k = e.code.substring(3).toLowerCase(); }
        parts.push(k);
        return parts.join('+');
    }

    function parseKeybindings() {
        var map = {};
        DEFAULT_KEYS.forEach(function (b) { map[b[0]] = b[1]; });
        var text = state.bootstrap && state.bootstrap.keybindingsText;
        if (text) {
            try {
                var clean = text.replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, function (m, s) { return s || ''; }).replace(/,(\s*[}\]])/g, '$1');
                JSON.parse(clean).forEach(function (b) {
                    var key = String(b.key).toLowerCase().replace(/cmd/g, 'ctrl');
                    if (b.command.charAt(0) === '-') { delete map[key]; } else { map[key] = b.command; }
                });
            } catch (e) { log('keybindings.json: ' + e.message, 'warn'); }
        }
        state.keybindings = map;
    }

    function onKey(e) {
        if (document.querySelector('.a4-code-dialog') && e.key !== 'Escape') {
            return;
        }
        var key = normalizeKey(e);
        if (!key) {
            return;
        }
        var combo = state.chord ? state.chord + ' ' + key : key;
        var map = state.keybindings;
        var hasPrefix = Object.keys(map).some(function (k) { return k.indexOf(combo + ' ') === 0; });
        if (map[combo]) {
            state.chord = null;
            e.preventDefault();
            e.stopPropagation();
            run(map[combo]);
        } else if (hasPrefix) {
            state.chord = combo;
            e.preventDefault();
            e.stopPropagation();
        } else {
            state.chord = null;
        }
        if (key === 'escape' && document.documentElement.classList.contains('a4-code-focus') && !document.querySelector('.a4-code-dialog') &&
            !(state.editor && state.editor.hasTextFocus())) {
            toggleFocus();
        }
    }

    function palette(mode) {
        var input = el('input', { type: 'text', 'class': 'a4-code-input a4-code-palette-input', role: 'combobox', 'aria-expanded': 'true',
            'aria-controls': 'a4-code-palette-list', 'aria-autocomplete': 'list', value: mode === '>' ? '>' : mode === '@' ? '@' : '',
            placeholder: mode === '>' ? t('typeCommand') : mode === '@' ? t('typeUrl') : t('typeFile'), 'aria-label': t('commandPalette') });
        var list = el('ul', { id: 'a4-code-palette-list', role: 'listbox', 'class': 'a4-code-palette-list', 'aria-label': t('commandPalette') });
        var items = [];
        var index = 0;
        var timer = null;
        var closeIt = modal(t('commandPalette'), [input, list], [], null);
        var dlg = input.closest('.a4-code-dialog');
        dlg.classList.add('is-palette');
        function render() {
            clear(list);
            items.forEach(function (it, i) {
                var li = el('li', { role: 'option', id: 'a4-code-opt-' + i, 'class': 'a4-code-palette-item' + (i === index ? ' is-active' : ''),
                    'aria-selected': i === index ? 'true' : 'false', onclick: function () { choose(i); } }, [el('span', { text: it.label }),
                    it.hint ? el('span', { 'class': 'a4-code-palette-hint', text: it.hint }) : null]);
                list.appendChild(li);
            });
            if (!items.length) {
                list.appendChild(el('li', { role: 'option', 'aria-disabled': 'true', 'class': 'a4-code-note', text: input.value.charAt(0) === '@' ? t('typeUrl') : t('noMatches') }));
            }
            input.setAttribute('aria-activedescendant', items.length ? 'a4-code-opt-' + index : '');
        }
        function choose(i) {
            var it = items[i];
            if (!it) {
                return;
            }
            closeIt();
            it.run();
        }
        function update() {
            var v = input.value;
            index = 0;
            if (v.charAt(0) === '>') {
                var q = v.substring(1).trim().toLowerCase();
                var reverse = {};
                Object.keys(state.keybindings).forEach(function (k) { reverse[state.keybindings[k]] = reverse[state.keybindings[k]] || k; });
                items = COMMANDS.filter(function (c) { return !q || t(c[1]).toLowerCase().indexOf(q) >= 0 || c[0].toLowerCase().indexOf(q) >= 0; })
                    .map(function (c) { return { label: t(c[1]), hint: reverse[c[0]] || '', run: c[2] }; });
                render();
            } else if (v.charAt(0) === '@') {
                items = [];
                render();
            } else {
                window.clearTimeout(timer);
                if (!v.trim()) {
                    items = state.tabs.map(function (tab) { return { label: tab.name, hint: tab.path, run: function () { activate(tab.path); } }; });
                    render();
                    return;
                }
                timer = window.setTimeout(function () {
                    api('find', { query: v }).then(function (res) {
                        items = res.paths.map(function (p) { return { label: basename(p), hint: p, run: function () { openFile(p); } }; });
                        render();
                    }).catch(failed);
                }, 200);
            }
        }
        input.addEventListener('input', update);
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { index = Math.min(items.length - 1, index + 1); render(); e.preventDefault(); }
            if (e.key === 'ArrowUp') { index = Math.max(0, index - 1); render(); e.preventDefault(); }
            if (e.key === 'Enter') {
                e.preventDefault();
                if (input.value.charAt(0) === '@') { closeIt(); goToUrl(input.value.substring(1).trim()); } else { choose(index); }
            }
        });
        update();
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }

    // ---------------------------------------------------------------- start

    function siteAccessOptions() {
        clear(ui.saSelect);
        ui.saSelect.appendChild(el('option', { value: '', text: state.bootstrap.siteAccess || '-' }));
        state.bootstrap.siteAccesses.forEach(function (sa) {
            ui.saSelect.appendChild(el('option', { value: sa, text: sa }));
        });
        ui.saSelect.value = state.siteAccess;
    }

    function start() {
        build();
        loadCodicons();
        window.addEventListener('keydown', onKey, true);
        window.addEventListener('beforeunload', function (e) {
            if (state.tabs.some(function (x) { return x.dirty; })) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
        window.ExpCodePerf = { interactive: 0, opens: [], server: [] };
        state.cmMode = touchMode();
        var editorLib = state.cmMode ? (config.cm6 ? loadScript(config.cm6 + '/exp-cm6.js').then(function () { return null; }) : Promise.resolve(null)) : loadMonaco();
        Promise.all([api('bootstrap'), editorLib]).then(function (all) {
            state.bootstrap = all[0];
            state.settings = Object.assign({}, all[0].settings);
            parseKeybindings();
            siteAccessOptions();
            createEditor(all[1]);
            showView(state.view);
            activate(null);
            if (state.bootstrap.readOnly) {
                log(t(state.bootstrap.readOnly === 'demo' ? 'readOnlyDemo' : 'readOnlySetting'), 'warn');
                announce(t(state.bootstrap.readOnly === 'demo' ? 'readOnlyDemo' : 'readOnlySetting'));
            }
            if (config.tableMissing) {
                log('exp_code_draft: ./console exp:upgrade --apply', 'warn');
            }
            loadContributions();
            applyContrast();
            if (state.bootstrap.ai) {
                ui.activity.insertBefore(el('button', { type: 'button', 'class': 'a4-code-act', 'aria-pressed': 'false', 'data-view': 'ai', 'aria-label': t('aiPanel'),
                    title: t('aiPanel'), onclick: function () { showView('ai'); } }, [icon('sparkle')]), ui.activity.querySelector('.a4-code-act-gap'));
            }
            if (config.open) {
                openFile(config.open).then(function () {
                    if (config.line && state.editor) {
                        state.editor.revealLineInCenter(config.line);
                        state.editor.setPosition({ lineNumber: config.line, column: 1 });
                        state.editor.focus();
                    }
                });
            }
            root.setAttribute('aria-busy', 'false');
            if (window.performance) { window.ExpCodePerf.interactive = Math.round(performance.now()); }
        }).catch(failed);
    }

    start();
}());
