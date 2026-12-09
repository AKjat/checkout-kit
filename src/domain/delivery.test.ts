import { generateDeliveryDays, toIsoDate } from './delivery';

describe('generateDeliveryDays', () => {
  it('hides today’s windows that start within the lead time', () => {
    const now = new Date(2026, 5, 1, 10, 30); // 10:30 local
    const [today] = generateDeliveryDays(now, 3);
    expect(today?.date).toBe('2026-06-01');
    // 12:00 is only 1.5h away, so the first window shown today is 15:00
    expect(today?.windows.map((w) => w.id)).toEqual(['late', 'evening']);
    expect(today?.label).toMatch(/^Today/);
  });

  it('skips today entirely when it is too late and still returns the requested number of days', () => {
    const now = new Date(2026, 5, 1, 20, 0);
    const days = generateDeliveryDays(now, 3);
    expect(days).toHaveLength(3);
    expect(days[0]?.date).toBe('2026-06-02');
    expect(days[0]?.label).toMatch(/^Tomorrow/);
    expect(days[0]?.windows).toHaveLength(4);
  });

  it('marks windows the backend reports as full as unavailable', () => {
    const now = new Date(2026, 5, 1, 6, 0);
    const days = generateDeliveryDays(now, 1, (_date, id) => id === 'morning');
    expect(days[0]?.windows.find((w) => w.id === 'morning')?.available).toBe(false);
    expect(days[0]?.windows.find((w) => w.id === 'evening')).toMatchObject({
      surcharge: 2900,
      available: true,
    });
  });

  it('formats dates as local ISO days', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
