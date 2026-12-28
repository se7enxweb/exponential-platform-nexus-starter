# sevenx_smarty

**Official status:** Officially Supported for Exponential 6. Smarty templates are built into Exponential 6.0.15 as a kernel feature; this extension brings the same engine to installations without it.

## Exponential 6.0.15 and later

Exponential 6.0.15 requires this extension and activates it on every new installation. There the Smarty engine is the
kernel's own (`lib/smarty`, `settings/smarty.ini`, the `.stpl` templates of the design fallback), and the extension
defers to it: it ships no class that the kernel already has, and the kernel's `.autoloadignore` keeps the autoload
generator out of `extension/sevenx_smarty`, so nothing is registered twice and no kernel class is overridden. Any
engine code a later release carries for installations without the kernel feature is therefore inert on 6.0.15.
