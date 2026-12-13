# Contributing

Reproduce a false alarm with synthetic text or a small JSON object. Include the expected result, actual rule code, browser or Node version and steps to reproduce. Avoid private messages and production locale dumps.

For a rule change add a positive test and a similar example that must stay unflagged. Put shared rules in dist/core.js, labels in both languages in dist/messages.js and regression tests in tests/audit.test.js. Run npm test and try the two samples in both interface languages. Submit a focused pull request explaining what changed and any trade-offs.

Review checklist for maintainers

- Reproduce the report and inspect changed error severities.
- Check the English and Arabic UI, CLI exit status and mobile layout.
- Keep processing local. Avoid sending translation data to external services.
- Update the release notes and example expectations when behavior changes.
