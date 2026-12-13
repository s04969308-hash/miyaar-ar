# Miyaar · مِعيار

[Try the bilingual checker](https://miyaar-ar.s04969308.workers.dev/) · [العربية](README.ar.md) · [Contribute](CONTRIBUTING.md) · [MIT](LICENSE)

Miyaar checks Arabic translations in the browser or during a build. Paste lines of UI copy, or compare an English JSON dictionary with its Arabic counterpart. No dependency installation, API key or upload is required.

**Try a 30-second check.** The preloaded text has a missing `{{name}}`, a noun that needs the dual form and an untranslated button. Change the first three Arabic lines to `مرحبًا {{name}}!`, `لديك رسالتان` and `حفظ التغييرات`. Run the check again. All three flags should disappear. Switch to JSON files and choose Try example to see a different fixture.

### Why Arabic needs its own checks

A source like `{{count}} messages` can become `رسالتان` at two. Miyaar allows an omitted `{{count}}` for zero, one and two in recognized plural groups, but still checks variables such as `{{sender}}`. It lists absent Arabic cardinal suffixes as review notes so maintainers can decide whether fallbacks are deliberate.

| Input | Result |
| --- | --- |
| Source `Hello {{name}}`, translation `أهلًا` | Error, missing placeholder |
| `لديك ٢ رسائل` | Review, consider `رسالتان` |
| English `100`, Arabic `١٠٠` | Same digits |
| Broken or duplicate JSON keys | Reject input before checking |

### Run locally

Use Node.js 20 or later with full ICU. From this directory run the following commands.

```sh
npm test
node cli.js examples/en.json examples/ar.json
node cli.js examples/en.json examples/ar-broken.json
node cli.js examples/ar.json
```

The broken example deliberately exits with 1. The CLI prints JSON to stdout and uses exit 0 for no errors, 1 for findings classified as errors, and 2 for input problems. Warnings alone do not fail a build. The included GitHub workflow runs tests and checks the clean example. Replace the sample paths with your app's locale files to check a real release. For a browser preview, serve `dist/` over HTTP using a static server such as `python3 -m http.server 8000 --directory dist`. Open http://localhost:8000. The source link in local builds downloads the main branch from GitHub.

### Reuse the engine

```js
import { audit } from './dist/core.js'
const result = audit({ mode: 'text', source: 'Hello {{name}}', target: 'أهلاً' })
console.log(result.issues[0].code) // missingVar
```

Use `mode: 'json'` with JSON strings for object dictionaries. Keys in reports use JSON Pointer paths. Text mode compares aligned lines starting at 1. Comparison is optional. Without a source, source-dependent checks are skipped. Inputs are limited to 512 KiB each, 5000 leaves or lines, 32 levels and paths up to 2048 characters.

### Coverage and limits

- Presence, blank entries, repeated keys, non-string leaves, common markup, printf tokens, single and double braces, JavaScript-style substitutions and named placeholders.
- Arabic, Persian and Latin digits, common text corruption, punctuation and direction marks. Some brand names and intentional formatting need manual review.
- Cardinal categories via `Intl.PluralRules('ar')` and [i18next JSON v4 suffixes](https://www.i18next.com/translation-function/plurals). The noun heuristic covers nine common nouns in simple phrases. The explorer demonstrates three. Full grammatical case, complex ICU messages, arbitrary template expressions, HTML validation and semantic fidelity require separate review.
- The initial suite has 557 automated cases, including generated boundary values and token permutations. It measures regressions on fixtures, not real-world linguistic accuracy. See [tests](tests/audit.test.js).
- Browser input stays on-device. Reports can contain key names and snippets. Review them before sharing or publishing CI output.

### Release history

0.1.0 introduces the browser checker, CLI, regression suite, example files and bilingual guide. This is the initial public source package. No external adoption metrics are claimed.
