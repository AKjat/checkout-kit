import { render, screen } from '@testing-library/react';
import { PriceRow } from './PriceRow';

const renderRow = (ui: React.ReactElement) => render(<dl>{ui}</dl>);

describe('PriceRow', () => {
  it('formats the amount in rupees', () => {
    renderRow(<PriceRow label="Subtotal" amount={129900} />);
    expect(screen.getByText('₹1,299')).toBeInTheDocument();
  });

  it('prefixes discounts with a minus sign', () => {
    renderRow(<PriceRow label="Promo" amount={15000} variant="discount" />);
    expect(screen.getByText('−₹150')).toBeInTheDocument();
  });

  it('can show "Free" for zero amounts', () => {
    renderRow(<PriceRow label="Delivery" amount={0} showFreeWhenZero note="Over ₹999" />);
    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getByText('Over ₹999')).toBeInTheDocument();
  });
});
