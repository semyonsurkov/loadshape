import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { List } from './fixture.jsx';

export function mount(Skeleton, manual) {
  const root = createRoot(document.querySelector('main'));
  window.draw = (loading, count, table) => {
    const list = (
      <List count={count} table={table} Skeleton={Skeleton} loading={manual && loading} />
    );
    flushSync(() => root.render(manual ? list : <Skeleton loading={loading}>{list}</Skeleton>));
  };
}
