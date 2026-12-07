export type UserRole = 'Kitchen' | 'Cashier' | 'Manager';
export type OrderStatus = 'Submitted' | 'Preparing' | 'Ready' | 'Served' | 'Cancelled';
export type OrderItemStatus = OrderStatus;
export type PaymentMethod = 'Cash' | 'Card';

// UI models. API DTOs below mirror the backend response names exactly.
export interface Branch {
  id: number;
  code: string;
  name: string;
  address: string;
  openNow?: boolean;
  hours?: string;
}

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: string;
  price: number;
  image?: string | null;
  available: boolean;
  remaining?: number;
  popular?: boolean;
  quantityAvailable?: number;
  isAvailable?: boolean;
}

export interface CartItem extends MenuItem {
  quantity: number;
}

export interface OrderItem extends CartItem {
  menuItemId: number;
  status: OrderItemStatus;
  unitPrice: number;
}

export interface Order {
  id: number;
  code: string;
  tableCode: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
}

export interface DiningSession {
  tableCode: string;
  guestCount: number;
  startedAt: string;
  orders: Order[];
  subtotal: number;
  serviceCharge: number;
  total: number;
  paymentStatus: 'Unpaid' | 'Paid';
}

export interface KitchenOrder {
  id: number;
  code: string;
  tableCode: string;
  createdAt: string;
  items: OrderItem[];
}

export interface DailyReport {
  date: string;
  revenue: number;
  orders: number;
  guests: number;
  averageOrder: number;
  topItems: { name: string; quantity: number; revenue: number }[];
  hourly: { hour: string; revenue: number }[];
}

export interface LoginResponse {
  token: string;
  username: string;
  displayName: string;
  role: UserRole;
  branchId: number;
}

// Backend DTOs. Keep these names aligned with backend/Dtos/Dtos.cs.
export interface BranchResponse {
  id: number;
  code: string;
  name: string;
  address: string;
}

export interface MenuResponse {
  id: number;
  name: string;
  description: string;
  category: string;
  imageUrl: string | null;
  price: number;
  quantityAvailable: number;
  isAvailable: boolean;
}

export interface OrderLineRequest {
  menuItemId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  items: OrderLineRequest[];
}

export interface OrderItemResponse {
  id: number;
  menuItemId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  status: OrderItemStatus;
}

export interface OrderResponse {
  id: number;
  createdAtUtc: string;
  status: OrderStatus;
  total: number;
  items: OrderItemResponse[];
}

export interface KioskStateResponse {
  tableCode: string;
  sessionCode: string;
  isPaid: boolean;
  currentTotal: number;
  orders: OrderResponse[];
}

export interface BillResponse {
  tableCode: string;
  sessionCode: string;
  isPaid: boolean;
  total: number;
  items: OrderItemResponse[];
}

export interface UpdateStatusRequest {
  status: OrderItemStatus;
}

export interface PaymentResponse {
  amount: number;
  receivedAmount: number;
  changeAmount: number;
  loyaltyPointsAdded: number;
  paidAtUtc: string;
}

export interface DailyReportResponse {
  date: string;
  revenue: number;
  orders: number;
  itemsSold: number;
  topItems: { itemName: string; quantity: number; revenue: number }[];
}

export interface TableStatusResponse {
  code: string;
  seats: number;
  isOccupied: boolean;
  sessionCode: string | null;
  openedAtUtc: string | null;
  orderCount: number;
  pendingItems: number;
  currentTotal: number;
}

export interface MonthlyReportResponse {
  year: number;
  month: number;
  revenue: number;
  orders: number;
  days: { date: string; revenue: number; orders: number }[];
}

// Staff workspace UI models.
export type TableState = 'Free' | 'Serving' | 'Waiting';

export interface TableStatus {
  code: string;
  seats: number;
  state: TableState;
  sessionCode: string;
  openedAt: string | null;
  orderCount: number;
  pendingItems: number;
  total: number;
}

export interface MonthlyReport {
  year: number;
  month: number;
  revenue: number;
  orders: number;
  days: { date: string; revenue: number; orders: number }[];
}

export type IngredientCategory = 'Thịt & hải sản' | 'Rau củ' | 'Tinh bột' | 'Gia vị & sốt' | 'Sữa & trứng' | 'Đồ uống';

export interface Ingredient {
  id: number;
  name: string;
  category: IngredientCategory;
  unit: string;
  openingStock: number;
  received: number;
  used: number;
  plannedToday: number;
  minStock: number;
  unitCost: number;
  location: string;
  supplier: string;
}

export interface StockReceipt {
  id: number;
  code: string;
  date: string;
  supplier: string;
  ingredientId: number;
  quantity: number;
  unitCost: number;
  receivedBy: string;
}

export interface Recipe {
  menuItemId: number;
  name: string;
  category: string;
  prepMinutes: number;
  ingredients: { ingredientId: number; quantity: number }[];
}

export type PartnerType = 'Nhà cung cấp' | 'Đối tác';

export interface Partner {
  id: number;
  name: string;
  type: PartnerType;
  category: string;
  contactName: string;
  phone: string;
  email: string;
  contractUntil: string;
  status: 'Đang hợp tác' | 'Tạm dừng';
  branches: string[];
}

export interface Employee {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  branchId: number;
  phone: string;
  email: string;
  shift: string;
  joinedAt: string;
  status: 'Đang làm' | 'Nghỉ phép';
}

export interface StaffPreferences {
  refreshSeconds: number;
  compact: boolean;
  startPage: string;
}

export interface BranchProfile {
  id: number;
  code: string;
  name: string;
  address: string;
  phone: string;
  manager: string;
  tables: number;
  hours: string;
  openedYear: number;
  revenueToday: number;
  revenueMonth: number;
}
