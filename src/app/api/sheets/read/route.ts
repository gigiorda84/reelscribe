import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSheetData, extractSheetId } from "@/lib/sheets";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { sheetUrl, range } = body;

    if (!sheetUrl) {
      return NextResponse.json(
        { error: "Sheet URL is required" },
        { status: 400 }
      );
    }

    const sheetId = extractSheetId(sheetUrl);
    const data = await getSheetData(session.accessToken, sheetId, range);

    return NextResponse.json({ data, sheetId });
  } catch (error) {
    console.error("Error reading sheet:", error);
    return NextResponse.json(
      { error: "Failed to read sheet data" },
      { status: 500 }
    );
  }
}
