"use client";

import * as React from "react";
import { EmptyState, ErrorState, Input, Select, Skeleton } from "@/components/ui";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  searchValue?: (row: T) => string;
  sortValue?: (row: T) => string | number | null;
  className?: string;
}

export interface DataTableFilter<T> {
  key: string;
  label: string;
  options: Array<{ value: string; label: string }>;
  value: (row: T) => string;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  filters?: DataTableFilter<T>[];
  pageSize?: number;
  searchLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  loading?: boolean;
  error?: string | null;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  filters = [],
  pageSize = 20,
  searchLabel = "Search rows",
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filters.",
  loading = false,
  error = null,
}: DataTableProps<T>) {
  const [query, setQuery] = React.useState("");
  const [filterValues, setFilterValues] = React.useState<Record<string, string>>({});
  const [sortKey, setSortKey] = React.useState<string | null>(null);
  const [sortDirection, setSortDirection] = React.useState<"asc" | "desc">("asc");
  const [page, setPage] = React.useState(1);

  const filteredRows = React.useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const matches = rows.filter((row) => {
      const matchesSearch =
        needle.length === 0 ||
        columns.some((column) =>
          column.searchValue?.(row).toLocaleLowerCase().includes(needle),
        );
      const matchesFilters = filters.every((filter) => {
        const selected = filterValues[filter.key];
        return !selected || filter.value(row) === selected;
      });
      return matchesSearch && matchesFilters;
    });

    const activeColumn = columns.find((column) => column.key === sortKey);
    if (!activeColumn?.sortValue) return matches;

    return [...matches].sort((a, b) => {
      const left = activeColumn.sortValue?.(a) ?? "";
      const right = activeColumn.sortValue?.(b) ?? "";
      const comparison =
        typeof left === "number" && typeof right === "number"
          ? left - right
          : String(left).localeCompare(String(right), undefined, {
              sensitivity: "base",
              numeric: true,
            });
      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [columns, filterValues, filters, query, rows, sortDirection, sortKey]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleRows = filteredRows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  function updateFilter(key: string, value: string) {
    setFilterValues((current) => ({ ...current, [key]: value }));
    setPage(1);
  }

  function toggleSort(key: string) {
    setSortDirection((direction) =>
      sortKey === key && direction === "asc" ? "desc" : "asc",
    );
    setSortKey(key);
    setPage(1);
  }

  return (
    <div className="space-y-4">
      {error ? (
        <ErrorState description={error} />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(14rem,1fr)_repeat(2,minmax(10rem,0.5fr))]">
            <Input
              label={searchLabel}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
            />
            {filters.map((filter) => (
              <Select
                key={filter.key}
                label={filter.label}
                value={filterValues[filter.key] ?? ""}
                onChange={(event) => updateFilter(filter.key, event.target.value)}
                options={filter.options}
              />
            ))}
          </div>
          <p className="text-sm text-muted" aria-live="polite">
            {loading ? "Loading records…" : `${filteredRows.length} records`}
          </p>
          {loading ? (
            <div className="space-y-3" role="status" aria-label="Loading records">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : visibleRows.length === 0 ? (
            <EmptyState title={emptyTitle} description={emptyDescription} />
          ) : (
            <>
              <div className="overflow-x-auto rounded-lg border border-border">
                <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
                  <thead className="bg-surface-2 text-xs uppercase tracking-wider text-silver">
                    <tr>
                      {columns.map((column) => (
                        <th
                          key={column.key}
                          scope="col"
                          className={`px-4 py-3 font-mono ${column.className ?? ""}`}
                        >
                          {column.sortValue ? (
                            <button
                              type="button"
                              onClick={() => toggleSort(column.key)}
                              aria-label={`Sort by ${column.header}${sortKey === column.key ? `, currently ${sortDirection}ending` : ""}`}
                              className="min-h-8 rounded-sm text-left hover:text-white focus-visible:outline-2 focus-visible:outline-accent"
                            >
                              {column.header}
                              {sortKey === column.key &&
                                (sortDirection === "asc" ? " ↑" : " ↓")}
                            </button>
                          ) : (
                            column.header
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {visibleRows.map((row) => (
                      <tr
                        key={getRowKey(row)}
                        className="bg-surface-1/80 hover:bg-surface-2/80"
                      >
                        {columns.map((column) => (
                          <td
                            key={column.key}
                            className={`px-4 py-3 align-middle ${column.className ?? ""}`}
                          >
                            {column.render(row)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  Page {currentPage} of {pageCount}
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={currentPage === 1}
                    className="min-h-10 rounded-md border border-border px-3 text-sm text-silver hover:border-silver disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPage((value) => Math.min(pageCount, value + 1))
                    }
                    disabled={currentPage === pageCount}
                    className="min-h-10 rounded-md border border-border px-3 text-sm text-silver hover:border-silver disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
