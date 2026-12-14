// Shown while a request is running (guideline: every data screen needs a loading state).
export default function LoadingState({ height = "h-40" }: { height?: string }) {
  return <div className={`panel animate-pulse ${height}`} aria-busy="true" aria-label="Loading" />;
}
