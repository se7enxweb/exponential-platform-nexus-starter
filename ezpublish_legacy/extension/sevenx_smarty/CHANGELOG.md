# Changelog

## 1.0.1 (2026-12-20)

- Updated: Requires `smarty/smarty` `^5.9.5`. Smarty 5.0 to 5.9.4 is affected by four security advisories:
  GHSA-9cmp-frq8-fff8 (PHP code injection through `$smarty.const[...]`, up to 5.9.4), GHSA-4qj8-vmh5-pr46 (cache
  poisoning to code execution through `{nocache}`, up to 5.9.3), GHSA-2475-g8g6-26jq (PHP tag bypass through `{strip}`,
  up to 5.9.2) and GHSA-gf35-x225-r8rq (security sandbox escape, before 5.9.2). Smarty 5.9.5 fixes all four.
- Updated: Version 1.0.1 in `ezinfo.php` and `extension.xml`.

## 1.0.0 (2026-12-03)

- Official status Supported, Composer type `exponential-extension`.
