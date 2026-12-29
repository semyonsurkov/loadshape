---
'loadshape': minor
---

Add `loadshape/skeleton` and `loadshape/skeleton.css` for apps using only skeletons.
The existing package and stylesheet imports still include all indicators.
Share shimmer timing across each loading skeleton root and preserve module boundaries in the ESM build.
Add `Skeleton.Block` for a plain div without `render` or offscreen pause.
Keep shimmer linear at every list size and reuse the disconnected observer on subsequent loads.
Set skeleton timing and shimmer opacity on the root or its ancestors.
Preserve transparent link decorations and text bar thickness in the bundled CSS.
Prepare masks in two batches by sibling type. The default cycle now includes a 350 ms
rest after the 1.4 s sweep. `--skeleton_duration` sets the full cycle, including the 20% rest.
Skip the parent check for text-only table cells, headings and paragraphs.
