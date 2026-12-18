/*
 * Exponential Code: the language services of the workbench (C2), for Monaco.
 *
 * Copyright (C) 1998 - 2026 Exponential Foundation and 7x; All rights reserved.
 * License: GNU General Public License v2.0 (or any later version)
 *
 * workbench.js calls window.expCodeLanguage(ctx) once Monaco is loaded. ctx: monaco, api(action, data), openFile(path),
 * activeTab(), log(line, kind), setProblems(tab, problems), t(key, values), siteAccess().
 * Templates (.tpl, .stpl): completion of functions, operators, fetch functions, variables and snippets; hover with
 * the help center's reference; go to definition of include URIs and node views; live diagnostics; outline;
 * formatting (the server's indenter). INI files: completion and hover of sections and settings from the kernel's
 * defaults. Everything else: live diagnostics only (php, JSON, translations, styling rules).
 */
(function () {
    'use strict';

    window.expCodeLanguage = function (ctx) {
        var monaco = ctx.monaco;
        var catalog = null;
        var catalogWait = null;
        var docs = {};
        var outlines = {};
        var schemas = {};
        var lintTimers = {};

        function getCatalog() {
            if (catalog) {
                return Promise.resolve(catalog);
            }
            if (!catalogWait) {
                catalogWait = ctx.api('catalog').then(function (c) { catalog = c; return c; });
            }
            return catalogWait;
        }

        function pathOf(model) {
            return model.uri.path.replace(/^\//, '');
        }

        function getDoc(kind, name) {
            var key = kind + ':' + name;
            if (!docs[key]) {
                docs[key] = ctx.api('doc', { kind: kind, name: name }).then(function (r) { return r.markdown; }).catch(function () { return null; });
            }
            return docs[key];
        }

        function getOutline(model) {
            var key = model.uri.toString();
            var version = model.getVersionId();
            var cached = outlines[key];
            if (cached && cached.version === version) {
                return cached.promise;
            }
            var promise = ctx.api('outline', { path: pathOf(model), content: model.getValue() }).catch(function () {
                return { symbols: [], variables: {}, includes: [] };
            });
            outlines[key] = { version: version, promise: promise };
            return promise;
        }

        // the Smarty templates (.stpl) share the template tokenizer
        if (!monaco.languages.getLanguages().some(function (l) { return l.id === 'smarty'; })) {
            monaco.languages.register({ id: 'smarty', extensions: ['.stpl'], aliases: ['Smarty template'] });
        }

        // ------------------------------------------------------------ completion

        var SNIPPETS = [
            ['if', '{if ${1:condition}}\n\t$0\n{/if}', 'if ... /if'],
            ['ifelse', '{if ${1:condition}}\n\t$2\n{else}\n\t$0\n{/if}', 'if ... else ... /if'],
            ['foreach', '{foreach ${1:\\$list} as ${2:\\$item}}\n\t$0\n{/foreach}', 'foreach ... /foreach'],
            ['def', '{def \\$${1:name}=${2:value}}', 'def'],
            ['include', "{include uri='design:${1:path/to/template.tpl}'${2: name=value}}", 'include a template'],
            ['fetchlist', "{def \\$${1:children}=fetch( 'content', 'list', hash( 'parent_node_id', ${2:\\$node.node_id},\n\t'sort_by', ${3:\\$node.sort_array},\n\t'limit', ${4:10} ) )}", "fetch( 'content', 'list' )"],
            ['fetchnode', "{def \\$${1:node}=fetch( 'content', 'node', hash( 'node_id', ${2:2} ) )}", "fetch( 'content', 'node' )"],
            ['cacheblock', "{cache-block keys=array( ${1:\\$uri_string} )}\n\t$0\n{/cache-block}", 'cache-block'],
            ['switch', '{switch match=${1:\\$value}}\n{case match=${2:1}}\n\t$0\n{/case}\n{case}\n{/case}\n{/switch}', 'switch ... case'],
            ['attr', '{attribute_view_gui attribute=${1:\\$node.data_map.${2:title}}}', 'attribute_view_gui'],
            ['nodeline', "{node_view_gui view='${1:line}' content_node=${2:\\$child}}", 'node_view_gui'],
            ['i18n', "{'${1:Text}'|i18n( '${2:design/standard}' )}", 'i18n'],
            ['washurl', '{${1:\\$node.url_alias}|ezurl}', 'ezurl']
        ];

        function tplCompletion(model, position) {
            var line = model.getLineContent(position.lineNumber).substring(0, position.column - 1);
            var word = model.getWordUntilPosition(position);
            var range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
            var K = monaco.languages.CompletionItemKind;
            return getCatalog().then(function (c) {
                var items = [];
                var m;
                if ((m = /fetch\(\s*'([\w-]+)'\s*,\s*'([\w-]*)$/.exec(line))) {
                    Object.keys(c.fetch[m[1]] || {}).forEach(function (fn) {
                        var params = (c.fetch[m[1]][fn] || []).filter(function (p) { return p.required; }).map(function (p) { return p.name; });
                        items.push({ label: fn, kind: K.Function, insertText: fn, range: range, detail: "fetch( '" + m[1] + "', '" + fn + "' )" + (params.length ? ' - ' + params.join(', ') : ''),
                            documentation: { value: '' }, data: { kind: 'fetch', name: m[1] + '/' + fn } });
                    });
                    return items;
                }
                if (/fetch\(\s*'([\w-]*)$/.test(line)) {
                    Object.keys(c.fetch).forEach(function (mod) {
                        items.push({ label: mod, kind: K.Module, insertText: mod, range: range, detail: 'module' });
                    });
                    return items;
                }
                if (/\|[\w-]*$/.test(line)) {
                    c.operators.forEach(function (op) {
                        items.push({ label: op, kind: K.Operator, insertText: op, range: range, detail: 'operator', data: { kind: 'operator', name: op } });
                    });
                    return items;
                }
                if (/\$[\w.]*$/.test(line)) {
                    return getOutline(model).then(function (o) {
                        Object.keys(o.variables || {}).concat(['node', 'module_result', 'current_user', 'site', 'ui_context', 'view_parameters', 'persistent_variable'])
                            .forEach(function (v, i, all) {
                                if (all.indexOf(v) === i) {
                                    items.push({ label: v, kind: K.Variable, insertText: v, range: range,
                                        detail: o.variables && o.variables[v] ? 'defined on line ' + o.variables[v] : 'common' });
                                }
                            });
                        return items;
                    });
                }
                if (/\{\/?[\w-]*$/.test(line)) {
                    var closing = /\{\/[\w-]*$/.test(line);
                    Object.keys(c.functions).forEach(function (fn) {
                        if (closing && !c.functions[fn]) {
                            return;
                        }
                        items.push({ label: fn, kind: c.functions[fn] ? K.Struct : K.Function, insertText: fn, range: range,
                            detail: c.functions[fn] ? 'block function' : 'function', data: { kind: 'function', name: fn } });
                    });
                    ['else', 'elseif', 'delimiter', 'case', 'skip', 'break', 'continue', 'literal', 'section-else'].forEach(function (k) {
                        items.push({ label: k, kind: K.Keyword, insertText: k, range: range, detail: 'keyword' });
                    });
                    return items;
                }
                SNIPPETS.forEach(function (s) {
                    items.push({ label: s[0], kind: K.Snippet, insertText: s[1], insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                        range: range, detail: s[2], documentation: s[1].replace(/\$\{\d+:([^}]*)\}/g, '$1').replace(/\$\d/g, '').replace(/\\\$/g, '$') });
                });
                return items;
            });
        }

        function resolveItem(item) {
            if (!item.data) {
                return Promise.resolve(item);
            }
            return getDoc(item.data.kind, item.data.name).then(function (md) {
                if (md) {
                    item.documentation = { value: md };
                }
                return item;
            });
        }

        ['exptpl', 'smarty'].forEach(function (lang) {
            monaco.languages.registerCompletionItemProvider(lang, {
                triggerCharacters: ['{', '|', '$', "'", '/'],
                provideCompletionItems: function (model, position) {
                    return tplCompletion(model, position).then(function (items) { return { suggestions: items }; });
                },
                resolveCompletionItem: resolveItem
            });
        });

        // ------------------------------------------------------------ hover

        function tplHover(model, position) {
            var lineText = model.getLineContent(position.lineNumber);
            var word = model.getWordAtPosition(position);
            if (!word) {
                return null;
            }
            // the tpl word may contain a dash (cache-block)
            var start = word.startColumn - 1;
            var end = word.endColumn - 1;
            while (start > 0 && /[\w-]/.test(lineText[start - 1])) { start--; }
            while (end < lineText.length && /[\w-]/.test(lineText[end])) { end++; }
            var name = lineText.substring(start, end);
            var before = lineText.substring(0, start);
            var kind = null;
            var full = name;
            var m;
            if (/\|\s*$/.test(before)) {
                kind = 'operator';
            } else if (/\{\/?\s*$/.test(before)) {
                kind = 'function';
            } else if ((m = /fetch\(\s*'([\w-]+)'\s*,\s*'$/.exec(before))) {
                kind = 'fetch';
                full = m[1] + '/' + name;
            } else if (/[\s(,]$/.test(before) && /^\s*\(/.test(lineText.substring(end))) {
                kind = 'operator';
            }
            if (!kind) {
                return null;
            }
            return getDoc(kind, full).then(function (md) {
                if (!md) {
                    return null;
                }
                return { range: new monaco.Range(position.lineNumber, start + 1, position.lineNumber, end + 1), contents: [{ value: md }] };
            });
        }

        ['exptpl', 'smarty'].forEach(function (lang) {
            monaco.languages.registerHoverProvider(lang, { provideHover: tplHover });
        });

        // ------------------------------------------------------------ go to definition

        function includeAt(model, position) {
            var line = model.getLineContent(position.lineNumber);
            var re = /(['"])(design:[\w./-]+\.(?:tpl|stpl|twig))\1/g;
            var m;
            while ((m = re.exec(line))) {
                var s = m.index + 2;
                var e = s + m[2].length;
                if (position.column >= s && position.column <= e) {
                    return { uri: m[2], range: new monaco.Range(position.lineNumber, s, position.lineNumber, e) };
                }
            }
            re = /node_view_gui[^}]*view\s*=\s*(['"])([\w]+)\1/g;
            while ((m = re.exec(line))) {
                var vs = m.index + m[0].lastIndexOf(m[2]) + 1;
                if (position.column >= vs && position.column <= vs + m[2].length) {
                    return { uri: '/node/view/' + m[2] + '.tpl', range: new monaco.Range(position.lineNumber, vs, position.lineNumber, vs + m[2].length) };
                }
            }
            return null;
        }

        ['exptpl', 'smarty'].forEach(function (lang) {
            monaco.languages.registerDefinitionProvider(lang, {
                provideDefinition: function (model, position) {
                    var hit = includeAt(model, position);
                    if (!hit) {
                        return null;
                    }
                    return ctx.api('definition', { uri: hit.uri, siteAccess: ctx.siteAccess() }).then(function (r) {
                        if (!r.readable) {
                            ctx.log(hit.uri + ' -> ' + r.path + ' (' + ctx.t('noAccess') + ')', 'warn');
                            return null;
                        }
                        return { uri: monaco.Uri.from({ scheme: 'exp-code', path: '/' + r.path }), range: new monaco.Range(1, 1, 1, 1) };
                    }).catch(function (err) {
                        ctx.log(err.message, 'warn');
                        return null;
                    });
                }
            });
            monaco.languages.registerLinkProvider(lang, {
                provideLinks: function (model) {
                    var links = [];
                    model.getLinesContent().forEach(function (line, i) {
                        var re = /(['"])(design:[\w./-]+\.(?:tpl|stpl|twig))\1/g;
                        var m;
                        while ((m = re.exec(line))) {
                            links.push({ range: new monaco.Range(i + 1, m.index + 2, i + 1, m.index + 2 + m[2].length), tooltip: m[2], expUri: m[2] });
                        }
                    });
                    return { links: links };
                },
                resolveLink: function (link) {
                    return ctx.api('definition', { uri: link.expUri, siteAccess: ctx.siteAccess() }).then(function (r) {
                        link.url = monaco.Uri.from({ scheme: 'exp-code', path: '/' + r.path });
                        return link;
                    }).catch(function () { return link; });
                }
            });
        });

        // a definition or a link in another file opens it in the workbench
        if (monaco.editor.registerEditorOpener) {
            monaco.editor.registerEditorOpener({
                openCodeEditor: function (source, resource, selection) {
                    if (resource.scheme !== 'exp-code') {
                        return false;
                    }
                    ctx.openFile(resource.path.replace(/^\//, '')).then(function () {
                        var line = selection && (selection.startLineNumber || selection.lineNumber);
                        if (line && ctx.editor()) {
                            ctx.editor().revealLineInCenter(line);
                            ctx.editor().setPosition({ lineNumber: line, column: 1 });
                        }
                    });
                    return true;
                }
            });
        }

        // ------------------------------------------------------------ outline and formatting

        var SymbolKind = monaco.languages.SymbolKind;

        function tplSymbols(model) {
            return getOutline(model).then(function (o) {
                var roots = [];
                var stack = [];
                (o.symbols || []).forEach(function (s) {
                    var range = new monaco.Range(s.line, 1, Math.max(s.line, s.endLine), model.getLineMaxColumn(Math.min(model.getLineCount(), Math.max(s.line, s.endLine))));
                    var sym = { name: s.name + (s.detail ? ' ' + s.detail : ''), detail: '', kind: s.block ? SymbolKind.Namespace : (s.name === 'def' ? SymbolKind.Variable : SymbolKind.Function),
                        range: range, selectionRange: new monaco.Range(s.line, s.column, s.line, s.column + s.name.length + 1), children: [], tags: [] };
                    while (stack.length && stack[stack.length - 1].depth >= s.depth) {
                        stack.pop();
                    }
                    if (stack.length) {
                        stack[stack.length - 1].sym.children.push(sym);
                    } else {
                        roots.push(sym);
                    }
                    if (s.block) {
                        stack.push({ depth: s.depth, sym: sym });
                    }
                });
                return roots;
            });
        }

        function iniSymbols(model) {
            var out = [];
            model.getLinesContent().forEach(function (line, i) {
                var m = /^\s*\[([^\]]+)\]/.exec(line);
                if (m) {
                    out.push({ name: m[1], detail: '', kind: SymbolKind.Namespace, range: new monaco.Range(i + 1, 1, i + 1, line.length + 1),
                        selectionRange: new monaco.Range(i + 1, 1, i + 1, line.length + 1), tags: [] });
                }
            });
            return out;
        }

        function phpSymbols(model) {
            var out = [];
            model.getLinesContent().forEach(function (line, i) {
                var m = /^\s*(?:abstract\s+|final\s+)?(class|interface|trait)\s+(\w+)/.exec(line) || /^\s*(?:(?:public|protected|private|static|abstract|final)\s+)*function\s+(\w+)/.exec(line);
                if (m) {
                    var name = m[2] || m[1];
                    out.push({ name: name, detail: m[2] ? m[1] : 'function', kind: m[2] ? SymbolKind.Class : SymbolKind.Method,
                        range: new monaco.Range(i + 1, 1, i + 1, line.length + 1), selectionRange: new monaco.Range(i + 1, 1, i + 1, line.length + 1), tags: [] });
                }
            });
            return out;
        }

        ['exptpl', 'smarty'].forEach(function (lang) {
            monaco.languages.registerDocumentSymbolProvider(lang, { provideDocumentSymbols: tplSymbols });
        });
        monaco.languages.registerDocumentSymbolProvider('ini', { provideDocumentSymbols: function (m) { return iniSymbols(m); } });
        monaco.languages.registerDocumentSymbolProvider('php', { provideDocumentSymbols: function (m) { return phpSymbols(m); } });

        monaco.languages.registerDocumentFormattingEditProvider('exptpl', {
            provideDocumentFormattingEdits: function (model, options) {
                return ctx.api('format', { path: pathOf(model), content: model.getValue(), tabSize: options.tabSize, insertSpaces: options.insertSpaces })
                    .then(function (r) {
                        return [{ range: model.getFullModelRange(), text: r.content }];
                    }).catch(function (err) { ctx.log(err.message, 'warn'); return []; });
            }
        });

        // ------------------------------------------------------------ INI: sections and settings of the kernel

        function getSchema(model) {
            var name = pathOf(model).split('/').pop();
            if (!schemas[name]) {
                schemas[name] = ctx.api('iniSchema', { path: pathOf(model) }).then(function (r) { return r.schema || {}; }).catch(function () { return {}; });
            }
            return schemas[name];
        }

        function sectionAt(model, lineNumber) {
            for (var i = lineNumber; i >= 1; i--) {
                var m = /^\s*\[([^\]]+)\]/.exec(model.getLineContent(i));
                if (m) {
                    return m[1];
                }
            }
            return null;
        }

        monaco.languages.registerCompletionItemProvider('ini', {
            triggerCharacters: ['['],
            provideCompletionItems: function (model, position) {
                var before = model.getLineContent(position.lineNumber).substring(0, position.column - 1);
                var word = model.getWordUntilPosition(position);
                var range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
                var K = monaco.languages.CompletionItemKind;
                return getSchema(model).then(function (schema) {
                    var items = [];
                    if (/^\s*\[[\w-]*$/.test(before)) {
                        Object.keys(schema).forEach(function (s) {
                            items.push({ label: s, kind: K.Module, insertText: s + ']', range: range, documentation: schema[s]._doc || '' });
                        });
                    } else if (/^\s*[\w-]*$/.test(before)) {
                        var sec = schema[sectionAt(model, position.lineNumber) || ''] || {};
                        Object.keys(sec).forEach(function (k) {
                            if (k === '_doc') {
                                return;
                            }
                            items.push({ label: k, kind: K.Property, insertText: k + '=', range: range, detail: 'default: ' + sec[k]['default'],
                                documentation: sec[k].doc || '' });
                        });
                    }
                    return { suggestions: items };
                });
            }
        });

        monaco.languages.registerHoverProvider('ini', {
            provideHover: function (model, position) {
                var line = model.getLineContent(position.lineNumber);
                var m = /^\s*([\w-]+)(\[[^\]]*\])?=/.exec(line);
                var s = /^\s*\[([^\]]+)\]/.exec(line);
                return getSchema(model).then(function (schema) {
                    if (s && schema[s[1]]) {
                        return { contents: [{ value: '**[' + s[1] + ']**\n\n' + (schema[s[1]]._doc || '') }] };
                    }
                    var sec = sectionAt(model, position.lineNumber);
                    if (m && sec && schema[sec] && schema[sec][m[1]]) {
                        var d = schema[sec][m[1]];
                        return { contents: [{ value: '**[' + sec + '] ' + m[1] + '**\n\n' + (d.doc || '') + '\n\nDefault: `' + d['default'] + '`' }] };
                    }
                    return null;
                });
            }
        });

        // ------------------------------------------------------------ live diagnostics

        function lint(tab, level) {
            if (!tab || tab.virtual || !tab.model || tab.file.large) {
                return Promise.resolve();
            }
            var version = tab.model.getVersionId();
            return ctx.api('lint', { path: tab.path, content: tab.model.getValue(), level: level || 'syntax' }).then(function (r) {
                if (tab.model.isDisposed() || tab.model.getVersionId() !== version) {
                    return;
                }
                tab.liveProblems = r.problems;
                ctx.setProblems(tab);
            }).catch(function () { /* the next change asks again */ });
        }

        function runtime(tab) {
            if (!tab || tab.virtual) {
                return;
            }
            ctx.api('runtimeErrors', { path: tab.path }).then(function (r) {
                tab.runtimeProblems = r.problems;
                ctx.setProblems(tab);
            }).catch(function () { /* the logs may not be readable */ });
        }

        // PHP through Phpactor (installed with exp:code:install phpactor): completion, hover, go to definition
        if (ctx.phpactor()) {
            var phpAsk = function (op, model, position) {
                return ctx.api('php', { op: op, path: pathOf(model), content: model.getValue(), line: position.lineNumber, column: position.column });
            };
            monaco.languages.registerCompletionItemProvider('php', {
                triggerCharacters: ['>', ':', '$', '\\'],
                provideCompletionItems: function (model, position) {
                    var word = model.getWordUntilPosition(position);
                    var range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn };
                    return phpAsk('completion', model, position).then(function (r) {
                        return { suggestions: r.items.map(function (i) {
                            return { label: i.label, detail: i.detail, insertText: i.insertText || i.label, range: range,
                                kind: i.kind === 2 || i.kind === 3 ? monaco.languages.CompletionItemKind.Method : i.kind === 7 ? monaco.languages.CompletionItemKind.Class :
                                    i.kind === 10 ? monaco.languages.CompletionItemKind.Property : monaco.languages.CompletionItemKind.Text };
                        }) };
                    }).catch(function () { return { suggestions: [] }; });
                }
            });
            monaco.languages.registerHoverProvider('php', {
                provideHover: function (model, position) {
                    return phpAsk('hover', model, position).then(function (r) {
                        return r.contents ? { contents: [{ value: r.contents }] } : null;
                    }).catch(function () { return null; });
                }
            });
            monaco.languages.registerDefinitionProvider('php', {
                provideDefinition: function (model, position) {
                    return phpAsk('definition', model, position).then(function (r) {
                        if (!r.location || !r.location.path) { return null; }
                        return { uri: monaco.Uri.from({ scheme: 'exp-code', path: '/' + r.location.path }), range: new monaco.Range(r.location.line, 1, r.location.line, 1) };
                    }).catch(function () { return null; });
                }
            });
        }

        return {
            opened: function (tab) {
                lint(tab, 'strict');
                runtime(tab);
            },
            changed: function (tab) {
                window.clearTimeout(lintTimers[tab.path]);
                lintTimers[tab.path] = window.setTimeout(function () { lint(tab, 'syntax'); }, 700);
            },
            check: function (tab) {
                return lint(tab, 'strict');
            },
            outline: function (model) {
                var lang = model.getLanguageId();
                if (lang === 'exptpl' || lang === 'smarty') {
                    return tplSymbols(model);
                }
                if (lang === 'ini') {
                    return Promise.resolve(iniSymbols(model));
                }
                if (lang === 'php') {
                    return Promise.resolve(phpSymbols(model));
                }
                return Promise.resolve([]);
            },
            catalog: getCatalog
        };
    };
}());
