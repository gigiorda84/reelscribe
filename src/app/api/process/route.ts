import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSheetData, writeToSheet, extractSheetId } from "@/lib/sheets";
import { isValidInstagramUrl, downloadReelAudio, cleanupAudioFile } from "@/lib/instagram";
import { transcribeAudio } from "@/lib/whisper";
import { ColumnMapping, ReelItem } from "@/types";

interface ProcessRequest {
  sheetUrl: string;
  columnMapping: ColumnMapping;
  rowIndices?: number[];
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: ProcessRequest = await request.json();
    const { sheetUrl, columnMapping, rowIndices } = body;

    if (!sheetUrl || !columnMapping) {
      return NextResponse.json(
        { error: "Sheet URL and column mapping are required" },
        { status: 400 }
      );
    }

    const sheetId = extractSheetId(sheetUrl);
    const sheetData = await getSheetData(session.accessToken, sheetId);

    const reels: ReelItem[] = [];

    sheetData.rows.forEach((row, index) => {
      if (rowIndices && !rowIndices.includes(index)) {
        return;
      }

      const url = row[columnMapping.linkColumn] || "";
      const existingTranscript = row[columnMapping.transcriptColumn] || "";

      if (isValidInstagramUrl(url) && !existingTranscript.trim()) {
        reels.push({
          rowIndex: index,
          url: url.trim(),
          status: "pending",
        });
      }
    });

    if (reels.length === 0) {
      return NextResponse.json({
        message: "No pending reels to process",
        processed: 0,
        results: [],
      });
    }

    const results: ReelItem[] = [];

    for (const reel of reels) {
      reel.status = "processing";

      try {
        const audioPath = await downloadReelAudio(reel.url);

        try {
          const transcription = await transcribeAudio(audioPath);
          reel.transcript = transcription.text;
          reel.status = "completed";

          await writeToSheet(
            session.accessToken,
            sheetId,
            sheetData.sheetName,
            reel.rowIndex,
            columnMapping.transcriptColumn,
            transcription.text
          );
        } finally {
          await cleanupAudioFile(audioPath);
        }
      } catch (error) {
        reel.status = "error";
        reel.error = error instanceof Error ? error.message : "Unknown error";
      }

      results.push({ ...reel });
    }

    const successCount = results.filter((r) => r.status === "completed").length;
    const errorCount = results.filter((r) => r.status === "error").length;

    return NextResponse.json({
      message: `Processed ${successCount} reels successfully, ${errorCount} errors`,
      processed: successCount,
      errors: errorCount,
      results,
    });
  } catch (error) {
    console.error("Error processing reels:", error);
    const message = error instanceof Error ? error.message : "Processing failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
