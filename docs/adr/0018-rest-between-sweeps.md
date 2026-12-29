# 0018. Rest between shimmer sweeps

[English](0018-rest-between-sweeps.md) · [Русский](0018-rest-between-sweeps.ru.md)

- Status: accepted
- Supersedes [ADR-0015](0015-step-shimmer-for-large-groups.md)
- Date: 2026-12-30

## Context

The continuous sweep in [ADR 0014](0014-share-skeleton-motion.md) updates inherited styles
throughout loading. WebKit also clipped a link overflowing a heading when the heading
happened to be the third sibling, activating its mask before the sweep.

## Options

Limiting updates to 25 per second left visible gaps during the sweep. Animating every field
increased the number of animations and main-thread work. Changing selectors alone did not
reliably reduce work over repeated cycles.

## Decision

Keep the 1.4 s linear sweep. Add a 350 ms rest, changing the default `--skeleton_duration`
from 1.4 s to 1.75 s. An explicit duration still sets the entire cycle: 80% sweep and 20% rest.
This changes the default in ADR 0003. Keep the independent appearance delay and reduced motion.

Group early masks by every third sibling of the same element type. The two discrete switches
start at 1.6% and 2% of the cycle (28 and 35 ms by default). The last keyframe for
`--_skeleton_a` is at 60%, so it switches back to `none` halfway to 100%, at 80%.
The position returns to its starting value while the mask is off.

## Consequences

The [benchmark](../../benchmarks/skeleton/README.md) includes the rest in both work and
update rates. The saving comes from time without a moving mask. Only the default sweep
preserves its previous speed. The grouping is a heuristic and depends on markup.
