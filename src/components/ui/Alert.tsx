import type { ReactNode } from 'react';
import styles from './Alert.module.scss';

export type AlertTone = 'info' | 'success' | 'error' | 'warning';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
}

/** Errors use role="alert" (interrupts), everything else role="status" (polite). */
export function Alert({ tone = 'info', title, children }: AlertProps) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      {title && <p className={styles.title}>{title}</p>}
      <div>{children}</div>
    </div>
  );
}
