// exp-cm6.js: CodeMirror 6 for the touch mode of Exponential Code, as one script: window.ExpCM.
import { EditorView, basicSetup } from 'codemirror'
import { EditorState } from '@codemirror/state'
import { keymap } from '@codemirror/view'
import { indentWithTab } from '@codemirror/commands'
import { html } from '@codemirror/lang-html'
import { css } from '@codemirror/lang-css'
import { javascript } from '@codemirror/lang-javascript'
import { php } from '@codemirror/lang-php'
import { json } from '@codemirror/lang-json'
import { xml } from '@codemirror/lang-xml'

window.ExpCM = { EditorView, EditorState, basicSetup, keymap, indentWithTab, languages: { html, css, javascript, php, json, xml } }
