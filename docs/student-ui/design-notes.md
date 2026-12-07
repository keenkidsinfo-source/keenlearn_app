# Student UI design notes (login + dashboard)

Audience: children aged 6 to 10 on school Chromebooks (1366×768) and classroom screens (1024×768).
Direction: an illustrated storybook. Warm paper, ink headings, one accent, and the game covers doing the visual work.

## Tokens (tailwind.config.ts, additive; subject colours untouched)

| Token | Hex | Use |
| --- | --- | --- |
| `paper` / `paper-deep` / `paper-edge` | #FBF6EC / #F3EAD8 / #E4D6BE | page ground / sidebar and tone steps / 1px edges |
| `ink` / `ink-soft` / `ink-faint` | #2A2320 / #5B4F46 / #766A5F | text 14.3:1 / secondary 7.4:1 / icons and placeholders 4.9:1 |
| `accent` / `accent-dark` / `accent-tint` | #1F5C99 / #174878 / #DFE9F4 | the one action colour (white on it 6.9:1), hover, today tint |

The accent is a fountain-pen blue. It deepens the existing KeenKids brand blue and avoids the
cream-plus-rust combination that generated UIs default to. The warm tones come from the illustrations.

## Type

- Display: Fraunces (SOFT axis) via next/font, set by `font-display`. Used for h1 (32 to 40px), section h2 (24 to 28px) and game titles.
- Body: Nunito (the app's existing face), now self-hosted through next/font in place of the render-blocking CSS `@import`.
- Sizes: 16px is the minimum for anything a child reads, list text is 18px, and buttons are 17 to 20px extra-bold. No all-caps labels.

## Components (globals.css)

`.storybook` (page root: paper, ink, themed selection, 3px accent focus ring), `.btn-accent` (pill, 52px+),
`.btn-ink` (outlined pill, 48px), `.btn-quiet` (44px back/secondary link). Icons are authored SVGs in
`src/components/student/icons.tsx` (24px grid, 2px round stroke) and replace emoji used as icons.

## Before → after

| Before | After |
| --- | --- |
| Five competing hues (blue bar, purple Today, teal build, subject tints) | Paper and ink plus one accent. Subject is shown by icon and label. |
| Emoji as icons on every control; unlabeled trophy icon | One SVG icon set; "My achievements" is a labelled button |
| 12px sidebar labels, 12px gray "← Back" links | 16px labels; every target is 44px or more (audited: none smaller) |
| Past days at 60% opacity (gray on gray fails AA) | Full-contrast `ink-soft` plus a check mark with "Done" for screen readers |
| All-caps eyebrows (TODAY, THIS WEEK) above headings | "Today: Coding" as one heading; school name moved under the h1 |
| 672px column leaves 40% of 1366 empty | Two columns from 1024px: the week on the left, coding games with the cover on the right |
| Login: gradient, KK·LEARN pill badge, equal Student/Teacher cards | Title page with an ink lantern drawing; "I'm a student" is the primary action, "I'm a teacher" is secondary |
| Unlabelled teacher inputs (placeholder only) | Visible Email / Password labels, `autoComplete` hints |
| Zoom disabled (`userScalable: false`) | Zoom allowed; checked at 200% |

## Coding collection

`CodingCollection` (server-safe) shows a primary card with the 4:3 cover, title, status line, prompt and
one action ("Continue your project" or "Open this week's game"). Other games are grouped as
This week / Open any time / Coming up / Earlier games. Each row is fully clickable and ends in
Open or Continue. Rows without a cover are text only. An empty collection renders nothing.

## Motion and accessibility

Motion is limited to colour and hover transitions and a 1px press. `prefers-reduced-motion` turns
transitions off globally. List rows use an inset focus ring so the rounded list does not clip it.
Landmarks: aside › nav "Student", header, main, nav "Choose a week". Today's row has `aria-current="date"`.

## Open items

- Cover art at /images/coding/*-v1.svg is still being drawn by another agent. Until it lands the card shows broken-image alt text.
- `/dev-preview/student` (dev only, 404 in production) renders the dashboard with sample data: `?state=empty|g12|nocovers|nocoding`.
