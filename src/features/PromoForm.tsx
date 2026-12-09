import { useState, type FormEvent } from 'react';
import { validatePromo } from '@/api/mockApi';
import { Alert, Button, Input } from '@/components/ui';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './PromoForm.module.scss';

export function PromoForm() {
  const { state, dispatch, catalog, rules, totals } = useCheckout();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const result = await validatePromo(code, state.lines, catalog);
      if (result.ok) {
        dispatch({ type: 'applyPromo', code: result.code });
        setCode('');
      } else {
        setError(result.message);
      }
    } finally {
      setPending(false);
    }
  }

  const applied = state.promoCode ? totals.promo : null;

  return (
    <div className={styles.wrap}>
      {applied ? (
        <div className={styles.applied}>
          <div aria-live="polite">
            {applied.ok ? (
              <Alert tone="success">{applied.message}</Alert>
            ) : (
              <Alert tone="warning" title={`${applied.code} no longer applies`}>
                {applied.message}
              </Alert>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={() => dispatch({ type: 'removePromo' })}>
            Remove code {applied.code}
          </Button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={onSubmit} noValidate>
          <Input
            label="Promo code"
            name="promo"
            value={code}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError(null);
            }}
            error={error ?? undefined}
            className={styles.input}
          />
          <Button type="submit" variant="secondary" loading={pending} disabled={!code.trim()}>
            Apply
          </Button>
        </form>
      )}
      <details className={styles.codes}>
        <summary>Demo codes</summary>
        <ul>
          {rules.map((r) => (
            <li key={r.code}>
              <code>{r.code}</code> — {r.description}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
