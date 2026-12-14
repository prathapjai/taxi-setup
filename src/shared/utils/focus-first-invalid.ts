// After a failed submit: move the keyboard (and, for long forms, the page) to the first field with an error.
// Takes the submit event, so no ref is needed: react-hook-form passes it to the onInvalid handler.

type SubmitEventLike = { target?: unknown } | undefined;

export function focusFirstInvalid(
  event: SubmitEventLike,
  { selector = '[aria-invalid="true"]', scroll = false }: { selector?: string; scroll?: boolean } = {},
) {
  const form = event?.target instanceof HTMLElement ? event.target : null;
  requestAnimationFrame(() => {
    const field = form?.querySelector<HTMLElement>(selector);
    if (scroll) field?.scrollIntoView({ block: "center", behavior: "smooth" });
    field?.focus({ preventScroll: scroll });
  });
}
