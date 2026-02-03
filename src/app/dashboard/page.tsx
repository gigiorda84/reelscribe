"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import SheetSelector from "@/components/SheetSelector";
import ColumnMapper from "@/components/ColumnMapper";
import ReelList from "@/components/ReelList";
import ProcessingStatus from "@/components/ProcessingStatus";
import { ColumnMapping, ReelItem, SheetData } from "@/types";
import { isValidInstagramUrl } from "@/lib/instagram-utils";

type Step = "select-sheet" | "map-columns" | "process";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [step, setStep] = useState<Step>("select-sheet");
  const [sheetUrl, setSheetUrl] = useState<string>("");
  const [columnMapping, setColumnMapping] = useState<ColumnMapping | null>(null);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  function handleSheetSelect(url: string) {
    setSheetUrl(url);
    setStep("map-columns");
    setError(null);
  }

  function handleMappingComplete(mapping: ColumnMapping, data: SheetData) {
    setColumnMapping(mapping);

    const extractedReels: ReelItem[] = [];
    data.rows.forEach((row, index) => {
      const url = row[mapping.linkColumn] || "";
      const transcript = row[mapping.transcriptColumn] || "";

      if (isValidInstagramUrl(url)) {
        extractedReels.push({
          rowIndex: index,
          url: url.trim(),
          transcript: transcript.trim() || undefined,
          status: transcript.trim() ? "completed" : "pending",
        });
      }
    });

    setReels(extractedReels);
    setStep("process");
    setError(null);
  }

  async function handleStartProcessing() {
    if (!sheetUrl || !columnMapping) return;

    setIsProcessing(true);
    setError(null);

    const pendingReels = reels
      .filter((r) => r.status === "pending")
      .map((r) => r.rowIndex);

    try {
      const response = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sheetUrl,
          columnMapping,
          rowIndices: pendingReels,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Processing failed");
      }

      setReels((prev) =>
        prev.map((reel) => {
          const result = data.results?.find(
            (r: ReelItem) => r.rowIndex === reel.rowIndex
          );
          return result || reel;
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Processing failed");
    } finally {
      setIsProcessing(false);
    }
  }

  function handleReset() {
    setStep("select-sheet");
    setSheetUrl("");
    setColumnMapping(null);
    setReels([]);
    setError(null);
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">ReelScribe</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{session.user?.email}</span>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <StepIndicator
              number={1}
              label="Select Sheet"
              active={step === "select-sheet"}
              completed={step !== "select-sheet"}
            />
            <div className="flex-1 h-px bg-gray-300" />
            <StepIndicator
              number={2}
              label="Map Columns"
              active={step === "map-columns"}
              completed={step === "process"}
            />
            <div className="flex-1 h-px bg-gray-300" />
            <StepIndicator
              number={3}
              label="Process"
              active={step === "process"}
              completed={false}
            />
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {step === "select-sheet" && (
            <SheetSelector onSelect={handleSheetSelect} selectedUrl={sheetUrl} />
          )}

          {step === "map-columns" && sheetUrl && (
            <div className="space-y-4">
              <button
                onClick={() => setStep("select-sheet")}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                ← Back to sheet selection
              </button>
              <ColumnMapper
                sheetUrl={sheetUrl}
                onMappingComplete={handleMappingComplete}
              />
            </div>
          )}

          {step === "process" && columnMapping && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <button
                  onClick={handleReset}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  ← Start over
                </button>
                <a
                  href={sheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Open sheet ↗
                </a>
              </div>

              <ProcessingStatus
                reels={reels}
                isProcessing={isProcessing}
                onStartProcessing={handleStartProcessing}
              />

              <ReelList reels={reels} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StepIndicator({
  number,
  label,
  active,
  completed,
}: {
  number: number;
  label: string;
  active: boolean;
  completed: boolean;
}) {
  return (
    <div className="flex items-center space-x-2">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
          active
            ? "bg-blue-600 text-white"
            : completed
            ? "bg-green-500 text-white"
            : "bg-gray-200 text-gray-600"
        }`}
      >
        {completed ? "✓" : number}
      </div>
      <span
        className={`text-sm ${
          active ? "text-gray-900 font-medium" : "text-gray-500"
        }`}
      >
        {label}
      </span>
    </div>
  );
}
