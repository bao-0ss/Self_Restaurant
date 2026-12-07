import type {
  BillResponse,
  DailyReport,
  DailyReportResponse,
  DiningSession,
  KioskStateResponse,
  KitchenOrder,
  MenuItem,
  MenuResponse,
  Order,
  OrderItem,
  OrderItemResponse,
  OrderResponse,
  TableStatus,
  TableStatusResponse
} from '../types';

export function toMenuItem(item: MenuResponse): MenuItem {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    price: item.price,
    image: item.imageUrl,
    available: item.isAvailable,
    remaining: item.quantityAvailable,
    popular: false
  };
}

export function toDiningSession(state: KioskStateResponse): DiningSession {
  return toSession(state.tableCode, state.orders.map((order) => toOrder(order, state.tableCode)), state.currentTotal, state.isPaid);
}

export function toCurrentOrders(tableCode: string, orders: OrderResponse[]): DiningSession {
  const mappedOrders = orders.map((order) => toOrder(order, tableCode));
  const total = mappedOrders.reduce((sum, order) => sum + order.total, 0);
  return toSession(tableCode, mappedOrders, total, false);
}

export function toBillSession(bill: BillResponse): DiningSession {
  const items = bill.items.map(toOrderItem);
  const orders: Order[] = items.length === 0 ? [] : [{
    id: 0,
    code: bill.sessionCode,
    tableCode: bill.tableCode,
    createdAt: new Date().toISOString(),
    status: 'Submitted',
    items,
    total: bill.total
  }];

  return toSession(bill.tableCode, orders, bill.total, bill.isPaid);
}

export function toKitchenOrder(order: OrderResponse): KitchenOrder {
  return {
    id: order.id,
    code: `#${order.id}`,
    tableCode: '—',
    createdAt: order.createdAtUtc,
    items: order.items.map(toOrderItem)
  };
}

export function toOrder(order: OrderResponse, tableCode = ''): Order {
  return {
    id: order.id,
    code: `#${order.id}`,
    tableCode,
    createdAt: order.createdAtUtc,
    status: order.status,
    items: order.items.map(toOrderItem),
    total: order.total
  };
}

export function toOrderItem(item: OrderItemResponse): OrderItem {
  return {
    id: item.id,
    menuItemId: item.menuItemId,
    name: item.name,
    description: '',
    category: '',
    image: null,
    price: item.unitPrice,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    available: true,
    status: item.status
  };
}

export function toDailyReport(report: DailyReportResponse): DailyReport {
  return {
    date: report.date,
    revenue: report.revenue,
    orders: report.orders,
    guests: report.itemsSold,
    averageOrder: report.orders ? report.revenue / report.orders : 0,
    topItems: report.topItems.map((item) => ({
      name: item.itemName,
      quantity: item.quantity,
      revenue: item.revenue
    })),
    hourly: []
  };
}

export function toTableStatus(table: TableStatusResponse): TableStatus {
  return {
    code: table.code,
    seats: table.seats,
    state: !table.isOccupied ? 'Free' : table.pendingItems > 0 ? 'Serving' : 'Waiting',
    sessionCode: table.sessionCode ?? '',
    openedAt: table.openedAtUtc,
    orderCount: table.orderCount,
    pendingItems: table.pendingItems,
    total: table.currentTotal
  };
}

function toSession(tableCode: string, orders: Order[], total: number, isPaid: boolean): DiningSession {
  return {
    tableCode,
    guestCount: 0,
    startedAt: orders[orders.length - 1]?.createdAt ?? new Date().toISOString(),
    orders,
    subtotal: total,
    serviceCharge: 0,
    total,
    paymentStatus: isPaid ? 'Paid' : 'Unpaid'
  };
}
