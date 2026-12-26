import { cakeFlavors, moreFlavors } from '../../config/menu';
import type { PackageId, SizeInches, SpecialtyId } from '../../config/menu';

export const orderTypes = [
  'custom-cake',
  'specialty',
  'mini-package',
  'chocolate-strawberries',
] as const;
export type OrderType = (typeof orderTypes)[number];

export const tierOptions = [1, 2, 3] as const;
export type Tiers = (typeof tierOptions)[number];
export type Stack = 'double' | 'triple';
export type Fulfillment = 'pickup' | 'delivery';

export const flavorChoices: string[] = [...cakeFlavors, ...moreFlavors, 'other'];

export interface OrderState {
  orderType: OrderType | '';
  tiers: Tiers;
  sizes: SizeInches[];
  stack: Stack;
  cakeFlavor: string;
  filling: string;
  frosting: string;
  specialty: SpecialtyId | '';
  packageId: PackageId | '';
  miniItems: string[];
  miniNote: string;
  varieties: string[];
  quantity: string;
  date: string;
  fulfillment: Fulfillment | '';
  address: string;
  eventType: string;
  theme: string;
  colors: string;
  fullName: string;
  phone: string;
  email: string;
  deposit: boolean;
  company: string; // honeypot
}

export function initialState(): OrderState {
  return {
    orderType: '',
    tiers: 1,
    sizes: [8],
    stack: 'double',
    cakeFlavor: '',
    filling: 'no-preference',
    frosting: 'no-preference',
    specialty: '',
    packageId: '',
    miniItems: [],
    miniNote: '',
    varieties: [],
    quantity: '',
    date: '',
    fulfillment: '',
    address: '',
    eventType: '',
    theme: '',
    colors: '',
    fullName: '',
    phone: '',
    email: '',
    deposit: false,
    company: '',
  };
}

export type StepId = 'type' | 'details' | 'flavors' | 'event' | 'photos' | 'contact';

/** Only custom cakes have a separate flavor step. */
export function stepsFor(orderType: OrderState['orderType']): StepId[] {
  const flavors: StepId[] = orderType === 'custom-cake' || orderType === '' ? ['flavors'] : [];
  return ['type', 'details', ...flavors, 'event', 'photos', 'contact'];
}
