# PeakProxy JSON Formatter

[Format, validate or minify JSON online](https://peakproxy.io/tools/json-formatter)

Keep long IDs, duplicate keys, numeric precision, escape sequences and the original field order. The formatter changes whitespace only, so comparing API responses does not silently rewrite values.

## Run locally

Install [Node.js](https://nodejs.org/) 22.16 or later. No npm dependencies, accounts or network requests. Run in PowerShell, bash or zsh on Windows, Linux or macOS.

```sh
git clone https://github.com/PeakProxy/json-formatter.git
cd json-formatter
npm test
echo '{"id":9007199254740993,"ports":[8080,3128]}' | node cli.mjs
```

Pipe a UTF-8 JSON document into the CLI. The default indentation is two spaces. Use `--indent=4` for four spaces or `--minify` for compact output. Use `--check` in scripts for silent validation. The exit status is zero on success and nonzero on errors.

```sh
node cli.mjs --minify < input.json > compact.json
```

In PowerShell use `Get-Content -Raw -Encoding utf8 input.json | node cli.mjs --check`. On older Windows PowerShell, set `$OutputEncoding = [System.Text.UTF8Encoding]::new($false)` first so non-ASCII text is preserved. Keep the output path distinct from the input.

## JavaScript

```js
import { formatJson } from './json-format.mjs'

console.log(formatJson(' { "amount":3.000E-4 } ', 0))
```

Pass 0, 2 or 4 spaces. The module throws a SyntaxError on malformed JSON and a RangeError for oversized documents. It accepts a single JSON value, with no trailing commas or comments. The input limit is 1 MiB, the output limit is 4 MiB and nesting is limited to 128 levels. If formatting exceeds the output limit, use compact mode.

[Inspect HTTP headers](https://peakproxy.io/tools/http-header-inspector) · [Public JSON datasets](https://peakproxy.io/tools/free-proxy-list) · [Documentation](https://docs.peakproxy.io/) · [PeakProxy](https://peakproxy.io/)
