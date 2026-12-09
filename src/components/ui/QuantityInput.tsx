import styles from './QuantityInput.module.scss';

export interface QuantityInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  /** Used to build accessible names, e.g. "Increase quantity of Stoneware Mug". */
  itemName: string;
  disabled?: boolean;
}

export function QuantityInput({
  value,
  onChange,
  min = 1,
  max,
  itemName,
  disabled,
}: QuantityInputProps) {
  const set = (next: number) => onChange(Math.min(Math.max(next, min), max));
  return (
    <div className={styles.wrap} role="group" aria-label={`Quantity of ${itemName}`}>
      <button
        type="button"
        className={styles.btn}
        onClick={() => set(value - 1)}
        disabled={disabled || value <= min}
        aria-label={`Decrease quantity of ${itemName}`}
      >
        −
      </button>
      <input
        className={styles.value}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        aria-label={`Quantity of ${itemName}`}
        onChange={(e) => {
          const parsed = Number.parseInt(e.target.value, 10);
          if (!Number.isNaN(parsed)) set(parsed);
        }}
      />
      <button
        type="button"
        className={styles.btn}
        onClick={() => set(value + 1)}
        disabled={disabled || value >= max}
        aria-label={`Increase quantity of ${itemName}`}
      >
        +
      </button>
    </div>
  );
}
