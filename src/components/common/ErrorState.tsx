"use client";

// Shown when a request failed. The message is already safe (see shared/api/api-error.ts). Retry is optional.
export default function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="panel p-6 text-center">
      <p className="text-sm">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-pill mt-4">
          Try again
        </button>
      )}
    </div>
  );
}
