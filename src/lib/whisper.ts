import OpenAI from "openai";
import * as fs from "fs";
import { TranscriptionResult } from "@/types";

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({ apiKey });
}

export async function transcribeAudio(
  audioFilePath: string
): Promise<TranscriptionResult> {
  const openai = getOpenAIClient();
  const audioFile = fs.createReadStream(audioFilePath);

  const transcription = await openai.audio.transcriptions.create({
    file: audioFile,
    model: "whisper-1",
    response_format: "verbose_json",
  });

  return {
    text: transcription.text,
    duration: transcription.duration,
    language: transcription.language,
  };
}

export async function transcribeAudioBuffer(
  buffer: Buffer,
  filename: string
): Promise<TranscriptionResult> {
  const openai = getOpenAIClient();
  const uint8Array = new Uint8Array(buffer);
  const file = new File([uint8Array], filename, { type: "audio/mpeg" });

  const transcription = await openai.audio.transcriptions.create({
    file: file,
    model: "whisper-1",
    response_format: "verbose_json",
  });

  return {
    text: transcription.text,
    duration: transcription.duration,
    language: transcription.language,
  };
}
