import * as XLSX from "xlsx";
import { format } from "date-fns";

export type ExportFormat = "csv" | "xlsx";

interface ExportOptions {
  filename: string;
  headers: string[];
  rows: (string | number | null | undefined)[][];
  format: ExportFormat;
}

export function exportData({ filename, headers, rows, format: exportFormat }: ExportOptions) {
  const dateStr = format(new Date(), "yyyy-MM-dd");
  const fullFilename = `${filename}-${dateStr}`;

  if (exportFormat === "xlsx") {
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
    
    const colWidths = headers.map((h, i) => {
      const maxLen = Math.max(
        h.length,
        ...rows.map(r => String(r[i] || "").length)
      );
      return { wch: Math.min(maxLen + 2, 50) };
    });
    worksheet["!cols"] = colWidths;
    
    XLSX.writeFile(workbook, `${fullFilename}.xlsx`);
  } else {
    const csvContent = [
      headers.join(","),
      ...rows.map(r => r.map(c => `"${String(c || "").replace(/"/g, '""')}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fullFilename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
