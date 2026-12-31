export function DataTable({ caption, columns, rows, empty, rowKey }) {
  return (
    <div className="tm-table-wrap">
      <table className="tm-table">
        <caption className="tm-sr">{caption}</caption>
        <colgroup>
          {columns.map((column) => (
            <col key={column.key} className={column.className} style={{ width: column.width }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={column.className}
                title={column.title}
                style={{ textAlign: column.align }}
              >
                <span className="tm-clip">{column.header}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="tm-empty" colSpan={columns.length}>{empty}</td>
            </tr>
          ) : rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => (
                <td key={column.key} className={column.className} style={{ textAlign: column.align }}>
                  <div className="tm-clip" title={column.clipTitle?.(row)}>
                    {column.cell(row)}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
