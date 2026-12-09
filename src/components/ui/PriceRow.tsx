import type { ReactNode } from 'react';
import { formatINR } from '@/domain/money';
import type { Paise } from '@/domain/types';
import styles from './PriceRow.module.scss';

export type PriceRowVariant = 'default' | 'discount' | 'total' | 'muted';

export interface PriceRowProps {
  label: ReactNode;
  amount: Paise;
  variant?: PriceRowVariant;
  /** Small text under the label, e.g. "Add ₹120 for free delivery". */
  note?: ReactNode;
  /** Renders "Free" instead of ₹0. */
  showFreeWhenZero?: boolean;
}

export function PriceRow({
  label,
  amount,
  variant = 'default',
  note,
  showFreeWhenZero,
}: PriceRowProps) {
  const value =
    showFreeWhenZero && amount === 0
      ? 'Free'
      : variant === 'discount'
        ? `−${formatINR(amount)}`
        : formatINR(amount);
  return (
    <div className={`${styles.row} ${styles[variant]}`}>
      <dt className={styles.label}>
        {label}
        {note && <span className={styles.note}>{note}</span>}
      </dt>
      <dd className={styles.amount}>{value}</dd>
    </div>
  );
}
