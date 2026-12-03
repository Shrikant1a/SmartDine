import type {
  OrderStatus,
  PaymentMode,
  PaymentStatus,
  StaffRole,
  WaiterCallStatus,
} from "@/constants/roles";

export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  description: string | null;
  address: string | null;
  phone: string | null;
  gst_number: string | null;
  default_gst_percent: number;
  service_charge_percent: number;
  wifi_ssid: string | null;
  wifi_password: string | null;
  google_review_url: string | null;
  owner_whatsapp: string | null;
  kitchen_whatsapp: string | null;
  is_open: boolean;
  latitude: number | null;
  longitude: number | null;
  allowed_radius_meters: number;
  max_gps_accuracy_meters: number;
  session_expiry_minutes: number;
  gps_verification_enabled: boolean;
  sms_enabled?: boolean;
  whatsapp_enabled?: boolean;
  sms_provider?: "twilio" | "msg91" | "fast2sms" | "webhook";
  sms_sender_id?: string | null;
  sms_dlt_template_id?: string | null;
  sms_webhook_url?: string | null;
  whatsapp_business_name?: string | null;
  whatsapp_phone_number_id?: string | null;
  whatsapp_template_name?: string | null;
  notification_message_template?: string | null;
  created_at: string;
  updated_at: string;
}

export interface StaffMember {
  id: string;
  user_id: string;
  restaurant_id: string;
  name: string;
  email: string;
  phone: string | null;
  role: StaffRole;
  permissions: Record<string, boolean>;
  is_active: boolean;
  last_active_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  table_number: string;
  label: string | null;
  capacity: number;
  qr_token_hash: string;
  raw_qr_token?: string | null;
  token_version: number;
  status: "available" | "occupied" | "reserved" | "inactive";
  assigned_waiter_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  restaurant_id: string;
  category_id: string;
  name: string;
  name_mr?: string | null;
  description: string | null;
  description_mr?: string | null;
  ingredients_mr?: string | null;
  flavour_mr?: string | null;
  preparation_mr?: string | null;
  image_url: string | null;
  base_price: number;
  gst_percent: number;
  is_veg: boolean | null;
  is_recommended: boolean;
  is_popular: boolean;
  is_available: boolean;
  is_archived: boolean;
  stock_qty: number | null;
  low_stock_threshold: number;
  prep_time_mins: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItemVariant {
  id: string;
  menu_item_id: string;
  name: string;
  price: number;
  is_default: boolean;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface MenuItemAddon {
  id: string;
  menu_item_id: string;
  name: string;
  price: number;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  restaurant_id: string;
  table_id: string;
  order_number: string;
  idempotency_key: string | null;
  status: OrderStatus;
  payment_mode: PaymentMode;
  payment_status: PaymentStatus;
  subtotal: number;
  tax_amount: number;
  service_charge: number;
  total_amount: number;
  customer_name: string | null;
  customer_phone: string | null;
  special_instructions: string | null;
  accepted_at: string | null;
  ready_at: string | null;
  served_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItemAddonSnapshot {
  id: string;
  name: string;
  price: number;
}

export interface OrderItem {
  id: string;
  order_id: string;
  menu_item_id: string | null;
  item_name_snapshot: string;
  variant_name_snapshot: string | null;
  addons_snapshot: OrderItemAddonSnapshot[];
  unit_price_snapshot: number;
  addons_total_snapshot: number;
  gst_percent_snapshot: number;
  quantity: number;
  line_total: number;
  special_instructions: string | null;
  created_at: string;
}

export interface Payment {
  id: string;
  restaurant_id: string;
  order_id: string;
  provider: "razorpay" | "cash" | "counter";
  payment_mode: PaymentMode;
  provider_order_id: string | null;
  provider_payment_id: string | null;
  provider_event_id: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  raw_payload: Record<string, unknown> | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface WaiterCall {
  id: string;
  restaurant_id: string;
  table_id: string;
  status: WaiterCallStatus;
  note: string | null;
  acknowledged_by: string | null;
  resolved_by: string | null;
  created_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
}

export interface Review {
  id: string;
  restaurant_id: string;
  order_id: string;
  rating: number;
  comment: string | null;
  allow_edit: boolean;
  clicked_google_review: boolean;
  created_at: string;
  updated_at: string;
}

export interface NotificationLog {
  id: string;
  restaurant_id: string;
  order_id: string | null;
  channel: "sms" | "whatsapp" | "system";
  event_type: string;
  event_key?: string | null;
  customer_name?: string | null;
  recipient: string;
  template_name: string | null;
  payload: Record<string, unknown> | null;
  status: "queued" | "sent" | "delivered" | "failed" | "skipped";
  provider_message_id: string | null;
  error_message: string | null;
  retry_count: number;
  sent_at: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  restaurant_id: string;
  staff_id: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export type LocationSecurityEventType =
  | "location_verified"
  | "location_failed"
  | "blocked_outside_radius"
  | "poor_accuracy"
  | "permission_denied"
  | "invalid_qr"
  | "session_expired"
  | "unverified_order_blocked";

export interface TableSessionRecord {
  id: string;
  restaurant_id: string;
  table_id: string;
  token_version: number;
  session_token_hash: string;
  verification_status: "verified" | "bypassed_disabled" | "revoked" | "expired";
  session_status: "active" | "expired" | "revoked";
  distance_meters: number | null;
  accuracy_meters: number | null;
  expires_at: string;
  last_verified_at: string;
  created_at: string;
}

export interface LocationSecurityLog {
  id: string;
  restaurant_id: string;
  table_id: string | null;
  table_number: string | null;
  event_type: LocationSecurityEventType;
  distance_meters: number | null;
  accuracy_meters: number | null;
  configured_radius_meters: number | null;
  details: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  restaurant_id: string;
  name: string;
  phone: string;
  birthday: string | null;
  visits: number;
  last_visit: string;
  consent_marketing: boolean;
  created_at: string;
  updated_at: string;
}

export interface Reward {
  id: string;
  restaurant_id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  type: "free_item" | "percent" | "flat";
  value: number;
  valid_days: number;
  weight: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoyaltyProgram {
  id: string;
  restaurant_id: string;
  stamps_required: number;
  reward_id: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Stamp {
  id: string;
  customer_id: string;
  bill_id: string | null;
  created_at: string;
}

export interface CustomerReward {
  id: string;
  customer_id: string;
  reward_id: string;
  reward_code: string;
  status: "unscratched" | "active" | "redeemed" | "expired";
  expires_at: string;
  redeemed_at: string | null;
  redeemed_by: string | null;
  created_at: string;
  reward?: Reward;
}
