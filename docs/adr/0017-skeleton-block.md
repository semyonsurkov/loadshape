# 0017. Offer a div-only Skeleton.Block

[English](0017-skeleton-block.md) · [Русский](0017-skeleton-block.ru.md)

- Status: accepted
- Date: 2026-12-30

## Context

The smallest comparison bundle is 1295 gzip bytes. With 897 bytes of skeleton CSS,
the remaining 398 bytes cannot fit the current Root implementation.

## Options

Dropping `render` or visibility tracking from Root would break existing integrations.
Using attributes directly would leave consumers responsible for `inert` across React versions.

## Decision

Export `Skeleton.Block` and `BlockProps` through both skeleton namespaces. Block takes
`loading`, div attributes and a div ref. It shares Root's loading attributes and CSS.
It always renders a div and never registers a visibility observer.

## Consequences

The [benchmark](../../benchmarks/skeleton/README.md) measured 1117 gzip bytes for Block
and 1967 for Root, each imported alone with skeleton CSS. Block can animate offscreen.
Use Root for automatic pause or to apply the skeleton to an existing element.
