# components/common

Shared UI building blocks. Use these instead of writing the CSS classes from `app/globals.css` by hand in each page.
None of them are client components, so they work in server and client components alike.

Import from the barrel or from the file:

```tsx
import { Button, ButtonLink, Chip, FormError, LoadingState } from "@/components/common";
```

| Component | Replaces | Example |
| --- | --- | --- |
| `Button` | `<button className="btn btn-solid btn-pill">` | `<Button variant="outline" loading={m.isPending} loadingText="Saving...">Save</Button>` |
| `ButtonLink` | `<Link className="btn btn-... btn-pill">` | `<ButtonLink href="/book" variant="accent" size="cta">Book now</ButtonLink>` |
| `buttonClass()` | button classes on any other element | `<TripLink className={buttonClass({ variant: "accent" })}>` |
| `Chip` | `<span className="chip chip-soft">` | `<Chip tone="highlight">Most Popular</Chip>` |
| `StatusBadge` | a status chip | `<StatusBadge text="Confirmed" />` |
| `Panel` | `<div className="panel">` | `<Panel as="section" className="p-5">...</Panel>` |
| Form inputs | label + box + error | see `components/form` (TextInput, PasswordInput, TextArea, DatePicker, Select, Checkbox) |
| `FormError` | `<p className="field-error" role="alert">` | `<FormError>{errors.email}</FormError>` (renders nothing when empty) |
| `LoadingState` | `<div className="panel h-64 animate-pulse">` | `<LoadingState height="h-64" />` |
| `ErrorState` | error panel with retry | `<ErrorState message={errorMessage(q.error)} onRetry={() => q.refetch()} />` |
| `EmptyState` | empty list panel | `<EmptyState title="No trips" action={{ href: "/#booking", label: "Book a cab" }} />` |
| `PageHeader`, `PageIntro`, `SectionHeading`, `Breadcrumb`, `KeyValues`, `Detail`, `Logo` | page furniture | see each file |

Button props: `variant` = `solid` (default) · `outline` · `danger` · `accent` · `highlight` · `light`;
`size` = `pill` (default) · `cta` · `none`. `Button` defaults to `type="button"`, so pass `type="submit"` inside forms.

Adding a component: keep it free of `"use client"` unless it needs state, accept `className` and merge it with `cn()`, and export it from `index.ts`.
