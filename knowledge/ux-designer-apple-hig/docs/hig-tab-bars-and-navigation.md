# Apple HIG: tab bars and navigation

- **Source:** <https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- **Retrieved:** 2026-12-15 (page change log: "June 8, 2026 Updated terminology and art")

## Best practices (quoted, bold as in the HIG)
- "A tab bar lets people navigate between top-level sections of your app … They also let people quickly switch between sections of the view while preserving the current navigation state within each section."
- "**Use a tab bar to support navigation, not to provide actions.** … If you need to provide controls that act on elements in the current view, use a toolbar instead."
- "**Make sure the tab bar is visible when people navigate to different sections of your app.** If you hide the tab bar, people can forget which area of the app they're in. The exception is when a modal view covers the tab bar."
- "**Use the appropriate number of tabs required to help people navigate your app.** … it's generally easier to navigate among fewer tabs."
- "**Don't disable or hide tab bar buttons, even when their content is unavailable.** … If a section is empty, explain why its content is unavailable."
- "**Include tab labels to help with navigation.** … Use single words whenever possible."
- "**Use a badge to indicate that critical information is available.** … Reserve badges for critical information so you don't dilute their impact and meaning."
- iOS: "A tab bar floats above content at the bottom of the screen."

## Applied to Lucky Little Day
| HIG | Our decision |
|---|---|
| Fewer tabs are easier | **Exactly three tabs** (owner decision): Globe, Cookie, Quests |
| Navigation, not actions | "Shake or tap", "Crack", "Draw a quest" live **inside** each tab, never in the bar |
| Always visible | The bar stays on every tab screen; only modal sheets (Settings, write-your-own fortune) cover it |
| Preserve state per section | Switching tabs keeps each tab's state (a revealed answer stays until the next reveal) |
| Single-word labels | **Globe · Cookie · Quests** in the bar; full names ("Stardust Globe") as each screen's `<h1>` |
| Don't hide empty tabs | Empty Micro Quests shows a friendly "Draw a quest or paste your list" state, not a hidden tab |
| Badges only for critical info | **No badges at all** (no-pressure rule; nothing here is critical) |
| Agent Console | Separate admin page `/agents`, **never** in the tab bar |
