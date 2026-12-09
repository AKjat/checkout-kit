import type { ReactNode } from 'react';
import styles from './Step.module.scss';

/** Every step's heading shares an id so the app can move focus to it on navigation. */
export const STEP_HEADING_ID = 'step-heading';

export function StepHeader({ title, lede }: { title: string; lede?: ReactNode }) {
  return (
    <div className={styles.header}>
      <h2 id={STEP_HEADING_ID} className={styles.heading} tabIndex={-1}>
        {title}
      </h2>
      {lede && <p className={styles.lede}>{lede}</p>}
    </div>
  );
}
