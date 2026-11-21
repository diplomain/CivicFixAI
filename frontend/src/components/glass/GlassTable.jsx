import React from "react";
import { Inbox } from "lucide-react";

export default function GlassTable({
  columns = [], // [{ header: 'Title', accessor: 'title', render: (val, row) => ... }]
  data = [],
  loading = false,
  emptyMessage = "No records found.",
  onRowClick,
  className = "",
}) {
  return (
    <div className={`w-full overflow-hidden rounded-2xl border border-white/10 bg-[#10172A]/70 backdrop-blur-2xl shadow-xl ${className}`}>
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-white/[0.04] text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`px-4 py-3.5 ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"} ${col.className || ""}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5 text-slate-200">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <span className="h-6 w-6 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                    <span className="text-xs">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-1.5 py-4">
                    <Inbox className="h-8 w-8 text-slate-500" />
                    <span className="text-xs text-slate-400">{emptyMessage}</span>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIdx) => (
                <tr
                  key={row.id || rowIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`transition-colors duration-150 ${
                    onRowClick ? "cursor-pointer hover:bg-white/[0.06]" : "hover:bg-white/[0.03]"
                  }`}
                >
                  {columns.map((col, colIdx) => {
                    const value = col.accessor ? row[col.accessor] : undefined;
                    return (
                      <td
                        key={colIdx}
                        className={`px-4 py-3.5 whitespace-nowrap ${col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left"} ${col.className || ""}`}
                      >
                        {col.render ? col.render(value, row, rowIdx) : value}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
