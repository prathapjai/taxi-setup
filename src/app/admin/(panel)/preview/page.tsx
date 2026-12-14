"use client";
import { useState } from "react";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { KeyValues } from "@/components/common/KeyValues";
import { useAdminAction } from "@/features/admin";
import { previewFields } from "@/features/admin/schemas/specs";

export default function Page() {
  const run = useAdminAction();
  const [result, setResult] = useState<unknown>(null);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Fare preview</h1>
      <p className="text-sm text-muted-foreground">Works out a fare from your pricing rules without creating a booking.</p>
      <div className="panel p-4">
        <EntityForm
          spec={previewFields}
          submitLabel="Calculate"
          onSubmit={(payload) => run.mutateAsync({ path: "admin/pricing-rules/preview", body: payload })}
          onDone={(data) => setResult(data)}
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
