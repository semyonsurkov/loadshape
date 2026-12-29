const ANIMATION_STATE = '--_skeleton_play';

type ObservedDocument = [observer: IntersectionObserver, targets: Map<Element, number>];

const documents = new WeakMap<Document, ObservedDocument>();

export function observeVisibility(node: HTMLElement): (() => void) | undefined {
  const document = node.ownerDocument;
  const Observer = document.defaultView?.IntersectionObserver;
  if (!Observer) return;

  let group = documents.get(document);
  if (!group) {
    const targets = new Map<Element, number>();
    const observer = new Observer((entries) => {
      for (const { target, boundingClientRect, isIntersecting } of entries) {
        if (!targets.has(target)) continue;
        // У display: contents нет бокса для наблюдения, хотя его дети могут быть видимы.
        (target as HTMLElement).style.setProperty(
          ANIMATION_STATE,
          isIntersecting || (!boundingClientRect.width && !boundingClientRect.height)
            ? ''
            : 'paused',
        );
      }
    });
    group = [observer, targets];
    documents.set(document, group);
  }

  const [observer, targets] = group;
  const subscribers = targets.get(node) ?? 0;
  targets.set(node, subscribers + 1);
  if (!subscribers) observer.observe(node);

  let subscribed = true;
  return () => {
    if (!subscribed) return;
    subscribed = false;
    const remaining = (targets.get(node) ?? 1) - 1;
    if (remaining > 0) {
      targets.set(node, remaining);
      return;
    }
    targets.delete(node);
    node.style.setProperty(ANIMATION_STATE, '');
    if (targets.size) {
      observer.unobserve(node);
    } else {
      observer.disconnect();
      observer.takeRecords();
    }
  };
}
