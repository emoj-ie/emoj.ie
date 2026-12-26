# Manual screen-reader checklist (issue #19)

Automated coverage (axe in `tests/a11y.spec.ts`, keyboard journeys in
`tests/keyboard.spec.ts`) cannot hear what a screen reader actually says.
This checklist is run by a human, once per major interaction change, on:

- **VoiceOver + Safari** (macOS): `Cmd+F5` to start.
- **NVDA + Firefox** (Windows): free download from nvaccess.org.

Record findings as comments on issue #19 (or a follow-up issue per
blocker). A run is "complete" when every row has a ✅ or a filed issue.

## 1. Search & copy journey

| Step                    | Expect to hear                                           | VoiceOver | NVDA |
| ----------------------- | -------------------------------------------------------- | --------- | ---- |
| Land on home, press `/` | "Search emojis, search text field" (focus moves)         | ☐         | ☐    |
| Type "shamrock"         | After a beat: "1 result" (polite, no per-keystroke spam) | ☐         | ☐    |
| Press `↓`               | "shamrock" highlighted/announced via active descendant   | ☐         | ☐    |
| Press `Enter`           | "Copied ☘️!" from the live region                        | ☐         | ☐    |
| Press `Esc`, `Esc`      | Query cleared, then focus leaves the field               | ☐         | ☐    |

## 2. Grid browse

| Step                               | Expect                                                                   | VoiceOver | NVDA |
| ---------------------------------- | ------------------------------------------------------------------------ | --------- | ---- |
| Tab to the grid on a category page | One tab stop: "grinning face — copy, link"                               | ☐         | ☐    |
| Arrow right/down                   | Each tile announced by name, no "image" noise, no double announcement    | ☐         | ☐    |
| Press `Enter` on a tile            | Copy confirmation announced; page does not navigate                      | ☐         | ☐    |
| Press `Shift+Enter`                | Detail page opens; focus lands on main content; new page title announced | ☐         | ☐    |

## 3. Detail page read-through

| Step              | Expect                                                                     | VoiceOver | NVDA |
| ----------------- | -------------------------------------------------------------------------- | --------- | ---- |
| Read from the top | Breadcrumb links, h1 name, hero announced once as "grinning face, image"   | ☐         | ☐    |
| Copy rows         | Each row: label ("Codepoints"), value, "Copy, button"                      | ☐         | ☐    |
| Press `c`         | Copy confirmation from the single live region                              | ☐         | ☐    |
| Skin tone picker  | Group label announced; each swatch has a name (not "button button button") | ☐         | ☐    |
| Facts list        | Version/category/subgroup read as term/definition pairs                    | ☐         | ☐    |

## Known limitations / expectations

- The copy-mode selector announces the format name and example value.
- The recents strip on home only exists after a copy; it announces
  "Recently copied" as a section heading.
- GA-locale announcements are out of scope until M5 (`lang` per locale).

## Run log

| Date      | Runner | SR/Browser       | Result      |
| --------- | ------ | ---------------- | ----------- |
| _pending_ | owner  | VoiceOver/Safari | not yet run |
| _pending_ | owner  | NVDA/Firefox     | not yet run |
