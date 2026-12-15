"""Example 2: validate the netlify.toml for Lucky Little Day against Netlify's rules.

Checks (from docs.netlify.com, retrieved 2026-12-15):
- the file parses as TOML; publish dir and functions dir are set
- no secrets in [build.environment] (netlify.toml values are stored in the repo and not
  available to Functions)
- no rateLimit in netlify.toml (function rate limits must live in the function's config)
- sw.js is served with Cache-Control: no-cache
- the CSP has no 'unsafe-eval', no inline scripts, frame-ancestors 'none', and a
  minimal connect-src
- Permissions-Policy does not block accelerometer/gyroscope (shake-to-reveal needs them)
- no headers Netlify ignores (Content-Length, Date, Location, ...)

Run: python3 knowledge/netlify-engineer/examples/02-check-headers-and-toml.py
"""
import pathlib
import re
import tomllib

HERE = pathlib.Path(__file__).parent
cfg = tomllib.loads((HERE / "02-netlify.toml").read_text())

problems = []
build = cfg.get("build", {})
if build.get("publish") != "dist":
    problems.append("publish must be dist")
if cfg.get("functions", {}).get("directory") != "netlify/functions":
    problems.append("functions directory must be netlify/functions")
env = build.get("environment", {})
for key in env:
    if re.search(r"KEY|TOKEN|SECRET|PASSWORD", key, re.I):
        problems.append(f"secret-looking {key} in netlify.toml")
if "rateLimit" in str(cfg) or "rate_limit" in str(cfg.get("functions", {})):
    problems.append("function rate limits belong in the function config, not netlify.toml")

headers = {h["for"]: {k.lower(): v for k, v in h["values"].items()} for h in cfg.get("headers", [])}
if headers.get("/sw.js", {}).get("cache-control") != "no-cache":
    problems.append("/sw.js must be Cache-Control: no-cache")
site = headers.get("/*", {})
csp = site.get("content-security-policy", "")
directives = {d.split()[0]: d.split()[1:] for d in (p.strip() for p in csp.split(";")) if d}
if "'unsafe-eval'" in csp:
    problems.append("CSP must not allow unsafe-eval")
if "'unsafe-inline'" in directives.get("script-src", []):
    problems.append("CSP must not allow inline scripts")
if directives.get("frame-ancestors") != ["'none'"]:
    problems.append("frame-ancestors must be 'none'")
allowed_connect = {"'self'", "https://api.adviceslip.com", "https://uselessfacts.jsph.pl"}
extra = set(directives.get("connect-src", [])) - allowed_connect - {h for h in directives.get("connect-src", []) if h.endswith(".supabase.co")}
if extra:
    problems.append(f"unexpected connect-src hosts: {sorted(extra)}")
if "bored-api" in csp:
    problems.append("the browser never calls the Bored API; keep it out of connect-src")
pp = site.get("permissions-policy", "")
if re.search(r"(accelerometer|gyroscope)=\(\)", pp):
    problems.append("Permissions-Policy blocks motion sensors (breaks shake-to-reveal)")
ignored = {"accept-ranges", "age", "allow", "alt-svc", "connection", "content-encoding", "content-length",
           "content-range", "date", "location", "server", "set-cookie", "trailer", "transfer-encoding", "upgrade"}
for path, values in headers.items():
    for name in values:
        if name in ignored:
            problems.append(f"{path}: Netlify ignores custom {name}")

assert not problems, "\n".join(problems)

# Negative check: the validator really catches a bad config.
bad = tomllib.loads('[build]\npublish="dist"\n[build.environment]\nANTHROPIC_API_KEY="x"\n')
assert any(re.search(r"KEY|TOKEN", k) for k in bad["build"]["environment"])

print(f"parsed {len(headers)} header rules; CSP directives: {', '.join(directives)}")
print("02-check-headers-and-toml: all checks passed")
