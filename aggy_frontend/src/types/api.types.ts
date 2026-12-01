export type ApiResponse<T> = {
  success: boolean;
  message: string;
  code: number;
  data: T;
  meta: { timezone: string; server_time: string };
  errors: string[];
};

export type Id = string;
export type StatusCode = 'CREATED' | 'IN_PROGRESS' | 'READY_FOR_PICKUP';

export type Customer = {
  id: Id;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type Vehicle = {
  id: Id;
  customer_id: Id;
  make: string;
  model: string;
  license_plate: string;
  created_at: string;
  updated_at: string;
};

export type Advisor = {
  id: Id;
  first_name: string;
  last_name: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceOrder = {
  id: Id;
  customer_id: Id;
  vehicle_id: Id;
  advisor_id: Id;
  service_description: string;
  mileage_km: number;
  status_code: StatusCode;
  public_tracking_token: string;
  created_at: string;
  updated_at: string;
};

export type StatusHistory = {
  id: Id;
  service_order_id: Id;
  from_status_code: StatusCode | null;
  to_status_code: StatusCode;
  changed_by_advisor_id: Id;
  changed_at: string;
  note: string | null;
};

export type ServiceStatus = {
  code: StatusCode;
  label: string;
  display_order: number;
  is_terminal: boolean;
};

export type OrderDetails = {
  order: ServiceOrder;
  customer: Customer;
  vehicle: Vehicle;
  advisor: Advisor;
  history: StatusHistory[];
};

export type OrderSummary = { status_code: StatusCode; total: number };

export type PublicTracking = {
  status_code: StatusCode;
  service_description: string;
  vehicle_make: string;
  vehicle_model: string;
  created_at: string;
  history: Pick<StatusHistory, 'from_status_code' | 'to_status_code' | 'changed_at'>[];
};

export type CustomerInput = Pick<Customer, 'first_name' | 'last_name' | 'phone' | 'email'>;
export type VehicleInput = Pick<Vehicle, 'customer_id' | 'make' | 'model' | 'license_plate'>;
export type AdvisorInput = Pick<Advisor, 'first_name' | 'last_name' | 'phone'>;
export type OrderInput = Pick<
  ServiceOrder,
  'customer_id' | 'vehicle_id' | 'advisor_id' | 'service_description' | 'mileage_km'
>;
export type OrderUpdate = Pick<ServiceOrder, 'advisor_id' | 'service_description' | 'mileage_km'>;
export type StatusInput = {
  to_status_code: Exclude<StatusCode, 'CREATED'>;
  changed_by_advisor_id: Id;
  note: string | null;
};
