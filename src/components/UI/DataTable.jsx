import { useMemo, useState } from 'react';
import Loader from './Loader';
import Pagination from './Pagination';

const ALIGN_CLASS = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
};

const DataTable = ({
  columns = [],
  data = [],
  rowKey = 'id',
  title,
  subtitle,
  icon: Icon,
  headerRight,
  toolbar,
  emptyMessage = 'No records found.',
  loading = false,
  loadingText = 'Loading...',
  minTableWidth = 'min-w-[640px]',
  onRowClick,
  pagination,
  paginated = false,
  initialPageSize = 10,
  itemLabel = 'records',
  className = '',
}) => {
  const [internalPage, setInternalPage] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);

  const isControlledPagination = Boolean(pagination);
  const activePage = isControlledPagination ? pagination.currentPage : internalPage;
  const activePageSize = isControlledPagination ? pagination.pageSize : internalPageSize;

  const displayedRows = useMemo(() => {
    if (isControlledPagination || !paginated) {
      return data;
    }
    const maxPage = Math.max(1, Math.ceil(data.length / activePageSize));
    const safePage = Math.min(activePage, maxPage);
    const start = (safePage - 1) * activePageSize;
    return data.slice(start, start + activePageSize);
  }, [data, isControlledPagination, paginated, activePage, activePageSize]);

  const showPagination = isControlledPagination || paginated;
  const hasCardHeader = Boolean(title || subtitle || Icon || headerRight);

  const getRowKey = (row, index) => {
    if (typeof rowKey === 'function') return rowKey(row, index);
    return row?.[rowKey] ?? index;
  };

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden ${className}`}
    >
      {hasCardHeader && (
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {Icon && <Icon className="w-4 h-4 text-[#00397F] shrink-0" aria-hidden="true" />}
            <div className="min-w-0">
              {title && (
                <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">{title}</h2>
              )}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}

      {toolbar && (
        <div className="px-4 sm:px-5 py-3 border-b border-slate-100 bg-white">{toolbar}</div>
      )}

      <div className="relative">
        <div className="overflow-x-auto">
          <table className={`w-full border-collapse text-left ${minTableWidth}`}>
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11.5px] font-semibold text-slate-500">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-3 px-4 whitespace-nowrap ${ALIGN_CLASS[col.align || 'left']} ${col.headerClassName || ''}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs sm:text-[13px] text-slate-700">
              {loading && displayedRows.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(columns.length, 1)} className="py-12 px-4 text-center">
                    <Loader size="md" text={loadingText} />
                  </td>
                </tr>
              ) : displayedRows.length === 0 ? (
                <tr>
                  <td colSpan={Math.max(columns.length, 1)} className="py-10 px-4 text-center text-slate-400">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                displayedRows.map((row, rowIndex) => (
                  <tr
                    key={getRowKey(row, rowIndex)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`hover:bg-slate-50/75 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={`py-3 px-4 ${ALIGN_CLASS[col.align || 'left']} ${col.className || ''}`}
                      >
                        {col.render ? col.render(row, rowIndex) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {loading && displayedRows.length > 0 && (
          <Loader variant="overlay" size="md" text={loadingText} />
        )}
      </div>

      {showPagination && (
        <Pagination
          currentPage={activePage}
          pageSize={activePageSize}
          totalItems={isControlledPagination ? pagination.totalItems : data.length}
          itemLabel={isControlledPagination ? pagination.itemLabel || itemLabel : itemLabel}
          pageSizeOptions={isControlledPagination ? pagination.pageSizeOptions : undefined}
          onPageChange={(nextPage) => {
            if (isControlledPagination) {
              pagination.onPageChange?.(nextPage);
            } else {
              setInternalPage(nextPage);
            }
          }}
          onPageSizeChange={(nextSize) => {
            if (isControlledPagination) {
              pagination.onPageSizeChange?.(nextSize);
            } else {
              setInternalPageSize(nextSize);
              setInternalPage(1);
            }
          }}
        />
      )}
    </div>
  );
}

export default DataTable;