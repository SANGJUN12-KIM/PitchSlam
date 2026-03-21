import React from 'react';
import styles from '../styles/SessionHistory.module.css';
import { KO } from '../utils/constants';
import { getNote } from '../utils/noteHelper';
import type { SessionData } from '../utils/types';

interface Props {
  sessions: SessionData[];
  highestPitch: number;
  onDelete: (id: number) => void;
  onClearAll: () => void;
}

export const SessionHistory: React.FC<Props> = ({ sessions, highestPitch, onDelete, onClearAll }) => {
  const reversedSessions = [...sessions].reverse();

  const handleDelete = (id: number) => {
    if (window.confirm(KO.DELETE_CONFIRM)) {
      onDelete(id);
    }
  };

  const handleClearAll = () => {
    if (window.confirm(KO.CLEAR_ALL_CONFIRM)) {
      onClearAll();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{KO.HISTORY}</h3>
        {sessions.length > 0 && (
          <button className={styles.clearBtn} onClick={handleClearAll}>
            {KO.CLEAR_ALL}
          </button>
        )}
      </div>

      {sessions.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>🎤</div>
          <div className={styles.emptyText}>{KO.NO_HISTORY}</div>
          <div className={styles.emptySub}>{KO.NO_HISTORY_SUB}</div>
        </div>
      ) : (
        <div className={styles.list}>
          {reversedSessions.map((session, index) => {
            const isBest = session.maxPitch === highestPitch && highestPitch > 0;
            return (
              <div
                key={session.id}
                className={`${styles.card} ${isBest ? styles.bestCard : ''}`}
              >
                {isBest && <span className={styles.bestBadge}>👑 {KO.PERSONAL_BEST}</span>}
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(session.id)}
                  aria-label={KO.DELETE}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>

                <div className={styles.sessionNumber}>
                  #{sessions.length - index}
                </div>

                <div className={styles.mainInfo}>
                  <span className={styles.maxPitch}>
                    {KO.MAX} {session.maxPitch.toFixed(0)} {KO.HZ}
                  </span>
                  <span className={styles.maxNote}>({getNote(session.maxPitch)})</span>
                </div>

                <div className={styles.details}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>{KO.AVERAGE}</span>
                    <span>{session.avgPitch.toFixed(0)} {KO.HZ} ({session.note})</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>{KO.DURATION}</span>
                    <span>{session.duration}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>시간</span>
                    <span className={styles.timeRange}>
                      {new Date(session.startTime).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                      {' → '}
                      {new Date(session.endTime).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
