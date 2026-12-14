import { Chip } from "./Chip";

// One look for every status chip.
export default function StatusBadge({ text }: { text: string }) {
  return <Chip>{text}</Chip>;
}
