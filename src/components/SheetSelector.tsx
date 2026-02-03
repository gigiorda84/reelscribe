"use client";

import { useState, useEffect } from "react";
import { SheetInfo } from "@/types";

interface SheetSelectorProps {
  onSelect: (sheetUrl: string) => void;
  selectedUrl?: string;
}

export default function SheetSelector({ onSelect, selectedUrl }: SheetSelectorProps) {
  const [sheets, setSheets] = useState<SheetInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customUrl, setCustomUrl] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);

  useEffect(() => {
    fetchSheets();
  }, []);

  async function fetchSheets() {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/sheets/list");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load sheets");
      }

      setSheets(data.sheets);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sheets");
    } finally {
      setLoading(false);
    }
  }

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (customUrl.trim()) {
      onSelect(customUrl.trim());
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium">Select a Google Sheet</h3>
        <button
          onClick={() => setShowCustomInput(!showCustomInput)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          {showCustomInput ? "Choose from list" : "Enter URL manually"}
        </button>
      </div>

      {showCustomInput ? (
        <form onSubmit={handleCustomSubmit} className="space-y-3">
          <input
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="Paste Google Sheet URL or ID..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!customUrl.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Use This Sheet
          </button>
        </form>
      ) : (
        <>
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
              <button
                onClick={fetchSheets}
                className="ml-2 underline hover:no-underline"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && sheets.length === 0 && (
            <p className="text-gray-500 py-4">
              No Google Sheets found. Create one or enter a URL manually.
            </p>
          )}

          {!loading && sheets.length > 0 && (
            <div className="grid gap-2 max-h-64 overflow-y-auto">
              {sheets.map((sheet) => (
                <button
                  key={sheet.id}
                  onClick={() => onSelect(sheet.url)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedUrl === sheet.url
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <div className="font-medium truncate">{sheet.name}</div>
                  <div className="text-sm text-gray-500 truncate">{sheet.id}</div>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
