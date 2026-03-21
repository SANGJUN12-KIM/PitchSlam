import React from 'react';
import styles from '../styles/OnboardingModal.module.css';
import { KO } from '../utils/constants';

interface Props {
  onClose: () => void;
}

const steps = [
  { icon: '🎤', text: KO.ONBOARDING_STEP1 },
  { icon: '🎵', text: KO.ONBOARDING_STEP2 },
  { icon: '🏆', text: KO.ONBOARDING_STEP3 },
];

export const OnboardingModal: React.FC<Props> = ({ onClose }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.glow} />
        <h1 className={styles.title}>{KO.ONBOARDING_TITLE}</h1>
        <p className={styles.subtitle}>{KO.ONBOARDING_SUBTITLE}</p>

        <div className={styles.steps}>
          {steps.map((step, index) => (
            <div key={index} className={styles.step}>
              <div className={styles.stepIcon}>{step.icon}</div>
              <div className={styles.stepNumber}>{index + 1}</div>
              <div className={styles.stepText}>{step.text}</div>
            </div>
          ))}
        </div>

        <button className={styles.cta} onClick={onClose}>
          {KO.ONBOARDING_CTA}
        </button>
      </div>
    </div>
  );
};
