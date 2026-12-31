import { supabase } from '../lib/supabase';
import { Customer, Order } from '../types';

export async function getCustomers(shopId: string): Promise<Customer[]> {
  const { data, error } = await supabase
    .from('customers')
    .select('id, name, mobile')
    .eq('shop_id', shopId)
    .order('name');

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function addCustomer(
  shopId: string,
  name: string,
  mobile: string,
): Promise<Customer> {
  const { data, error } = await supabase
    .from('customers')
    .insert({ shop_id: shopId, name: name.trim(), mobile: mobile.trim() })
    .select('id, name, mobile')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

interface OrderRow {
  id: number;
  customer_id: number;
  cloth_type: string;
  stitching_type: string;
  measurements_given: string;
  number_of_items: number;
  charge: number | string;
  delivery_date: string;
  measurements: Record<string, unknown> | null;
  notes: string | null;
  measurement_images: string | null;
  cloth_images: string | null;
  created_at: string;
  customers: Customer | Customer[] | null;
}

export async function getOrders(shopId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, customer_id, cloth_type, stitching_type, measurements_given, number_of_items, charge, delivery_date, measurements, notes, measurement_images, cloth_images, created_at, customers!orders_customer_shop_fkey(id, name, mobile)',
    )
    .eq('shop_id', shopId)
    .order('delivery_date');

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as OrderRow[];
  return rows.map((row) => {
    const customer = Array.isArray(row.customers)
      ? row.customers[0]
      : row.customers;
    if (!customer) {
      throw new Error(`Order ${row.id} does not have a customer.`);
    }

    const measurements = row.measurements ?? {};
    const measurementValue = (key: string) => {
      const value = measurements[key];
      return typeof value === 'string' ? value : null;
    };

    return {
      id: row.id,
      customerId: row.customer_id,
      customer,
      clothType: row.cloth_type,
      stitchingType: row.stitching_type,
      measurementsGiven: row.measurements_given,
      numberOfItems: row.number_of_items,
      charge: Number(row.charge),
      deliveryDate: row.delivery_date,
      waist: measurementValue('waist'),
      length: measurementValue('length'),
      shoulderWidth: measurementValue('shoulderWidth'),
      chest: measurementValue('chest'),
      hip: measurementValue('hip'),
      bicep: measurementValue('bicep'),
      neck: measurementValue('neck'),
      collar: measurementValue('collar'),
      sleeve: measurementValue('sleeve'),
      notes: row.notes,
      measurementImages: row.measurement_images,
      clothImages: row.cloth_images,
      createdAt: row.created_at,
    };
  });
}
