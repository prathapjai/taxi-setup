"use client";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { KeyValues } from "@/components/common/KeyValues";
import { useFarePreview } from "@/features/admin";
import { previewFields } from "@/features/admin/schemas/specs";

export default function Page() {
  const { result, calculate, showResult } = useFarePreview();
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Fare preview</h1>
      <p className="text-sm text-muted-foreground">Works out a fare from your pricing rules without creating a booking.</p>
      <div className="panel p-4">
        <EntityForm
          spec={previewFields}
          submitLabel="Calculate"
          onSubmit={calculate}
          onDone={showResult}
        />
      </div>
      {result !== null && (
        <div className="panel p-4">
          <h2 className="mb-3 font-semibold">Result</h2>
          <KeyValues data={result} />
        </div>
      )}
    </div>
  );
}
