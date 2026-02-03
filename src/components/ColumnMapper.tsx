"use client";

import { useState, useEffect, useCallback } from "react";
import { SheetData, ColumnMapping } from "@/types";

interface ColumnMapperProps {
  sheetUrl: string;
  onMappingComplete: (mapping: ColumnMapping, sheetData: SheetData) => void;
}

export default function ColumnMapper({ sheetUrl, onMappingComplete }: ColumnMapperProps) {
  const [sheetData, setSheetData] = useState<SheetData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [linkColumn, setLinkColumn] = useState<number>(-1);
  const [transcriptColumn, setTranscriptColumn] = useState<number>(-1);

  const fetchSheetData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/sheets/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to read sheet");
      }

      setSheetData(data.data);

      const headers = data.data.headers.map((h: string) => h.toLowerCase());
      const linkIdx = headers.findIndex(
        (h: string) => h.includes("link") || h.includes("url") || h.includes("reel")
      );
      const transcriptIdx = headers.findIndex(
        (h: string) => h.includes("transcript") || h.includes("text") || h.includes("output")
      );

      if (linkIdx !== -1) setLinkColumn(linkIdx);
      if (transcriptIdx !== -1) setTranscriptColumn(transcriptIdx);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sheet data");
    } finally {
      setLoading(false);
    }
  }, [sheetUrl]);

  useEffect(() => {
    fetchSheetData();
  }, [fetchSheetData]);

  function handleConfirm() {
    if (sheetData && linkColumn >= 0 && transcriptColumn >= 0) {
      onMappingComplete({ linkColumn, transcriptColumn }, sheetData);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading sheet data...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
        {error}
        <button
          onClick={fetchSheetData}
          className="ml-2 underline hover:no-underline"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!sheetData) return null;

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">Map Your Columns</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Column with Reel Links
          </label>
          <select
            value={linkColumn}
            onChange={(e) => setLinkColumn(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value={-1}>Select column...</option>
            {sheetData.headers.map((header, idx) => (
              <option key={idx} value={idx}>
                {header || `Column ${String.fromCharCode(65 + idx)}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Column for Transcripts
          </label>
          <select
            value={transcriptColumn}
            onChange={(e) => setTranscriptColumn(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value={-1}>Select column...</option>
            {sheetData.headers.map((header, idx) => (
              <option key={idx} value={idx}>
                {header || `Column ${String.fromCharCode(65 + idx)}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {sheetData.rows.length > 0 && (
        <div className="mt-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Preview (first 5 rows)</h4>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden">
              <thead className="bg-gray-50">
                <tr>
                  {sheetData.headers.map((header, idx) => (
                    <th
                      key={idx}
                      className={`px-3 py-2 text-left font-medium ${
                        idx === linkColumn
                          ? "bg-blue-100 text-blue-800"
                          : idx === transcriptColumn
                          ? "bg-green-100 text-green-800"
                          : "text-gray-700"
                      }`}
                    >
                      {header || `Col ${String.fromCharCode(65 + idx)}`}
                      {idx === linkColumn && " (Links)"}
                      {idx === transcriptColumn && " (Output)"}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sheetData.rows.slice(0, 5).map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-t border-gray-200">
                    {sheetData.headers.map((_, colIdx) => (
                      <td
                        key={colIdx}
                        className={`px-3 py-2 max-w-xs truncate ${
                          colIdx === linkColumn
                            ? "bg-blue-50"
                            : colIdx === transcriptColumn
                            ? "bg-green-50"
                            : ""
                        }`}
                      >
                        {row[colIdx] || ""}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <button
        onClick={handleConfirm}
        disabled={linkColumn < 0 || transcriptColumn < 0}
        className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Confirm Mapping
      </button>
    </div>
  );
}
