import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { listSheets } from "@/lib/sheets";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sheets = await listSheets(session.accessToken);
    return NextResponse.json({ sheets });
  } catch (error) {
    console.error("Error listing sheets:", error);
    return NextResponse.json(
      { error: "Failed to list sheets" },
      { status: 500 }
    );
  }
}
