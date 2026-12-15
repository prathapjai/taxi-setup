type PageHeadingProps = { title: string; description?: string };

/** Title block at the top of every /customer/* page. */
export default function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </header>
  );
}
