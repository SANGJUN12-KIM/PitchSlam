import React, { useState, useEffect, useCallback } from 'react';
import styles from '../styles/PitchRecorder.module.css';
import { KO } from '../utils/constants';
import { getNote } from '../utils/noteHelper';
import { usePitchDetection } from '../hooks/usePitchDetection';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { isOnboardingSeen, setOnboardingSeen } from '../utils/storage';
import type { SessionData, RankingEntry } from '../utils/types';

import { RecordButton } from './RecordButton';
import { PitchDisplay } from './PitchDisplay';
import { RankingChart } from './RankingChart';
import { SessionHistory } from './SessionHistory';
import { MicPermissionBanner } from './MicPermissionBanner';
import { OnboardingModal } from './OnboardingModal';
import { RecordAnimation } from './RecordAnimation';

export const PitchRecorder: React.FC = () => {
  const { micState, recordingState, currentPitch, startRecording, stopRecording } = usePitchDetection();

  const [sessions, setSessions] = useLocalStorage<SessionData[]>('pitchslam_sessions', []);
  const [rankings, setRankings] = useLocalStorage<RankingEntry[]>('pitchslam_rankings', []);
  const [highestPitch, setHighestPitch] = useLocalStorage<number>('pitchslam_highest', 0);

  const [showRecord, setShowRecord] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const isRecording = recordingState === 'recording';
  const isRequesting = recordingState === 'requesting-mic';

  useEffect(() => {
    if (!isOnboardingSeen()) {
      setShowOnboarding(true);
    }
  }, []);

  const handleCloseOnboarding = useCallback(() => {
    setShowOnboarding(false);
    setOnboardingSeen();
  }, []);

  const handleToggleRecording = useCallback(() => {
    if (isRecording) {
      const session = stopRecording();
      if (session) {
        // Check for new record
        if (session.maxPitch > highestPitch) {
          setHighestPitch(session.maxPitch);
          setShowRecord(true);
          setTimeout(() => setShowRecord(false), 4000);
        }

        // Update rankings
        const newEntry: RankingEntry = {
          pitch: session.maxPitch,
          note: getNote(session.maxPitch),
          timestamp: session.endTime,
        };
        setRankings((prev) => {
          const updated = [...prev, newEntry].sort((a, b) => b.pitch - a.pitch);
          return updated.slice(0, 10);
        });

        // Add session
        setSessions((prev) => [...prev, session]);
      }
    } else {
      startRecording();
    }
  }, [isRecording, stopRecording, startRecording, highestPitch, setHighestPitch, setRankings, setSessions]);

  const handleDeleteSession = useCallback((id: number) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, [setSessions]);

  const handleClearAllSessions = useCallback(() => {
    setSessions([]);
  }, [setSessions]);

  const handleResetRankings = useCallback(() => {
    if (window.confirm(KO.RESET_RANKINGS_CONFIRM)) {
      setRankings([]);
      setHighestPitch(0);
    }
  }, [setRankings, setHighestPitch]);

  return (
    <div className={`${styles.container} ${isRecording ? styles.recording : ''}`}>
      {showOnboarding && <OnboardingModal onClose={handleCloseOnboarding} />}
      <RecordAnimation show={showRecord} pitch={highestPitch} />

      {/* Header */}
      <header className={styles.header}>
        <h1 className={styles.appTitle}>{KO.APP_TITLE}</h1>
        <span className={styles.brand}>{KO.BRAND}</span>
      </header>

      {/* Mic Permission Banner */}
      <MicPermissionBanner micState={micState} onRetry={startRecording} />

      {/* Record Button */}
      <RecordButton
        isRecording={isRecording}
        isRequesting={isRequesting}
        onClick={handleToggleRecording}
      />

      {/* Pitch Display */}
      <PitchDisplay
        currentPitch={currentPitch}
        isRecording={isRecording}
        highestPitch={highestPitch}
      />

      {/* Ranking Chart */}
      <RankingChart
        rankings={rankings}
        highestPitch={highestPitch}
        onReset={handleResetRankings}
      />

      {/* Session History */}
      <SessionHistory
        sessions={sessions}
        highestPitch={highestPitch}
        onDelete={handleDeleteSession}
        onClearAll={handleClearAllSessions}
      />
    </div>
  );
};
