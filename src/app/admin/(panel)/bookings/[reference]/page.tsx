"use client";
import Link from "next/link";
import { use } from "react";
import { EntityForm } from "@/features/admin/components/EntityForm";
import { KeyValues } from "@/components/common/KeyValues";
import { statusFields } from "@/features/admin/schemas/specs";
import { useAdminAction, useAdminQuery } from "@/features/admin";
import { FormError } from "@/components/common/FormError";

export default function Page({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = use(params);
  const path = `admin/bookings/${encodeURIComponent(reference)}`;
  const { data, loading, error, reload } = useAdminQuery(path);
  const change = useAdminAction();

  return (
    <div className="space-y-4">
      <Link href="/admin/bookings" className="link-muted text-sm">&larr; All bookings</Link>
      <h1 className="text-xl font-semibold">Booking {reference}</h1>

      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : <KeyValues data={data} />}
      </div>

      <div className="panel p-4">
        <h2 className="mb-3 font-semibold">Change status</h2>
        <p className="mb-3 text-sm text-muted-foreground">The API decides which moves are allowed and will explain if one is refused.</p>
        <EntityForm
          spec={statusFields}
          submitLabel="Update status"
          onSubmit={(payload) => change.mutateAsync({ path: `${path}/status`, body: payload })}
          onDone={reload}
        />
      </div>
    </div>
  );
}
