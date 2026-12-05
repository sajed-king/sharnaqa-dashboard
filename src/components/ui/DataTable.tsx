import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  id: string;
  header: string;
  cell: (row: T) => ReactNode;
};

type DataTableProps<T> = {
  caption: string;
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  getRowId: (row: T) => string | number;
  selectedRowId?: string | number;
  emptyMessage?: string;
};

export function DataTable<T>({
  caption,
  data,
  columns,
  getRowId,
  selectedRowId,
  emptyMessage = "لا توجد بيانات لعرضها.",
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-start text-body">
        <caption className="sr-only">
          {caption}
        </caption>

        <thead className="bg-table-header">
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className="whitespace-nowrap px-5 py-4 text-start font-semibold text-heading"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={getRowId(row)}
                className={[
                  "border-t border-outline transition-colors",
                  selectedRowId === getRowId(row)
                    ? "bg-success-bg"
                    : "hover:bg-mint/40",
                ].join(" ")}
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className="px-5 py-4 text-heading"
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}