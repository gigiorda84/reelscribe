import { exec } from "child_process";
import { promisify } from "util";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export { isValidInstagramUrl, extractReelId } from "./instagram-utils";

const execAsync = promisify(exec);

export async function downloadReelAudio(url: string): Promise<string> {
  const { extractReelId } = await import("./instagram-utils");
  const tempDir = os.tmpdir();
  const reelId = extractReelId(url) || Date.now().toString();
  const outputPath = path.join(tempDir, `reel_${reelId}`);

  try {
    await execAsync(
      `yt-dlp -x --audio-format mp3 --audio-quality 0 -o "${outputPath}.%(ext)s" "${url}"`,
      { timeout: 120000 }
    );

    const mp3Path = `${outputPath}.mp3`;
    if (fs.existsSync(mp3Path)) {
      return mp3Path;
    }

    const files = fs.readdirSync(tempDir);
    const audioFile = files.find(
      (f) => f.startsWith(`reel_${reelId}`) && (f.endsWith(".mp3") || f.endsWith(".m4a") || f.endsWith(".webm"))
    );

    if (audioFile) {
      return path.join(tempDir, audioFile);
    }

    throw new Error("Audio file not found after download");
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to download reel audio: ${error.message}`);
    }
    throw error;
  }
}

export async function cleanupAudioFile(filePath: string): Promise<void> {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch {
    console.error(`Failed to cleanup file: ${filePath}`);
  }
}

export async function checkYtDlpInstalled(): Promise<boolean> {
  try {
    await execAsync("yt-dlp --version");
    return true;
  } catch {
    return false;
  }
}
