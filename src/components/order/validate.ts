import { maxStrawberryVarieties, minLeadTimeDays } from '../../config/order';
import { toE164 } from './phone';
import type { OrderState, StepId } from './state';

export type ErrorKey =
  | 'error.required'
  | 'error.choose'
  | 'error.date'
  | 'error.phone'
  | 'error.email'
  | 'error.deposit';

export type Errors = Partial<Record<keyof OrderState, ErrorKey>>;

/** Earliest event date as YYYY-MM-DD, in the visitor's local time. */
export function minEventDate(today: Date): string {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + minLeadTimeDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Errors for one step, keyed by field, in the order the fields appear. */
export function validateStep(step: StepId, s: OrderState, today: Date): Errors {
  const errors: Errors = {};

  if (step === 'type' && !s.orderType) errors.orderType = 'error.choose';

  if (step === 'details') {
    if (s.orderType === 'specialty' && !s.specialty) errors.specialty = 'error.choose';
    if (s.orderType === 'mini-package') {
      if (!s.packageId) errors.packageId = 'error.choose';
      if (s.miniItems.length === 0) errors.miniItems = 'error.choose';
    }
    if (s.orderType === 'chocolate-strawberries') {
      const count = s.varieties.length;
      if (count === 0 || count > maxStrawberryVarieties) errors.varieties = 'error.choose';
      if (!s.quantity.trim()) errors.quantity = 'error.required';
    }
  }

  if (step === 'flavors' && !s.cakeFlavor) errors.cakeFlavor = 'error.choose';

  if (step === 'event') {
    if (!s.date) errors.date = 'error.required';
    else if (s.date < minEventDate(today)) errors.date = 'error.date';
    if (!s.fulfillment) errors.fulfillment = 'error.choose';
    if (s.fulfillment === 'delivery' && !s.address.trim()) errors.address = 'error.required';
  }

  if (step === 'contact') {
    if (!s.fullName.trim()) errors.fullName = 'error.required';
    if (!toE164(s.phone)) errors.phone = 'error.phone';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) errors.email = 'error.email';
    if (!s.deposit) errors.deposit = 'error.deposit';
  }

  return errors;
}
