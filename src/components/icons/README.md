# components/icons

One way to draw an icon anywhere in the app. Glyphs come from `lucide-react`, or from `custom-icons.tsx` for
the ones lucide does not have; this folder only decides how they are sized and how screen readers treat them.

```tsx
import { Phone } from "lucide-react";
import { Icon, IconTile, GooglePlayIcon } from "@/components/icons";

<Icon icon={Phone} />                                  // 16px, hidden from screen readers
<Icon icon={Phone} size="xl" className="text-brand" />  // 20px
<Icon icon={Phone} size={26} />                         // any pixel size when no token fits
<Icon icon={Phone} label="Call us" />                   // a meaningful icon with no text beside it: role="img" + aria-label
<IconTile icon={Phone} />                               // icon in the soft brand square (.icon-tile)
<IconTile icon={Phone} tone="brand" size="lg" />
<Icon icon={GooglePlayIcon} size="xl" />                // custom icons work the same way
```

## Icon

| Prop | Default | Notes |
| --- | --- | --- |
| `icon` | | a lucide icon or one made with `createIcon` |
| `size` | `"md"` | `xs` 12, `sm` 14, `md` 16, `lg` 18, `xl` 20, `2xl` 24, `3xl` 32, `4xl` 48, or a number |
| `label` | | gives the icon `role="img"` and this `aria-label`; without it the icon is `aria-hidden` |
| anything else | | passed to the svg: `className`, `strokeWidth`, `fill`... |

Most icons sit next to text that already says what they mean, so leave `label` off. Do not write
`aria-hidden` by hand: `Icon` adds it.

## IconTile

The icon in a rounded square, used by feature cards, steps and stats.

| Prop | Default | Notes |
| --- | --- | --- |
| `tone` | `"soft"` | `soft` light brand, `brand` solid brand, `none` to colour it yourself with `className` |
| `size` | `"md"` | `sm` 40px box / 20px icon, `md` 44px / 20px, `lg` 56px / 26px |
| `iconSize` | from `size` | override the icon size |
| `className`, `iconClassName`, `label` | | `className` is merged with `cn`, so `rounded-xl` replaces the default corner |

## Adding a custom icon

Draw it on a 24 x 24 grid and add it to `custom-icons.tsx`:

```tsx
export const TollIcon = createIcon("TollIcon", <>
  <path d="M4 20V8l8-4 8 4v12" />
  <path d="M9 20v-6h6v6" />
</>);
```

`createIcon(name, children, { viewBox, filled })` returns a component with the same props as a lucide icon (`size`,
`color`, `strokeWidth`, `absoluteStrokeWidth`, `className`), so it works with `Icon`, `IconTile`, form inputs' `icon`
prop and anywhere a `LucideIcon` is expected. Use `filled: true` for brand marks drawn with fills instead of strokes.
Export it from `index.ts`.

Available: `GooglePlayIcon`, `AppStoreIcon`, `SteeringWheelIcon`.

`components/ui` (shadcn primitives) still renders lucide directly; leave it as generated.
