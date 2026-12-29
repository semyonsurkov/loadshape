# loadshape

**Скелетоны из ваших React-компонентов.**

[![npm](https://img.shields.io/npm/v/loadshape?color=cb3837)](https://www.npmjs.com/package/loadshape)
![React 18 и 19](https://img.shields.io/badge/React-18%20%7C%2019-087ea4)
[![Лицензия MIT](https://img.shields.io/badge/license-MIT-467657)](https://github.com/semyonsurkov/loadshape/blob/main/LICENSE)

[**Открыть демо ↗**](https://semyonsurkov.github.io/loadshape/) · [API](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.ru.md) · [Примеры](https://github.com/semyonsurkov/loadshape/tree/main/examples) · [English](https://github.com/semyonsurkov/loadshape/blob/main/README.md)

[![Список карточек переключается со скелетонов на готовый контент](https://raw.githubusercontent.com/semyonsurkov/loadshape/main/docs/assets/skeleton.gif)](https://semyonsurkov.github.io/loadshape/)

Сверстайте компонент один раз. Пока `loading` равен `true`, CSS закрашивает текст, изображения
и элементы управления прямо в нём. При изменении ширины плашки повторяют переносы строк.
Дочерние компоненты остаются смонтированными. JavaScript не измеряет отдельные поля.

## Быстрый старт

```sh
npm install loadshape
```

```jsx
import * as Skeleton from 'loadshape/skeleton';
import 'loadshape/skeleton.css';

const placeholder = { name: 'Алексей Волков', bio: 'Проектирую интерфейсы в Казани.' };

export function Profile({ user, loading }) {
  if (!loading && !user) return <p>Профиль недоступен.</p>;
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

Подберите текст заглушки по длине обычного ответа. От него зависит высота скелетона,
поэтому более длинный ответ может занять больше строк. Во время загрузки скелетон получает
`inert`. Оставляйте доступные кнопки и сообщения для скринридера снаружи.

## Как выбрать компонент

| Компонент         | Когда использовать                                                              |
| ----------------- | ------------------------------------------------------------------------------- |
| `Skeleton.Block`  | Подходит обычный `div`, а мерцание за экраном можно оставить.                   |
| `Skeleton.Root`   | Нужна пауза за экраном или другой корневой элемент, например `render={<ul />}`. |
| `Skeleton.Static` | Заголовок или подпись должны оставаться видимыми.                               |
| `Skeleton.Repeat` | Нужно показать несколько строк по одному шаблону.                               |

`Block` и `Root` учитывают настройку reduced motion. Цвет, задержку и мерцание можно менять через [CSS-переменные](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.ru.md#css-переменные).

## Другие индикаторы

Для спиннера и полосы перехода замените оба импорта из примера на общие:

```jsx
import { Skeleton, Spinner, RouteProgress } from 'loadshape';
import 'loadshape/styles.css';
```

[Spinner](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.ru.md#spinner) · [RouteProgress](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.ru.md#routeprogress) · [TanStack Router](https://github.com/semyonsurkov/loadshape/blob/main/docs/api.ru.md#tanstack-router)

---

[Пример Next.js](https://github.com/semyonsurkov/loadshape/blob/main/examples/nextjs/README.ru.md) · [Пример TanStack Query](https://github.com/semyonsurkov/loadshape/blob/main/examples/tanstack-query/README.ru.md) · [Скилл для агента](https://github.com/semyonsurkov/loadshape/blob/main/skills/loadshape/SKILL.ru.md) · [Замеры](https://github.com/semyonsurkov/loadshape/blob/main/docs/research/loading-demand.ru.md) · [История версий](https://github.com/semyonsurkov/loadshape/blob/main/packages/loadshape/CHANGELOG.md)
