import styles from './Stepper.module.scss';

export interface StepperStep {
  id: string;
  label: string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** Index of the active step. */
  current: number;
  /** When provided, completed steps become buttons that jump back. */
  onStepClick?: (index: number) => void;
  label?: string;
}

export function Stepper({
  steps,
  current,
  onStepClick,
  label = 'Checkout progress',
}: StepperProps) {
  return (
    <nav aria-label={label} className={styles.stepper}>
      <ol className={styles.list}>
        {steps.map((step, index) => {
          const state = index < current ? 'complete' : index === current ? 'current' : 'upcoming';
          const content = (
            <>
              <span className={styles.marker} aria-hidden="true">
                {state === 'complete' ? '✓' : index + 1}
              </span>
              <span className={styles.text}>{step.label}</span>
              {state === 'complete' && <span className="visually-hidden"> (completed)</span>}
            </>
          );
          return (
            <li key={step.id} className={`${styles.item} ${styles[state]}`} data-state={state}>
              {state === 'complete' && onStepClick ? (
                <button type="button" className={styles.link} onClick={() => onStepClick(index)}>
                  {content}
                </button>
              ) : (
                <span
                  className={styles.link}
                  aria-current={state === 'current' ? 'step' : undefined}
                >
                  {content}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
