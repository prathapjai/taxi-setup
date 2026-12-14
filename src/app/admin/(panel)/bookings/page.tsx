"use client";
import Link from "next/link";
import { useState } from "react";
import { DataTable } from "@/features/admin/components/DataTable";
import { useAdminQuery } from "@/features/admin";
import { BOOKING_STATUSES } from "@/config/statuses";
import { humanize } from "@/shared/utils/format-text";
import { Button } from "@/components/common/Button";
import { FormError } from "@/components/common/FormError";

export default function Page() {
  const [status, setStatus] = useState("");
  const [mobile, setMobile] = useState("");
  const [reference, setReference] = useState("");
  const [applied, setApplied] = useState({ mobile: "", reference: "" });

  const { rows, loading, error } = useAdminQuery("admin/bookings", { status, mobile: applied.mobile, reference: applied.reference });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Bookings</h1>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="field-label" htmlFor="b-status">Status</label>
          <select id="b-status" className="field-control" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="b-ref">Reference</label>
          <input id="b-ref" className="field-control" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="GCX..." />
        </div>
        <div>
          <label className="field-label" htmlFor="b-mob">Mobile</label>
          <input id="b-mob" className="field-control" value={mobile} onChange={(e) => setMobile(e.target.value)} placeholder="+91..." />
        </div>
        <Button variant="outline" size="none" onClick={() => setApplied({ mobile: mobile.trim(), reference: reference.trim() })}>Search</Button>
      </div>
      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : (
          <DataTable
            rows={rows}
            preferred={["reference", "status", "serviceType", "pickupAt", "totalAmount", "mobile"]}
            empty="No bookings match."
            actions={(row) =>
              typeof row.reference === "string" ? (
                <Link className="link-body text-sm" href={`/admin/bookings/${encodeURIComponent(row.reference)}`}>Open</Link>
              ) : null
            }
          />
        )}
      </div>
    </div>
  );
}
