import type { Address } from './types';

export type AddressErrors = Partial<Record<keyof Address, string>>;

export const emptyAddress: Address = {
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
] as const;

export function validateAddress(address: Address): AddressErrors {
  const errors: AddressErrors = {};
  const name = address.fullName.trim();
  const phone = address.phone.replace(/[\s-]/g, '').replace(/^\+?91/, '');

  if (name.length < 2) errors.fullName = 'Enter the recipient’s full name.';
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a 10-digit mobile number.';
  if (address.line1.trim().length < 5) errors.line1 = 'Enter a house number and street.';
  if (address.city.trim().length < 2) errors.city = 'Enter a city.';
  if (!address.state) errors.state = 'Choose a state.';
  if (!/^[1-9]\d{5}$/.test(address.pincode.trim())) errors.pincode = 'Enter a 6-digit PIN code.';
  return errors;
}

export const isValid = (errors: AddressErrors): boolean => Object.keys(errors).length === 0;
