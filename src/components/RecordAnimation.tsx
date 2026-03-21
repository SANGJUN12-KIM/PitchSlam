import React from 'react';
import styles from '../styles/RecordAnimation.module.css';
import { KO } from '../utils/constants';
import { getNote } from '../utils/noteHelper';

interface Props {
  show: boolean;
  pitch: number;
}

export const RecordAnimation: React.FC<Props> = ({ show, pitch }) => {
  if (!show) return null;

  const note = getNote(pitch);

  return (
    <div className={styles.overlay}>
      <div className={styles.content}>
        <div className={styles.trophy}>🏆</div>
        <div className={styles.newRecord}>{KO.NEW_RECORD}</div>
        <div className={styles.pitchValue}>{pitch.toFixed(0)} {KO.HZ}</div>
        {note && <div className={styles.noteValue}>{note}</div>}
        <div className={styles.sparkles}>
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className={styles.sparkle} style={{
              '--delay': `${i * 0.08}s`,
              '--angle': `${i * 22.5}deg`,
            } as React.CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
};
