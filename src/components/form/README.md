# components/form

Inputs for react-hook-form. Every form in the app uses these instead of writing `<label>`, `<input>` and
the error message by hand. Each input takes `control` (from `useForm`) and a field `name`, then shows:

- the label (or `hideLabel` for a screen-reader-only label) and `required` star,
- the box in the shared `.field-*` style, with an optional `icon`,
- the field's error from the zod schema (or `error` to show a server message instead), with `aria-invalid`
  and `aria-describedby` set, so `focusFirstInvalid` and screen readers find it,
- an optional `hint`.

```tsx
const form = useForm<SignUp>({ resolver: zodResolver(signUpSchema), defaultValues });
const { control } = form;

<form onSubmit={form.handleSubmit(save, focusFirstInvalid)} noValidate>
  <TextInput control={control} name="email" label="Email" type="email" autoComplete="email" />
  <PasswordInput control={control} name="password" label="Password" autoComplete="new-password" />
  <TextArea control={control} name="notes" label="Notes" maxLength={300} showCount />
  <DatePicker control={control} name="pickupAt" label="Pickup" mode="datetime" disablePast />
  <Select control={control} name="city" label="City" placeholder="Choose..." options={["Chennai", "Pune"]} />
  <Checkbox control={control} name="agree" label="I agree to the terms" />
</form>
```

| Component | Value | Extra props |
| --- | --- | --- |
| `TextInput` | string | `type` (text, email, tel, number, url, search), `sanitize` (e.g. `digitsOnly`), `inputClassName`, `list` for a datalist |
| `PasswordInput` | string | show / hide button built in |
| `TextArea` | string | `rows`, `maxLength`, `showCount` |
| `DatePicker` | string | `mode` date ("2026-10-20") / time ("18:35") / datetime ("2026-10-20T18:35"), `min`, `disablePast` |
| `Select` | string | `options` (strings or `{ value, label, disabled }`), `placeholder`, `placeholderDisabled` |
| `Checkbox` | boolean | |
| `CheckboxGroup` | string[] | `options` |
| `FormField` | (no form state) | the wrapper alone, for a read-only or custom control |

All of them also accept `onValueChange` (runs after each change, e.g. to clear a server error) and
`className` (for the wrapper, e.g. `sm:col-span-2`). Other props go to the native element.
