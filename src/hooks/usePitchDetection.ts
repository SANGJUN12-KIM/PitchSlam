import { useState, useRef, useCallback } from 'react';
import { PitchDetector } from 'pitchy';
import type { MicState, RecordingState, SessionData } from '../utils/types';
import { getNote } from '../utils/noteHelper';

interface UsePitchDetectionReturn {
  micState: MicState;
  recordingState: RecordingState;
  currentPitch: number;
  startRecording: () => Promise<void>;
  stopRecording: () => SessionData | null;
}

export function usePitchDetection(): UsePitchDetectionReturn {
  const [micState, setMicState] = useState<MicState>('idle');
  const [recordingState, setRecordingState] = useState<RecordingState>('idle');
  const [currentPitch, setCurrentPitch] = useState<number>(0);

  const audioContext = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const detector = useRef<PitchDetector<Float32Array> | null>(null);
  const mediaStream = useRef<MediaStream | null>(null);
  const pitchValues = useRef<number[]>([]);
  const isRecordingRef = useRef(false);
  const sessionStartTime = useRef<number>(0);

  const analyzePitch = useCallback(() => {
    if (!isRecordingRef.current || !analyser.current || !detector.current || !audioContext.current) return;

    const buffer = new Float32Array(analyser.current.fftSize);
    analyser.current.getFloatTimeDomainData(buffer);
    const [pitch, clarity] = detector.current.findPitch(buffer, audioContext.current.sampleRate);

    // clarity >= 0.9 for reliable readings, max 2000 Hz for human voice range
    if (pitch && !Number.isNaN(pitch) && pitch > 50 && pitch <= 2000 && clarity >= 0.9) {
      pitchValues.current.push(pitch);
      setCurrentPitch(pitch);
    } else {
      setCurrentPitch(0);
    }

    requestAnimationFrame(analyzePitch);
  }, []);

  const startRecording = useCallback(async () => {
    try {
      setRecordingState('requesting-mic');
      setMicState('requesting');

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStream.current = stream;
      setMicState('granted');

      audioContext.current = new AudioContext();
      const source = audioContext.current.createMediaStreamSource(stream);
      analyser.current = audioContext.current.createAnalyser();
      source.connect(analyser.current);

      detector.current = PitchDetector.forFloat32Array(analyser.current.fftSize);
      isRecordingRef.current = true;
      sessionStartTime.current = Date.now();
      pitchValues.current = [];
      setRecordingState('recording');
      analyzePitch();
    } catch (err: unknown) {
      const error = err as DOMException;
      if (error.name === 'NotAllowedError') {
        setMicState('denied');
      } else {
        setMicState('error');
      }
      setRecordingState('idle');
    }
  }, [analyzePitch]);

  const formatDuration = (start: number, end: number): string => {
    const duration = end - start;
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  };

  const stopRecording = useCallback((): SessionData | null => {
    if (!isRecordingRef.current) return null;

    setRecordingState('processing');
    isRecordingRef.current = false;

    const endTime = Date.now();
    const values = pitchValues.current;
    let session: SessionData | null = null;

    if (values.length > 0) {
      const maxPitch = Math.max(...values);
      const avgPitch = values.reduce((a, b) => a + b) / values.length;

      session = {
        id: endTime,
        startTime: sessionStartTime.current,
        endTime,
        duration: formatDuration(sessionStartTime.current, endTime),
        avgPitch,
        maxPitch,
        note: getNote(avgPitch),
      };
    }

    // Cleanup audio resources
    if (mediaStream.current) {
      mediaStream.current.getTracks().forEach((track) => track.stop());
      mediaStream.current = null;
    }
    if (audioContext.current) {
      audioContext.current.close();
      audioContext.current = null;
    }

    setCurrentPitch(0);
    pitchValues.current = [];
    setRecordingState('done');

    // Reset to idle after brief delay
    setTimeout(() => setRecordingState('idle'), 300);

    return session;
  }, []);

  return {
    micState,
    recordingState,
    currentPitch,
    startRecording,
    stopRecording,
  };
}
