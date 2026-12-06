# Status

## Current position
- Implemented homepage improvements (hero pillars, “Start here”, explicit CTAs) and added an owned conversion channel via `RSS`.
- Added `draft` frontmatter support for blog posts; draft posts are excluded from being published.
- Added explicit ordering for talks via `order` frontmatter; talks lists are now sorted deterministically.
- Project external links are rendered on the project page header (similar to `slidesUrl` for talks), not on project cards.
- Projects use a single ordered grid with category labels, local preview images, and individual detail pages.

## Task table

| Area | Task | Status |
| --- | --- | --- |
| Home | Add “Start here” section above latest writing | Done |
| Home | Add topic/pillar badges under the hero | Done |
| Home | Add explicit CTAs (blog + talks) and a speaking inquiry link | Done |
| Home | Update the portrait with the supplied conference photo and responsive image sizes | Done |
| Home | Tighten recent talks selection without relying on talk dates | Done |
| Growth | Add an RSS feed endpoint and link it from the homepage | Done |
| Content | Add `draft` metadata to blog posts and exclude drafts from publication | Done |
| Content | Add a way to reorder talks in the talks list | Done |
| Talks | Add matching illustrated previews to all five talk cards | Done |
| Talks | Add a plain speaking-history list of all 59 conferences with their years from the supplied workbook | Done |
| Appearance | Add subtle desktop-only section-specific particle backgrounds with resource caps, motion preferences, and browser verification | Done |
| Projects | Render project external URL link on the project page header (not on cards) | Done |
| Projects | Add the fourteen web, app, game, and tool projects with category labels and previews on every card | Done |
| Projects | Filter the project grid by label with counts and an All option | Done |
| Projects | Use Ketris-style illustrations for cards with narrow screenshots and retain screenshots on detail pages | Done |
| Projects | Match the four web-project cards to the illustrated preview style | Done |
| Build | Run `npm run build` and fix any issues | Done |
