import { formatINR, rupees } from './money';

describe('formatINR', () => {
  it('drops paise for whole rupee amounts', () => {
    expect(formatINR(129900)).toBe('₹1,299');
  });

  it('keeps two decimals when there are paise', () => {
    expect(formatINR(12345)).toBe('₹123.45');
  });

  it('uses Indian digit grouping', () => {
    expect(formatINR(12345600)).toBe('₹1,23,456');
  });

  it('converts rupees to integer paise without float drift', () => {
    expect(rupees(19.99)).toBe(1999);
    expect(rupees(0.1 + 0.2)).toBe(30);
  });
});
