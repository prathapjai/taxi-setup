import type { ReactNode } from "react";
import { cell, pickColumns, type Row } from "@/features/admin/utils/rows";
import { labelFromKey } from "@/shared/utils/format-text";

type Props = {
  rows: Row[];
  preferred: string[];
  actions?: (row: Row) => ReactNode;
  empty?: string;
};

export function DataTable({ rows, preferred, actions, empty = "Nothing here yet." }: Props) {
  const columns = pickColumns(rows, preferred);
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            {columns.map((c) => (
              <th key={c} className="whitespace-nowrap px-3 py-2 font-semibold">
                {labelFromKey(c)}
              </th>
            ))}
            {actions && <th className="px-3 py-2" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={String(row.id ?? row.key ?? row.reference ?? i)} className="border-b last:border-0">
              {columns.map((c) => (
                <td key={c} className="whitespace-nowrap px-3 py-2">
                  {cell(row[c])}
                </td>
              ))}
              {actions && <td className="whitespace-nowrap px-3 py-2 text-right">{actions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
