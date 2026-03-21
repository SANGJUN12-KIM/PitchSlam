import React from 'react';
import styles from '../styles/MicPermissionBanner.module.css';
import { KO } from '../utils/constants';
import type { MicState } from '../utils/types';

interface Props {
  micState: MicState;
  onRetry: () => void;
}

export const MicPermissionBanner: React.FC<Props> = ({ micState, onRetry }) => {
  if (micState === 'idle' || micState === 'granted') return null;

  return (
    <div className={`${styles.banner} ${micState === 'requesting' ? styles.info : styles.error}`}>
      {micState === 'requesting' && (
        <>
          <span className={styles.spinner} />
          <span>{KO.MIC_REQUESTING}</span>
        </>
      )}
      {micState === 'denied' && (
        <div className={styles.content}>
          <div className={styles.icon}>⚠️</div>
          <div>
            <div className={styles.message}>{KO.MIC_DENIED}</div>
            <div className={styles.sub}>{KO.MIC_DENIED_SUB}</div>
          </div>
        </div>
      )}
      {micState === 'error' && (
        <div className={styles.content}>
          <div className={styles.icon}>❌</div>
          <div>
            <div className={styles.message}>{KO.MIC_ERROR}</div>
            <button className={styles.retryBtn} onClick={onRetry}>{KO.MIC_RETRY}</button>
          </div>
        </div>
      )}
    </div>
  );
};
