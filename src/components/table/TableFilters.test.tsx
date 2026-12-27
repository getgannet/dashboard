import {
  TableFilterChips,
  TableFilterDef,
} from "@components/table/TableFilters";
import {
  ColumnDef,
  ColumnFiltersState,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React, { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

type Row = { id: string; source_id: string };

const columns: ColumnDef<Row>[] = [
  { id: "source_id", accessorKey: "source_id" },
];

const filterFns = {
  fuzzy: () => true,
  dateRange: () => true,
  exactMatch: () => true,
  arrIncludesSomeExact: () => true,
};
const sortingFns = { checkbox: () => 0, datetime: () => 0 };

function Harness({ onClear }: { onClear?: () => void }) {
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([
    { id: "source_id", value: "peer-1" },
  ]);
  const [pagination, setPagination] = useState({ pageIndex: 2, pageSize: 10 });

  const table = useReactTable({
    data: [{ id: "1", source_id: "peer-1" }],
    columns,
    filterFns,
    sortingFns,
    state: { columnFilters, pagination },
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
  });

  const filters: TableFilterDef[] = [
    {
      id: "source_id",
      label: "Source",
      renderPicker: () => null,
      formatChip: (v) => (typeof v === "string" ? v : null),
      onClear,
    },
  ];

  return (
    <div>
      <TableFilterChips table={table} filters={filters} />
      <output data-testid="page-index">{pagination.pageIndex}</output>
      <output data-testid="filters">{JSON.stringify(columnFilters)}</output>
    </div>
  );
}

afterEach(cleanup);

describe("TableFilterChips", () => {
  it("calls onClear, clears the column filter, and resets page index when clicking remove", () => {
    const onClear = vi.fn();
    render(<Harness onClear={onClear} />);

    expect(screen.getByText("peer-1")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Remove Source filter"));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("filters").textContent).toBe("[]");
    expect(screen.getByTestId("page-index").textContent).toBe("0");
    expect(screen.queryByText("peer-1")).toBeNull();
  });

  it("clears the column filter when onClear is not provided", () => {
    render(<Harness />);

    fireEvent.click(screen.getByLabelText("Remove Source filter"));

    expect(screen.getByTestId("filters").textContent).toBe("[]");
    expect(screen.queryByText("peer-1")).toBeNull();
  });
});
