export interface Customer {
  id: number;
  name: string;
  mobile: string;
}

export interface Order {
  id: number;
  customerId: number;
  customer: Customer;
  clothType: string;
  stitchingType: string;
  measurementsGiven: string;
  numberOfItems: number;
  charge: number;
  deliveryDate: string;
  waist?: string | null;
  length?: string | null;
  shoulderWidth?: string | null;
  chest?: string | null;
  hip?: string | null;
  bicep?: string | null;
  neck?: string | null;
  collar?: string | null;
  sleeve?: string | null;
  notes?: string | null;
  measurementImages?: string | null;
  clothImages?: string | null;
  createdAt: string;
}

export interface User {
  id: number;
  username: string;
}

export interface Shop {
  id: number;
  shopName: string;
  userId: number;
}
