# 0016. Offer skeleton-only imports

[English](0016-skeleton-imports.md) · [Русский](0016-skeleton-imports.ru.md)

- Status: accepted
- Date: 2026-12-29

## Context

The [benchmark](../../benchmarks/skeleton/README.md) measured 2,833 gzip bytes for `Skeleton.Root`
and the full stylesheet. The target for apps using only that component is below 2,000 bytes.

## Options

Re-exporting the namespace through the main entry kept `Static` and `Repeat` in the esbuild
bundle. Removing other indicators from the existing stylesheet would break their consumers.

## Decision

Expose `loadshape/skeleton` and `loadshape/skeleton.css`. The main entry reuses the same
module. Build the full stylesheet from the skeleton stylesheet and the remaining indicators.
Keep both existing imports. The private play-state property from ADR 0013 becomes `--_skeleton_play`.

## Consequences

Applications choose one stylesheet. The dedicated imports measured 1,993 gzip bytes for `Root`
with CSS. Other bundlers, exports and compression settings can change this result.
