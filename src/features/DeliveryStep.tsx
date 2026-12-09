import { useRef, useState, type FormEvent } from 'react';
import { Alert, Button, Card, Input, RadioCard, Select } from '@/components/ui';
import { formatINR } from '@/domain/money';
import type { Address } from '@/domain/types';
import { INDIAN_STATES, isValid, validateAddress, type AddressErrors } from '@/domain/validation';
import { useCheckout } from '@/state/CheckoutContext';
import styles from './DeliveryStep.module.scss';
import stepStyles from './Step.module.scss';
import { StepHeader } from './StepHeader';

const FIELD_ORDER: (keyof Address)[] = [
  'fullName',
  'phone',
  'line1',
  'line2',
  'city',
  'state',
  'pincode',
];

export function DeliveryStep() {
  const { state, dispatch, deliveryDays } = useCheckout();
  const [address, setAddress] = useState<Address>(state.address);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [day, setDay] = useState<string>(state.slot?.date ?? deliveryDays[0]?.date ?? '');
  const [windowId, setWindowId] = useState<string>(state.slot?.windowId ?? '');
  const [slotError, setSlotError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const selectedDay = deliveryDays.find((d) => d.date === day);

  const update = (field: keyof Address) => (value: string) => {
    const next = { ...address, [field]: value };
    setAddress(next);
    // After the first submit, re-validate as the user types so errors clear promptly.
    if (submitted) setErrors(validateAddress(next));
  };

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateAddress(address);
    setErrors(nextErrors);
    const window = selectedDay?.windows.find((w) => w.id === windowId && w.available);
    setSlotError(window ? null : 'Choose a delivery slot.');

    if (!isValid(nextErrors)) {
      const first = FIELD_ORDER.find((f) => nextErrors[f]);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!window) {
      formRef.current?.querySelector<HTMLElement>('input[name="window"]:not(:disabled)')?.focus();
      return;
    }
    dispatch({ type: 'setAddress', address });
    dispatch({ type: 'setSlot', slot: { date: day, windowId } });
    dispatch({ type: 'goTo', step: 'review' });
  }

  const errorCount = Object.keys(errors).length + (slotError ? 1 : 0);

  return (
    <section aria-labelledby="step-heading">
      <StepHeader title="Delivery details" lede="Where and when should we bring your order?" />
      <form ref={formRef} onSubmit={onSubmit} noValidate className={stepStyles.stack}>
        {submitted && errorCount > 0 && (
          <Alert tone="error" title="Please fix the highlighted fields">
            {errorCount === 1 ? '1 field needs attention.' : `${errorCount} fields need attention.`}
          </Alert>
        )}
        <Card>
          <fieldset className={styles.fieldset}>
            <legend className={stepStyles.sectionTitle}>Address</legend>
            <div className={styles.grid}>
              <Input
                label="Full name"
                name="fullName"
                autoComplete="name"
                value={address.fullName}
                onChange={(e) => update('fullName')(e.target.value)}
                error={errors.fullName}
                required
              />
              <Input
                label="Mobile number"
                name="phone"
                type="tel"
                autoComplete="tel-national"
                inputMode="tel"
                hint="10 digits, for delivery updates"
                value={address.phone}
                onChange={(e) => update('phone')(e.target.value)}
                error={errors.phone}
                required
              />
              <Input
                className={styles.full}
                label="Flat, house no., street"
                name="line1"
                autoComplete="address-line1"
                value={address.line1}
                onChange={(e) => update('line1')(e.target.value)}
                error={errors.line1}
                required
              />
              <Input
                className={styles.full}
                label="Landmark or area"
                name="line2"
                optional
                autoComplete="address-line2"
                value={address.line2}
                onChange={(e) => update('line2')(e.target.value)}
              />
              <Input
                label="City"
                name="city"
                autoComplete="address-level2"
                value={address.city}
                onChange={(e) => update('city')(e.target.value)}
                error={errors.city}
                required
              />
              <Select
                label="State"
                name="state"
                autoComplete="address-level1"
                placeholder="Select a state"
                options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
                value={address.state}
                onChange={(e) => update('state')(e.target.value)}
                error={errors.state}
                required
              />
              <Input
                label="PIN code"
                name="pincode"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                value={address.pincode}
                onChange={(e) => update('pincode')(e.target.value.replace(/\D/g, ''))}
                error={errors.pincode}
                required
              />
            </div>
          </fieldset>
        </Card>

        <Card>
          <fieldset className={styles.fieldset}>
            <legend className={stepStyles.sectionTitle}>Delivery day</legend>
            <div className={styles.days}>
              {deliveryDays.map((d) => (
                <RadioCard
                  key={d.date}
                  name="day"
                  value={d.date}
                  label={d.label}
                  checked={day === d.date}
                  onChange={() => {
                    setDay(d.date);
                    setWindowId('');
                  }}
                />
              ))}
            </div>
          </fieldset>
          <fieldset
            className={`${styles.fieldset} ${styles.windows}`}
            aria-describedby={slotError ? 'slot-error' : undefined}
          >
            <legend className={stepStyles.sectionTitle}>Time slot</legend>
            <div className={styles.days}>
              {selectedDay?.windows.map((w) => (
                <RadioCard
                  key={w.id}
                  name="window"
                  value={w.id}
                  label={w.label}
                  description={
                    !w.available
                      ? 'Fully booked'
                      : w.surcharge > 0
                        ? `+${formatINR(w.surcharge)} peak slot`
                        : 'No extra charge'
                  }
                  disabled={!w.available}
                  checked={windowId === w.id}
                  onChange={() => {
                    setWindowId(w.id);
                    setSlotError(null);
                  }}
                />
              ))}
            </div>
            {slotError && (
              <p id="slot-error" className={styles.error}>
                {slotError}
              </p>
            )}
          </fieldset>
        </Card>

        <div className={stepStyles.actions}>
          <Button variant="ghost" onClick={() => dispatch({ type: 'goTo', step: 'cart' })}>
            ← Back to cart
          </Button>
          <Button type="submit">Review order</Button>
        </div>
      </form>
    </section>
  );
}
