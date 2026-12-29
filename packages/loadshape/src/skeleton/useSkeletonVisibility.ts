import { useEffect, useMemo } from 'react';
import { observeVisibility } from './observeVisibility';

function createVisibility() {
  let node: HTMLElement | null = null;
  let enabled = false;
  let stop: (() => void) | undefined;

  function ref(element: HTMLElement | null) {
    stop?.();
    node = element;
    stop = enabled && element ? observeVisibility(element) : undefined;
  }

  function enable(active: boolean) {
    enabled = active;
    ref(node);
  }

  return [ref, enable] as const;
}

export function useSkeletonVisibility(loading: boolean): (element: HTMLElement | null) => void {
  // Стабильный внутренний ref сохраняет подключение refs приложения при смене loading.
  const [ref, enable] = useMemo(() => createVisibility(), []);

  useEffect(() => {
    if (!loading) return;
    enable(true);
    return () => enable(false);
  }, [loading, enable]);

  return ref;
}
