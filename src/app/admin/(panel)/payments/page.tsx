"use client";
import { useState } from "react";
import { DataTable } from "@/features/admin/components/DataTable";
import { useAdminQuery } from "@/features/admin";
import { PAYMENT_STATUSES } from "@/config/statuses";
import { humanize } from "@/shared/utils/format-text";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export default function Page() {
  const [status, setStatus] = useState("");
  const [reference, setReference] = useState("");
  const [applied, setApplied] = useState("");
  const { rows, loading, error } = useAdminQuery("admin/payments", { status, reference: applied });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Payments</h1>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="field-label" htmlFor="p-status">Status</label>
          <select id="p-status" className="field-control" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="p-ref">Booking reference</label>
          <input id="p-ref" className="field-control" value={reference} onChange={(e) => setReference(e.target.value)} />
        </div>
        <Button variant="outline" size="none" onClick={() => setApplied(reference.trim())}>Search</Button>
      </div>
      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : (
          <DataTable rows={rows} preferred={["reference", "bookingReference", "status", "amount", "method", "createdAt"]} />
        )}
      </div>
    </div>
  );
}
