import React from 'react';
import styles from '../styles/RecordButton.module.css';
import { KO } from '../utils/constants';

interface Props {
  isRecording: boolean;
  isRequesting: boolean;
  onClick: () => void;
}

export const RecordButton: React.FC<Props> = ({ isRecording, isRequesting, onClick }) => {
  return (
    <div className={styles.wrapper}>
      <button
        className={`${styles.button} ${isRecording ? styles.recording : ''}`}
        onClick={onClick}
        disabled={isRequesting}
        aria-label={isRecording ? KO.STOP : KO.START}
      >
        {isRecording && <span className={styles.pulseRing} />}
        {isRecording && <span className={styles.pulseRing2} />}
        <span className={styles.inner}>
          {isRequesting ? (
            <span className={styles.spinner} />
          ) : isRecording ? (
            <span className={styles.stopIcon} />
          ) : (
            <span className={styles.micIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            </span>
          )}
        </span>
      </button>
      <span className={`${styles.label} ${isRecording ? styles.labelRecording : ''}`}>
        {isRequesting ? KO.MIC_REQUESTING : isRecording ? KO.STOP : KO.START}
      </span>
    </div>
  );
};
