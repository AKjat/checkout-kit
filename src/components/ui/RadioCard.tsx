import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './RadioCard.module.scss';

export interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: ReactNode;
}

/** A native radio input dressed as a selectable card, so arrow-key navigation still works. */
export function RadioCard({ label, description, disabled, className, ...rest }: RadioCardProps) {
  return (
    <label
      className={[styles.card, disabled && styles.disabled, className].filter(Boolean).join(' ')}
    >
      <input type="radio" className={styles.input} disabled={disabled} {...rest} />
      <span className={styles.body}>
        <span className={styles.label}>{label}</span>
        {description && <span className={styles.description}>{description}</span>}
      </span>
    </label>
  );
}
