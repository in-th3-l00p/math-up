import { NextRequest, NextResponse } from "next/server";
import { experimental_transcribe as transcribe } from "ai";
import { elevenlabs } from "@ai-sdk/elevenlabs";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const arrayBuffer = await req.arrayBuffer();
    const audio = new Uint8Array(arrayBuffer);

    const result = await transcribe({
      model: elevenlabs.transcription("scribe_v1"),
      audio,
      providerOptions: {
        elevenlabs: {
          languageCode: "en",
        },
      },
    });

    return NextResponse.json({ text: result.text });
  } catch (error) {
    console.error("Transcription error:", error);
    return NextResponse.json({ error: "Transcription failed" }, { status: 500 });
  }
}


