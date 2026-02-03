"use client";

import { ReelItem } from "@/types";
import { truncateText } from "@/lib/utils";

interface ReelListProps {
  reels: ReelItem[];
  onSelectReel?: (index: number) => void;
  selectedIndices?: number[];
}

export default function ReelList({ reels, onSelectReel, selectedIndices = [] }: ReelListProps) {
  if (reels.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No reels found. Make sure your sheet has valid Instagram reel URLs.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Reels to Process</h3>
        <span className="text-sm text-gray-500">
          {reels.filter((r) => r.status === "pending").length} pending
        </span>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {reels.map((reel, idx) => (
          <div
            key={idx}
            onClick={() => onSelectReel?.(idx)}
            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
              selectedIndices.includes(idx)
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">
                  Row {reel.rowIndex + 2}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {truncateText(reel.url, 50)}
                </div>
              </div>

              <div className="ml-3">
                <StatusBadge status={reel.status} />
              </div>
            </div>

            {reel.transcript && (
              <div className="mt-2 text-sm text-gray-600 line-clamp-2">
                {reel.transcript}
              </div>
            )}

            {reel.error && (
              <div className="mt-2 text-sm text-red-600">
                Error: {reel.error}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: ReelItem["status"] }) {
  const styles = {
    pending: "bg-gray-100 text-gray-700",
    processing: "bg-yellow-100 text-yellow-700",
    completed: "bg-green-100 text-green-700",
    error: "bg-red-100 text-red-700",
  };

  const labels = {
    pending: "Pending",
    processing: "Processing...",
    completed: "Done",
    error: "Error",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${styles[status]}`}
    >
      {status === "processing" && (
        <span className="animate-spin mr-1 h-3 w-3 border-2 border-current border-t-transparent rounded-full"></span>
      )}
      {labels[status]}
    </span>
  );
}
