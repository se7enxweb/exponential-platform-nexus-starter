// exp-collab.js: what Exponential Code needs for co-editing, as one script: window.ExpCollab.
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'
import { MonacoBinding } from 'y-monaco'

window.ExpCollab = { Y, WebsocketProvider, MonacoBinding, versions: { yjs: '13.6.33', 'y-websocket': '3.1.0', 'y-monaco': '0.1.6' } }
