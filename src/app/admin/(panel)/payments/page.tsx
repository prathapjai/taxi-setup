"use client";
import { DataTable } from "@/features/admin/components/DataTable";
import { useAdminPayments } from "@/features/admin";
import { PAYMENT_STATUSES } from "@/config/statuses";
import { humanize } from "@/shared/utils/format-text";
import { Button } from "@/components/common/Button";
import { Select, TextInput } from "@/components/form";
import { FormError } from "@/components/common/FormError";

export default function Page() {
  const { rows, loading, error, control, search } = useAdminPayments();

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Payments</h1>
      <form onSubmit={search} noValidate className="flex flex-wrap items-start gap-3">
        <Select control={control} name="status" label="Status" placeholder="All" options={PAYMENT_STATUSES.map((s) => ({ value: s, label: humanize(s) }))} />
        <TextInput control={control} name="reference" label="Booking reference" />
        <Button type="submit" variant="outline" size="none" className="mt-6 h-12">Search</Button>
      </form>
      <div className="panel p-4">
        {loading ? <p className="text-sm text-muted-foreground">Loading...</p> : error ? <FormError>{error}</FormError> : (
          <DataTable rows={rows} preferred={["reference", "bookingReference", "status", "amount", "method", "createdAt"]} />
        )}
      </div>
    </div>
  );
}
