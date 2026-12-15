# Web Share, localStorage and persistent storage (MDN)

- **Sources:**
  - MDN, [`Navigator.share()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share) (modified 2026-07-16)
  - MDN, [`Window.localStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage) (modified 2026-10-12)
  - MDN, [`StorageManager.persist()`](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist) (modified 2026-10-12)
- **Retrieved:** 2026-12-15

## `navigator.share()` (quoted)
- "**Secure context:** This feature is available only in secure contexts (HTTPS)."
- "invokes the native sharing mechanism of the device to share data such as text, URLs, or files."
- Data: `url`, `text`, `title` ("May be ignored by the target"), `files`. "All properties are optional but at least one known data property must be specified."
- Rejects with `NotAllowedError` when "the window does not have transient activation" (so call it from a tap), with `InvalidStateError` when "other sharing operations are in progress", and with `TypeError` for bad data.
- "The Web Share API is gated by the web-share permission policy."
→ Call `share` only inside the Share button's click handler; if `navigator.share` is missing or throws anything but `AbortError` (user cancelled), fall back to copying the text.

## `localStorage` (quoted)
- "the stored data is saved across browser sessions … `localStorage` data has no expiration time."
- "`localStorage` data for a document loaded in a 'private browsing' or 'incognito' session is cleared when the last 'private' tab is closed."
- "The keys and the values stored with `localStorage` are in the UTF-16 string format." → store JSON strings.
- Throws `SecurityError` if "the user has configured the browsers to prevent the page from persisting data." → wrap every access in try/catch and keep working in memory.
- "`localStorage` data **is specific to the protocol of the document**."

## `navigator.storage.persist()` (quoted)
"requests permission to use persistent storage, and returns a Promise that resolves to `true` if permission is granted … The browser may or may not honor the request." MDN's pattern:
```js
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().then((persistent) => { /* … */ });
}
```
→ Call it once after the user saves their first quest or habit.

## Our rules
- Quest progress lives **only** on the device (owner decision). Globe questions are **never** stored.
- Versioned wrapper (`{ v: 1, … }`, `lld:` prefix), 60-day pruning.
