import React from 'react';
import styles from '../styles/PitchDisplay.module.css';
import { getNote } from '../utils/noteHelper';
import { KO } from '../utils/constants';

interface Props {
  currentPitch: number;
  isRecording: boolean;
  highestPitch: number;
}

export const PitchDisplay: React.FC<Props> = ({ currentPitch, isRecording, highestPitch }) => {
  const isActive = currentPitch > 0 && !Number.isNaN(currentPitch);
  const note = isActive ? getNote(currentPitch) : '';
  const noteParts = note ? note.match(/^([A-G]#?)(\d+)$/) : null;
  const noteName = noteParts ? noteParts[1] : '';
  const octave = noteParts ? noteParts[2] : '';

  // Gauge: 0~1500Hz range, mapped to 0~180 degrees for semicircle
  const maxHz = 1500;
  const clampedPitch = Math.min(currentPitch, maxHz);
  const gaugePercent = isActive ? (clampedPitch / maxHz) * 100 : 0;
  const gaugeDeg = isActive ? (clampedPitch / maxHz) * 180 : 0;

  // Color based on pitch height
  const getGaugeColor = (pct: number) => {
    if (pct < 33) return 'var(--color-primary)';
    if (pct < 66) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  return (
    <div className={styles.container}>
      {/* Semicircle Gauge */}
      <div className={styles.gaugeWrapper}>
        <svg viewBox="0 0 200 110" className={styles.gaugeSvg}>
          {/* Background arc */}
          <path
            d="M 15 100 A 85 85 0 0 1 185 100"
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          {/* Active arc */}
          {isActive && (
            <path
              d="M 15 100 A 85 85 0 0 1 185 100"
              fill="none"
              stroke={getGaugeColor(gaugePercent)}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(gaugeDeg / 180) * 267} 267`}
              className={styles.gaugeArc}
              style={{
                filter: `drop-shadow(0 0 6px ${getGaugeColor(gaugePercent)})`,
              }}
            />
          )}
          {/* Tick marks */}
          {[0, 45, 90, 135, 180].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 100 - 75 * Math.cos(rad);
            const y1 = 100 - 75 * Math.sin(rad);
            const x2 = 100 - 68 * Math.cos(rad);
            const y2 = 100 - 68 * Math.sin(rad);
            return (
              <line
                key={deg}
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="1.5"
              />
            );
          })}
          {/* Hz labels */}
          <text x="15" y="108" fill="var(--color-text-muted)" fontSize="8" textAnchor="middle">0</text>
          <text x="100" y="12" fill="var(--color-text-muted)" fontSize="8" textAnchor="middle">750</text>
          <text x="185" y="108" fill="var(--color-text-muted)" fontSize="8" textAnchor="middle">1500</text>
        </svg>

        {/* Center note display */}
        <div className={styles.noteArea}>
          {isActive ? (
            <>
              <div className={styles.note}>
                {noteName}<span className={styles.octave}>{octave}</span>
              </div>
              <div className={styles.hz}>{currentPitch.toFixed(0)} {KO.HZ}</div>
            </>
          ) : (
            <div className={styles.placeholder}>
              {isRecording ? KO.EMPTY_PITCH : ''}
            </div>
          )}
        </div>
      </div>

      {/* Spectrum bar */}
      <div className={styles.spectrumWrapper}>
        <div className={styles.spectrum} />
        {isActive && (
          <div
            className={styles.spectrumIndicator}
            style={{ left: `${gaugePercent}%` }}
          />
        )}
      </div>

      {/* Personal best display */}
      {highestPitch > 0 && (
        <div className={styles.personalBest}>
          {KO.PERSONAL_BEST}: {highestPitch.toFixed(0)} {KO.HZ} ({getNote(highestPitch)})
        </div>
      )}
    </div>
  );
};
