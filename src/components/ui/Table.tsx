import React from 'react';

export type Column<T> = {
  key: keyof T;
  header: string;
  render?: (value: T[keyof T], row: T) => React.ReactNode;
};

interface TableProps<T extends { id: number | string }> {
  columns: Column<T>[];
  data: T[];
  bordered?: boolean;
  className?: string;
}

function Table<T extends { id: number | string }>({
  columns,
  data,
  bordered = false,
  className = '',
}: TableProps<T>) {
  const renderValue = (value: T[keyof T]) => {
    if (value === null || value === undefined) return '';
    if (typeof value === 'boolean') return value ? 'Oui' : 'Non';
    if (typeof value === 'number' || typeof value === 'string') return value;
    return JSON.stringify(value);
  };

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table
        className={`min-w-full divide-y divide-gray-200 ${
          bordered ? 'border border-gray-200' : ''
        }`}
      >
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col, idx) => (
              <th
                key={idx}
                scope="col"
                className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                  bordered ? 'border border-gray-200' : ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {data.map((row) => (
            <tr key={row.id}>
              {columns.map((col, idx) => {
                const value = row[col.key];
                return (
                  <td
                    key={idx}
                    className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${
                      bordered ? 'border border-gray-200' : ''
                    }`}
                  >
                    {col.render ? col.render(value, row) : renderValue(value)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Table;