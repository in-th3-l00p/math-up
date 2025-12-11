"use client";

import { useEffect, useRef, useState } from "react";

type UseMicTranscriptionOptions = {
  enabled?: boolean;
};

export function useMicTranscription(options: UseMicTranscriptionOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = async () => {
    if (!options.enabled) return;

    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        chunksRef.current = [];
        const arrayBuffer = await blob.arrayBuffer();

        try {
          const res = await fetch("/api/transcribe", {
            method: "POST",
            headers: {
              "Content-Type": "application/octet-stream",
            },
            body: arrayBuffer,
          });

          if (res.ok) {
            const data = (await res.json()) as { text?: string };
            if (data.text) {
              setTranscript((prev) => (prev ? `${prev} ${data.text}` : data.text));
            }
          } else {
            console.error("Transcription request failed", await res.text());
          }
        } catch (error) {
          console.error("Transcription network error", error);
        }

        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setTranscript("");
      setIsRecording(true);
    } catch (error) {
      console.error("Microphone access error", error);
      setIsRecording(false);
    }
  };

  return {
    isRecording,
    transcript,
    toggleRecording,
  };
}


