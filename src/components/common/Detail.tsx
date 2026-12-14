type DetailProps = { label: string; value: string; mono?: boolean };

/** One label + value pair inside a <dl>. */
export default function Detail({ label, value, mono }: DetailProps) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={`font-semibold ${mono ? "font-mono" : ""}`}>{value}</dd>
    </div>
  );
}
