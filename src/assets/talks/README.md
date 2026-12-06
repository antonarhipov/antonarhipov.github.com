# Talk previews

The talk cards use 1200 x 750 SVG illustrations with a short title and monospace subtitle on the left and topic-specific geometric artwork on the right. Their warm cream backgrounds, dark text, and terracotta, teal, and gold accents give them a distinct palette while retaining the layout of the project cards.

Regenerate all five illustrations with:

```sh
node scripts/generate-talk-previews.mjs
```

Both preview generators use `scripts/lib/preview-artwork.mjs` for the shared canvas and typography. The talk generator supplies its own `colorMap` palette. Each talk's `preview` and `previewAlt` frontmatter select its image and accessible description. Astro generates responsive image variants during the build.
