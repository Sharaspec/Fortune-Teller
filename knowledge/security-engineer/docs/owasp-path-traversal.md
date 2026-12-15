# OWASP Path Traversal

- **Source:** <https://owasp.org/www-community/attacks/Path_Traversal>
- **Retrieved:** 2026-12-15

## Key points (quoted)
- "A path traversal attack … aims to access files and directories that are stored outside the web root folder. By manipulating variables that reference files with 'dot-dot-slash (../)' sequences and its variations or by using absolute file paths."
- How to protect yourself:
  - "Prefer working without user input when using file system calls"
  - "Ensure the user cannot supply all parts of the path"
  - "Validate the user's input by only accepting known good – do not sanitize the data"
  - "If forced to use user input for file operations, normalize the input before using in file io API's"
- Encoded variants: "`%2e%2e%2f` represents `../`", "`..%2f` represents `../`", "`%2e%2e%5c` represents `..\`", double-encoded "`%252e%252e%255c` represents `..\`", overlong "`..%c0%af` represents `../`".
- Null byte: "null bytes `%00` can be injected to terminate the filename … `?file=secret.doc%00.pdf`".
- Windows: "Directory separator: '/' or '\'".

## Applied to the Agent Console path allow-list
The "user input" here is the **model's** `path` argument in `read_file` and `propose_change`. Following OWASP:
1. **Accept known good only**: an explicit allow-list of globs; anything else is rejected, never "cleaned".
2. **Reject before normalizing**: any `%`, `\`, NUL or control character, a leading `/`, a drive letter, `..` segments, empty segments (`//`), or a trailing `.`.
3. **Deny wins** over allow (`netlify/**`, `netlify.toml`, `.github/**`, `.claude/**`, package and lock files, `scripts/**`, build config, `src/agents-console/**`, `.env*`, keys).
4. Match **case-sensitively** against exact lowercase paths, and also reject case variants of denied names (`Netlify.toml`).
5. Re-run the same check on Approve; never trust the stored result.

Runnable proof with the OWASP variants: [../examples/01-path-allowlist.ts](../examples/01-path-allowlist.ts).
