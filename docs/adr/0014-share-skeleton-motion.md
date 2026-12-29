# 0014. Share shimmer timing within each loading root

[English](0014-share-skeleton-motion.md) · [Русский](0014-share-skeleton-motion.ru.md)

- Status: accepted
- Date: 2026-12-29

## Context

The [benchmark](../../benchmarks/skeleton/README.md) creates 200 active animations for 100 cards
in a single 0.2.7 root. Each field runs a separate delay and mask animation.

## Options

- Keeping independent field animations preserves local timing overrides but scales animation
  count with the number of fields.
- Masking the entire root would fade backgrounds, borders and static content.
- Sharing the position while painting individual fields keeps the original markup and surfaces.

## Decision

Animate a registered percentage on the loading root. Fields use the inherited gradient and
position as their mask. A separate delay supplies transparent paint even under reduced motion.
Each loading root resets `--_skeleton_h` so an outer delay cannot hide a nested skeleton.
The observer from [ADR 0013](0013-pause-offscreen-skeleton-shimmer.md) pauses only the shimmer.
Reusing it avoids allocating a new observer each time loading resumes. After the last target
is removed, disconnect and clear pending entries with `takeRecords()` so a later subscription
does not receive stale visibility changes. The document is a weak key and the target map
stays empty between loads.
The ESM build retains separate modules to allow unused indicators to be dropped by bundlers.

## Consequences

Set delay, duration and shimmer opacity on the root or its ancestors. Each field can still set
its own paint color. The loading root owns its CSS animation; put unrelated container animation
on a parent. Without CSS `@property`, the position can change discretely. Updating inherited
styles still costs work, so animation count alone does not measure speed.

## Update: mask creation, 2026-12-29

Keep the position local to the root and inherit the complete mask. The root starts with
`--_skeleton_idle: none`. The discrete switch to `initial` halfway to the 5% keyframe
enables the gradient fallback. At 300% width the gradient's 65% stop starts at −5% of
the field width and travels 200%, reaching the field at 2.5% of the cycle.
Keep the two mask declarations
beside their paint rules to avoid repeating the selectors inside media queries.
`revert-layer` preserves application masks under reduced motion.

Animating the entire mask value froze the position in WebKit. Enabling the gradient earlier
added work to Chromium's second frame. The [benchmark](../../benchmarks/skeleton/README.md)
also measures seven callbacks to cover the first visible motion.

## Update: stagger mask preparation

Creating every mask at once coincided with long startup frames in Chromium. Keep one
linear animation and use two discrete switches. At 2% of the cycle (halfway to the 4%
keyframe), `--_skeleton_a` enables the shared gradient at `--_skeleton_x`. Every third
child resets `--_skeleton_b` for its subtree, so these branches can use the mask immediately.
The rest follow at 2.5% (halfway to 5%). The root resets both switches, including when nested.
`--_skeleton_h` hides paint during the appearance delay.

The split depends on the tree and both switches may land in one frame. Earlier preparation
costs more in the first two callbacks. See the [measurements](../research/loading-demand.ru.md)
for the comparison and WebKit difference.
