import React from 'react';
import styles from '../styles/RankingChart.module.css';
import { KO } from '../utils/constants';
import type { RankingEntry } from '../utils/types';

interface Props {
  rankings: RankingEntry[];
  highestPitch: number;
  onReset: () => void;
}

const getMedalColor = (index: number): string => {
  if (index === 0) return 'var(--color-gold)';
  if (index === 1) return 'var(--color-silver)';
  if (index === 2) return 'var(--color-bronze)';
  return 'var(--color-primary)';
};

const getMedalEmoji = (index: number): string => {
  if (index === 0) return '🥇';
  if (index === 1) return '🥈';
  if (index === 2) return '🥉';
  return '';
};

export const RankingChart: React.FC<Props> = ({ rankings, highestPitch, onReset }) => {
  if (rankings.length === 0) {
    return (
      <div className={styles.container}>
        <h3 className={styles.title}>{KO.RANKING}</h3>
        <div className={styles.empty}>{KO.NO_RANKING}</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>{KO.RANKING}</h3>
        <button className={styles.resetBtn} onClick={onReset} aria-label={KO.RESET_RANKINGS}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>
      </div>

      <div className={styles.highScore}>
        {KO.HIGHEST_RECORD}: <strong>{highestPitch.toFixed(0)} {KO.HZ}</strong>
      </div>

      <div className={styles.chart}>
        {rankings.map((entry, index) => {
          const heightPercent = highestPitch > 0 ? (entry.pitch / highestPitch) * 100 : 0;
          const color = getMedalColor(index);
          const medal = getMedalEmoji(index);

          return (
            <div key={`${index}-${entry.timestamp}`} className={styles.barWrapper}>
              <div className={styles.barLabel}>
                {medal || `${index + 1}`}
              </div>
              <div className={styles.barTrack}>
                <div
                  className={styles.bar}
                  style={{
                    height: `${Math.max(heightPercent, 4)}%`,
                    background: `linear-gradient(to top, ${color}, ${color}dd)`,
                    boxShadow: index < 3 ? `0 0 8px ${color}44` : 'none',
                  }}
                />
              </div>
              <div className={styles.barHz}>{entry.pitch.toFixed(0)}</div>
              <div className={styles.barRank}>{index + 1}{KO.RANK_SUFFIX}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
