import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isValidInstagramUrl, downloadReelAudio, cleanupAudioFile } from "@/lib/instagram";
import { transcribeAudio } from "@/lib/whisper";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    if (!isValidInstagramUrl(url)) {
      return NextResponse.json(
        { error: "Invalid Instagram URL" },
        { status: 400 }
      );
    }

    const audioPath = await downloadReelAudio(url);

    try {
      const result = await transcribeAudio(audioPath);
      return NextResponse.json({ transcription: result });
    } finally {
      await cleanupAudioFile(audioPath);
    }
  } catch (error) {
    console.error("Error transcribing:", error);
    const message = error instanceof Error ? error.message : "Transcription failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
