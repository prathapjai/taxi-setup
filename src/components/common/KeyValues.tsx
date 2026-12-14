import { cell } from "@/shared/utils/format-value";
import { labelFromKey } from "@/shared/utils/format-text";

/** Shows one record as "Label: value" lines. Nested objects/lists are shown as text. */
export function KeyValues({ data }: { data: unknown }) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return <p className="text-sm text-muted-foreground">{cell(data)}</p>;
  }
  const entries = Object.entries(data as Record<string, unknown>);
  return (
    <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
      {entries.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-muted-foreground">{labelFromKey(k)}</dt>
          <dd className="break-words font-medium">
            {v && typeof v === "object" && !Array.isArray(v) ? (
              <pre className="whitespace-pre-wrap text-xs font-normal">{JSON.stringify(v, null, 2)}</pre>
            ) : (
              cell(v)
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
export default KeyValues;
