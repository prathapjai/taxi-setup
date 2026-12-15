import { ButtonLink } from "./Button";
import { Panel } from "./Panel";

// Shown when a request worked but there is nothing to list.
export default function EmptyState({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <Panel className="p-8 text-center">
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mt-1 text-sm text-muted-foreground">{text}</p>}
      {action && (
        <ButtonLink href={action.href} className="mt-4">
          {action.label}
        </ButtonLink>
      )}
    </Panel>
  );
}
