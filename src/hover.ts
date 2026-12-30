/** An element, or a selector for the closest parent, such as `.row`. */
export type Trigger = Element | string | null;

/** Tells when the pointer or the keyboard is on `el`, or on the bigger thing it belongs to. */
export function watchHover(el: Element, trigger: Trigger | undefined, change: (on: boolean) => void): { look(): void; stop(): void } {
  const area = (typeof trigger === 'string' ? el.closest(trigger) : trigger) ?? el;
  let over = false, focus = false, was = false;
  const tell = () => { const on = over || focus; if (on !== was) { was = on; change(on); } };
  const enter = () => { over = true; tell(); }, leave = () => { over = false; tell(); };
  // A click also gives focus. Only the keyboard should keep it moving.
  const focusin = (e: Event) => { focus = (e.target as Element).matches(':focus-visible'); tell(); }, focusout = () => { focus = false; tell(); };
  const on: [string, (e: Event) => void][] = [['pointerenter', enter], ['pointerleave', leave], ['pointercancel', leave], ['focusin', focusin], ['focusout', focusout]];
  for (const [name, f] of on) area.addEventListener(name, f, { passive: true });
  return {
    /** Something can appear under a pointer that does not move. No event tells that. */
    look() { if (area.matches(':hover')) enter(); },
    stop() { for (const [name, f] of on) area.removeEventListener(name, f); },
  };
}
