import type { ReactNode } from 'react'

export interface DataTableColumn<TData> {
  cell: (row: TData) => ReactNode
  header: string
  key: string
}

interface DataTableProps<TData> {
  columns: DataTableColumn<TData>[]
  emptyMessage?: string
  rowKey: (row: TData) => string
  rows: TData[]
}

export function DataTable<TData>({
  columns,
  emptyMessage = 'No data available.',
  rowKey,
  rows,
}: DataTableProps<TData>) {
  if (rows.length === 0) {
    return <p className="helper-text">{emptyMessage}</p>
  }

  return (
    <div className="table-shell">
      <table className="table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col">
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key}>{column.cell(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
