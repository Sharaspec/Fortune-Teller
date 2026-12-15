# GitHub REST: file contents and atomic commits

- **Sources:**
  - <https://docs.github.com/en/rest/repos/contents> (get and create/update file contents)
  - <https://docs.github.com/en/rest/git/commits> (create a commit)
  - <https://docs.github.com/en/rest/git/trees> (create a tree)
  - <https://docs.github.com/en/rest/git/refs> (get and update a reference)
- **Retrieved:** 2026-12-15 (pages show API version `2026-03-10`)

## Headers used in every request (from the docs' curl samples)
```
Accept: application/vnd.github+json
Authorization: Bearer <YOUR-TOKEN>
X-GitHub-Api-Version: 2026-03-10
```

## Get repository content: `GET /repos/{owner}/{repo}/contents/{path}`
- Returns a file (Base64 `content` and its blob `sha`) or, for a directory, an array of entries.
- Custom media types: `application/vnd.github.raw+json` returns raw file contents; `application/vnd.github.object+json` always returns an object.
- Size limits: "1 MB or smaller: All features of this endpoint are supported. Between 1-100 MB: Only the `raw` or `object` custom media types are supported." Our `read_file` caps at 100 KB anyway.

## Create or update file contents: `PUT /repos/{owner}/{repo}/contents/{path}`
- Body: `message` (required), `content` ("The new file content, using Base64 encoding", required), `sha` ("**Required if you are updating a file**. The blob SHA of the file being replaced."), `branch`, `committer`, `author`.
- Fine-grained token: "Contents" repository permissions (write); plus "Workflows" (write) to change `.github/workflows`.
- Warning quoted: "If you use this endpoint and the 'Delete a file' endpoint in parallel, the concurrent requests will conflict … You must use these endpoints serially instead."
- One file = one commit. **For multi-file proposals we use the Git Data API below** so a proposal becomes exactly one commit.

## Atomic multi-file commit (Git Data API)
1. `GET /repos/{o}/{r}/git/ref/heads/main` → current commit SHA (check it equals the proposal's base SHA).
2. `GET /repos/{o}/{r}/git/commits/{sha}` → `tree.sha` of that commit.
3. `POST /repos/{o}/{r}/git/trees` with `base_tree` and `tree: [{ path, mode: "100644", type: "blob", content }]`.
   - Quoted: "`base_tree`: The SHA1 of an existing Git tree object which will be used as the base for the new tree … Entries defined in the `tree` parameter will overwrite items from `base_tree` with the same `path`."
   - Quoted: "Use either `tree.sha` or `content` to specify the contents of the entry. Using both … will return an error." `sha: null` deletes a file (we never send that: no deletes in v1).
4. `POST /repos/{o}/{r}/git/commits` with `message`, `tree` (new tree SHA), `parents: [base commit SHA]`. Returns `201` and the new commit `sha`. Token needs "Contents" (write).
5. `PATCH /repos/{o}/{r}/git/refs/heads/main` with `{ sha: newCommitSha, force: false }`.
   - Quoted: "`force`: Indicates whether to force the update or to make sure the update is a fast-forward update. Leaving this out or setting it to `false` will make sure you're not overwriting work. Default: `false`."
   - Status codes: `200` OK, `409` Conflict, `422`. **A 422 or 409 means `main` moved**: mark the proposal "conflict"; never retry with `force: true`.

## Owner decision
Approve commits **straight to `main`** (no branch, no PR). Netlify deploys the new commit to production; Netlify rollback is the undo.

Worked example against a local mock of these endpoints: [../examples/03-atomic-commit-to-main.ts](../examples/03-atomic-commit-to-main.ts).
