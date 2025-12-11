"use client";

import { useEffect, useRef, useState } from "react";

type UseMicTranscriptionOptions = {
  enabled?: boolean;
};

export function useMicTranscription(options: UseMicTranscriptionOptions = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const isRecordingRef = useRef(false);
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
      isRecordingRef.current = false;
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
      isRecordingRef.current = true;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = async (event) => {
        if (!isRecordingRef.current) return;
        if (event.data.size === 0) return;

        try {
          // Keep all chunks so far and always send the full recording.
          chunksRef.current.push(event.data);
          const fullBlob = new Blob(chunksRef.current, { type: "audio/webm" });
          const arrayBuffer = await fullBlob.arrayBuffer();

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
              // API returns a transcription for the full audio; just replace.
              setTranscript(data.text);
            }
          } else {
            console.error("Transcription request failed", await res.text());
          }
        } catch (error) {
          console.error("Transcription network error", error);
        }
      };

      mediaRecorder.onstop = () => {
        isRecordingRef.current = false;
        stream.getTracks().forEach((track) => track.stop());
      };

      // Request small chunks regularly so we can transcribe incrementally.
      mediaRecorder.start(1000);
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


