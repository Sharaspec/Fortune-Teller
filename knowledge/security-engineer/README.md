# Knowledge: security-engineer

Read every file here before answering, and prefer it over memory.

- `docs/owasp-llm01-prompt-injection.md`: direct and indirect injection, the seven mitigations
- `docs/owasp-secrets-management.md`: least privilege, lifecycle, detection, our secret inventory
- `docs/owasp-content-security-policy.md`: CSP guidance checked against our policy
- `docs/owasp-path-traversal.md`: traversal variants and how the allow-list rejects them
- `docs/github-fine-grained-tokens.md`: creating a least-privilege token; permissions per endpoint
- `examples/01-path-allowlist.ts`: the allow-list, tested with 31 attack paths
- `examples/02-secret-scan.ts`: a secret scanner that checks every tracked file
- `examples/03-csp-blocks-inline-script.ts`: a real-browser test that our CSP blocks inline script and exfiltration

Run an example: `node knowledge/security-engineer/examples/<file>.ts`.
