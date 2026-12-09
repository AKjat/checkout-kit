import { emptyAddress, isValid, validateAddress } from './validation';

const good = {
  ...emptyAddress,
  fullName: 'Asha Rao',
  phone: '98765 43210',
  line1: '12 Lake View Road',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560001',
};

describe('validateAddress', () => {
  it('accepts a complete address', () => {
    expect(isValid(validateAddress(good))).toBe(true);
  });

  it('accepts +91 prefixed numbers', () => {
    expect(validateAddress({ ...good, phone: '+91 9876543210' }).phone).toBeUndefined();
  });

  it('flags every missing required field', () => {
    expect(Object.keys(validateAddress(emptyAddress)).sort()).toEqual(
      ['city', 'fullName', 'line1', 'phone', 'pincode', 'state'].sort(),
    );
  });

  it.each(['12345', '5123456789', '98765432101'])('rejects phone %s', (phone) => {
    expect(validateAddress({ ...good, phone }).phone).toBeDefined();
  });

  it.each(['012345', '56001', 'abcdef'])('rejects PIN code %s', (pincode) => {
    expect(validateAddress({ ...good, pincode }).pincode).toBeDefined();
  });
});
