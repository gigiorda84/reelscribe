"use client";

import { ReelItem } from "@/types";

interface ProcessingStatusProps {
  reels: ReelItem[];
  isProcessing: boolean;
  onStartProcessing: () => void;
  onStopProcessing?: () => void;
}

export default function ProcessingStatus({
  reels,
  isProcessing,
  onStartProcessing,
  onStopProcessing,
}: ProcessingStatusProps) {
  const pending = reels.filter((r) => r.status === "pending").length;
  const processing = reels.filter((r) => r.status === "processing").length;
  const completed = reels.filter((r) => r.status === "completed").length;
  const errors = reels.filter((r) => r.status === "error").length;
  const total = reels.length;

  const progress = total > 0 ? ((completed + errors) / total) * 100 : 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium">Processing Status</h3>
        {isProcessing ? (
          <button
            onClick={onStopProcessing}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Stop
          </button>
        ) : (
          <button
            onClick={onStartProcessing}
            disabled={pending === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Start Processing
          </button>
        )}
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-1">
          <span>Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Pending" value={pending} color="gray" />
        <StatCard label="Processing" value={processing} color="yellow" />
        <StatCard label="Completed" value={completed} color="green" />
        <StatCard label="Errors" value={errors} color="red" />
      </div>

      {isProcessing && processing > 0 && (
        <div className="mt-4 flex items-center text-sm text-gray-600">
          <span className="animate-spin mr-2 h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></span>
          Processing reels...
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "gray" | "yellow" | "green" | "red";
}) {
  const colors = {
    gray: "bg-gray-50 text-gray-700",
    yellow: "bg-yellow-50 text-yellow-700",
    green: "bg-green-50 text-green-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className={`rounded-lg p-3 ${colors[color]}`}>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm">{label}</div>
    </div>
  );
}
