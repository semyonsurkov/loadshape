# loadshape

**Turn your React components into their own loading skeletons.**

[![npm](https://img.shields.io/npm/v/loadshape?color=cb3837)](https://www.npmjs.com/package/loadshape)
![React 18 and 19](https://img.shields.io/badge/React-18%20%7C%2019-087ea4)
[![MIT license](https://img.shields.io/badge/license-MIT-467657)](https://github.com/semyonsurkov/loadshape/blob/main/LICENSE)

[**Try the playground ↗**](https://semyonsurkov.github.io/loadshape/) · [API](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.md) · [Examples](https://github.com/semyonsurkov/loadshape/tree/main/examples) · [Русский](https://github.com/semyonsurkov/loadshape/blob/main/README.ru.md)

[![A list of profile cards switches from skeletons to real content](https://raw.githubusercontent.com/semyonsurkov/loadshape/main/docs/assets/skeleton.gif)](https://semyonsurkov.github.io/loadshape/)

Write the layout once. While `loading` is true, CSS paints the text, images and controls
already on the page. Text bars follow line breaks as the component resizes. Your children
stay mounted, and loadshape never measures individual fields in JavaScript.

## Quick start

```sh
npm install loadshape
```

```jsx
import * as Skeleton from 'loadshape/skeleton';
import 'loadshape/skeleton.css';

const placeholder = { name: 'Alex Morgan', bio: 'Design engineer based in London.' };

export function Profile({ user, loading }) {
  if (!loading && !user) return <p>Profile unavailable.</p>;
  const { name, bio } = loading ? placeholder : user;

  return (
    <article aria-busy={loading}>
      <Skeleton.Block loading={loading}>
        <h2>{name}</h2>
        <p>{bio}</p>
      </Skeleton.Block>
    </article>
  );
}
```

Use placeholder text close to the length you expect. It determines the loading layout;
longer responses can still wrap differently. While loading, the skeleton is `inert`.
Keep active controls and any status announcement outside it.

## Choose a skeleton

| Component         | Use it when…                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `Skeleton.Block`  | A plain `div` fits your layout. Shimmer can continue offscreen.                       |
| `Skeleton.Root`   | You need automatic offscreen pause or a different element, such as `render={<ul />}`. |
| `Skeleton.Static` | A heading or label should stay visible during loading.                                |
| `Skeleton.Repeat` | You want several placeholder rows from one template.                                  |

Both `Block` and `Root` respect reduced motion. [CSS variables](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.md#css-variables) control color, delay and shimmer.

## More loading states

For inline activity and page transitions, use the full imports **instead of** the two skeleton imports above:

```jsx
import { Skeleton, Spinner, RouteProgress } from 'loadshape';
import 'loadshape/styles.css';
```

[Spinner](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.md#spinner) · [RouteProgress](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.md#routeprogress) · [TanStack Router](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.md#tanstack-router)

---

[Next.js example](https://github.com/semyonsurkov/loadshape/tree/main/examples/nextjs) · [TanStack Query example](https://github.com/semyonsurkov/loadshape/tree/main/examples/tanstack-query) · [Agent skill](https://github.com/semyonsurkov/loadshape/tree/main/skills/loadshape) · [Benchmarks](https://github.com/semyonsurkov/loadshape/tree/main/benchmarks/skeleton) · [Changelog](https://github.com/semyonsurkov/loadshape/blob/main/packages/loadshape/CHANGELOG.md)
