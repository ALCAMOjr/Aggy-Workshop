/** PostgreSQL BIGINT identifiers are serialized as strings by pg. */
export type Id = string;
export type ServiceStatusCode = 'CREATED' | 'IN_PROGRESS' | 'READY_FOR_PICKUP';

export type Customer = {
  id: Id;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  created_at: Date;
  updated_at: Date;
};

export type Vehicle = {
  id: Id;
  customer_id: Id;
  make: string;
  model: string;
  license_plate: string | null;
  created_at: Date;
  updated_at: Date;
};

export type Advisor = {
  id: Id;
  first_name: string;
  last_name: string;
  phone: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
};

export type ServiceStatus = {
  code: ServiceStatusCode;
  label: string;
  display_order: number;
  is_terminal: boolean;
};

export type ServiceOrder = {
  id: Id;
  customer_id: Id;
  vehicle_id: Id;
  advisor_id: Id;
  service_description: string;
  mileage_km: number;
  status_code: ServiceStatusCode;
  public_tracking_token: string;
  created_at: Date;
  updated_at: Date;
};

export type ServiceStatusHistory = {
  id: Id;
  service_order_id: Id;
  from_status_code: ServiceStatusCode | null;
  to_status_code: ServiceStatusCode;
  changed_by_advisor_id: Id;
  changed_at: Date;
  note: string | null;
};

export type OrderSummary = {
  status_code: ServiceStatusCode;
  total: number;
};

export type OrderDetails = {
  order: ServiceOrder;
  customer: Customer;
  vehicle: Vehicle;
  advisor: Advisor;
  history: ServiceStatusHistory[];
};

/** Public tracking omits internal customer and advisor identifiers. */
export type PublicTracking = {
  status_code: ServiceStatusCode;
  service_description: string;
  vehicle_make: string;
  vehicle_model: string;
  created_at: Date;
  history: Pick<ServiceStatusHistory, 'from_status_code' | 'to_status_code' | 'changed_at'>[];
};
