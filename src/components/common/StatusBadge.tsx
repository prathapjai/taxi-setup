// One look for every status chip.
export default function StatusBadge({ text }: { text: string }) {
  return <span className="chip chip-soft">{text}</span>;
}
