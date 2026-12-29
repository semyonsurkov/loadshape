# 0015. Limit shimmer updates for large groups

[English](0015-step-shimmer-for-large-groups.md) · [Русский](0015-step-shimmer-for-large-groups.ru.md)

- Status: superseded by [ADR-0018](0018-rest-between-sweeps.md)
- Date: 2026-12-29

## Revision

Use linear timing at every list size. After deferring the gradient in ADR 0014,
the [benchmark](../research/loading-demand.ru.md) showed that the step limit held
movement to 25 changes per second even when the browser delivered more frames.
Removing the threshold also saved 40 gzip bytes. Check main-thread time separately
because more frequent movement can increase work.

## Original context

With [one shared animation](0014-share-skeleton-motion.md), each new mask position still
invalidates descendant styles. In the first [benchmark](../../benchmarks/skeleton/README.md)
100 cards took 23.40 ms of Chromium main-thread work at loading onset. The target was under 15 ms.

## Options

- Keeping linear motion everywhere retains the cost on large lists.
- Stepping every root reduces smoothness even on a single card.
- Counting nodes with JavaScript would require tracking changes to the rendered tree.

## Decision

Use `:has(:nth-child(32))` to recognize a group of at least 32 siblings inside a loading root.
Use 35 steps per cycle for that root, 25 updates per second at the default duration. At 42 steps
two of three runs exceeded the target median on 100 cards.
Smaller trees retain linear motion. Measure both onset and a full default cycle to catch
work deferred beyond the initial two frames.

## Consequences

The threshold is a heuristic, not a measured browser limit. A wide group of unrelated elements
also triggers it, while many small nested groups might not. Custom durations change the update
rate. The delay, offscreen pause, reduced motion and DOM structure are unchanged.
