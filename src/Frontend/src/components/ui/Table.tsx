import { useState } from 'react'
import type { TableProps } from '../../interfaces/Table'

export function Table<T extends object>({ columns, rows, pageSize = 5 }: TableProps<T>) {
  const [page, setPage] = useState(0)
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const visibleRows = rows.slice(page * pageSize, (page + 1) * pageSize)
  const firstItem = rows.length === 0 ? 0 : page * pageSize + 1
  const lastItem = Math.min((page + 1) * pageSize, rows.length)

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr>{columns.map((column) => <th key={String(column.key)}>{column.header}</th>)}</tr></thead>
          <tbody>
            {visibleRows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column) => {
                  const value = row[column.key]
                  return <td key={String(column.key)}>{column.render ? column.render(value, row) : String(value ?? '')}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pagination">
        <span>Mostrando {firstItem}–{lastItem} de {rows.length}</span>
        <div className="pagination-actions">
          <button type="button" className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage((current) => Math.max(0, current - 1))}>Anterior</button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={page >= pageCount - 1} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))}>Siguiente</button>
        </div>
      </div>
    </>
  )
}
