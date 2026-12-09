import type { DeliveryDay, DeliveryWindow } from './types';

interface WindowTemplate {
  id: string;
  startHour: number;
  endHour: number;
  surcharge: number;
}

export const WINDOW_TEMPLATES: WindowTemplate[] = [
  { id: 'morning', startHour: 9, endHour: 12, surcharge: 0 },
  { id: 'afternoon', startHour: 12, endHour: 15, surcharge: 0 },
  { id: 'late', startHour: 15, endHour: 18, surcharge: 0 },
  { id: 'evening', startHour: 18, endHour: 21, surcharge: 2900 },
];

/** Orders need this many hours of prep before a window starts. */
export const LEAD_TIME_HOURS = 2;

const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'am' : 'pm'}`;

export const toIsoDate = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function dayLabel(date: Date, offset: number): string {
  const formatted = date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  if (offset === 0) return `Today, ${formatted}`;
  if (offset === 1) return `Tomorrow, ${formatted}`;
  return formatted;
}

/**
 * Builds the next `days` delivery days. Windows starting within the lead time are hidden,
 * and `isFull` lets the mock API mark some windows as booked out.
 */
export function generateDeliveryDays(
  now: Date,
  days = 3,
  isFull: (date: string, windowId: string) => boolean = () => false,
): DeliveryDay[] {
  const result: DeliveryDay[] = [];
  for (let offset = 0; offset < days + 1 && result.length < days; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const iso = toIsoDate(date);
    const windows: DeliveryWindow[] = WINDOW_TEMPLATES.filter((t) => {
      if (offset > 0) return true;
      const start = new Date(date);
      start.setHours(t.startHour, 0, 0, 0);
      return start.getTime() - now.getTime() >= LEAD_TIME_HOURS * 3_600_000;
    }).map((t) => ({
      id: t.id,
      label: `${hourLabel(t.startHour)} – ${hourLabel(t.endHour)}`,
      surcharge: t.surcharge,
      available: !isFull(iso, t.id),
    }));
    if (windows.length > 0) result.push({ date: iso, label: dayLabel(date, offset), windows });
  }
  return result;
}
