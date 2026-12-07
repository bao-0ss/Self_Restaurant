import type { Branch, DailyReport, DiningSession, KitchenOrder, MenuItem, Order, OrderItem } from './types';

export const demoBranch: Branch = {
  id: 1,
  code: 'MAIN',
  name: 'Self Restaurant · Nguyễn Trãi',
  address: '186 Nguyễn Trãi, Thanh Xuân, Hà Nội',
  openNow: true,
  hours: '07:00 — 22:00'
};

export const demoMenu: MenuItem[] = [
  { id: 1, name: 'Cơm tấm sườn nướng', description: 'Sườn nướng mật ong, bì, chả, trứng ốp la và đồ chua.', category: 'Món chính', price: 68000, image: null, available: true, remaining: 18, popular: true },
  { id: 2, name: 'Mỳ Ý sốt bò bằm', description: 'Mỳ Ý Al dente, sốt cà chua bò bằm và phô mai Parmesan.', category: 'Món chính', price: 79000, image: null, available: true, remaining: 12, popular: true },
  { id: 3, name: 'Bún chả Hà Nội', description: 'Thịt nướng than hoa, chả viên, bún tươi và rau sống.', category: 'Món chính', price: 55000, image: null, available: true, remaining: 24 },
  { id: 4, name: 'Gà giòn sốt cay', description: 'Đùi gà rán giòn, sốt cay Hàn Quốc, mè rang.', category: 'Món chính', price: 72000, image: null, available: true, remaining: 9 },
  { id: 5, name: 'Salad cá ngừ', description: 'Rau xanh theo mùa, cá ngừ ngâm dầu, trứng và sốt mè rang.', category: 'Khai vị', price: 49000, image: null, available: true, remaining: 15 },
  { id: 6, name: 'Khoai tây chiên', description: 'Khoai tây chiên giòn phủ bột phô mai.', category: 'Khai vị', price: 35000, image: null, available: true, remaining: 30 },
  { id: 7, name: 'Trà đào cam sả', description: 'Trà đen, đào ngâm, cam tươi và sả.', category: 'Đồ uống', price: 32000, image: null, available: true, remaining: 40, popular: true },
  { id: 8, name: 'Nước ép dứa bạc hà', description: 'Dứa tươi ép lạnh, bạc hà và chanh vàng.', category: 'Đồ uống', price: 38000, image: null, available: true, remaining: 20 },
  { id: 9, name: 'Cà phê sữa đá', description: 'Cà phê rang mộc pha phin, sữa đặc và đá viên.', category: 'Đồ uống', price: 29000, image: null, available: true, remaining: 25 },
  { id: 10, name: 'Bánh flan caramel', description: 'Bánh flan mềm mịn, caramel nhà làm.', category: 'Tráng miệng', price: 28000, image: null, available: true, remaining: 16 }
];

const demoItems: OrderItem[] = [
  { ...demoMenu[0], id: 1, menuItemId: 1, quantity: 1, unitPrice: 68000, status: 'Preparing' },
  { ...demoMenu[6], id: 2, menuItemId: 7, quantity: 2, unitPrice: 32000, status: 'Ready' }
];

export const demoOrders: Order[] = [
  {
    id: 101,
    code: 'ORD-1024',
    tableCode: 'A01',
    createdAt: new Date(Date.now() - 18 * 60000).toISOString(),
    status: 'Preparing',
    items: demoItems,
    total: 132000
  }
];

export const demoSession = (tableCode = 'A01'): DiningSession => ({
  tableCode,
  guestCount: 2,
  startedAt: new Date().toISOString(),
  paymentStatus: 'Unpaid',
  orders: demoOrders.map((order) => ({ ...order, tableCode })),
  subtotal: 132000,
  serviceCharge: 0,
  total: 132000
});

export const demoKitchenOrders: KitchenOrder[] = [
  { id: 201, code: 'ORD-1025', tableCode: 'B03', createdAt: new Date(Date.now() - 4 * 60000).toISOString(), items: [{ ...demoMenu[1], id: 11, menuItemId: 2, quantity: 1, unitPrice: 79000, status: 'Submitted' }, { ...demoMenu[7], id: 12, menuItemId: 8, quantity: 1, unitPrice: 38000, status: 'Submitted' }] },
  { id: 202, code: 'ORD-1024', tableCode: 'A01', createdAt: new Date(Date.now() - 18 * 60000).toISOString(), items: [{ ...demoMenu[0], id: 13, menuItemId: 1, quantity: 1, unitPrice: 68000, status: 'Preparing' }, { ...demoMenu[3], id: 14, menuItemId: 4, quantity: 1, unitPrice: 72000, status: 'Preparing' }] },
  { id: 203, code: 'ORD-1023', tableCode: 'C07', createdAt: new Date(Date.now() - 27 * 60000).toISOString(), items: [{ ...demoMenu[2], id: 15, menuItemId: 3, quantity: 2, unitPrice: 55000, status: 'Ready' }] }
];

export const demoReport: DailyReport = {
  date: new Date().toISOString().slice(0, 10), revenue: 12840000, orders: 184, guests: 312, averageOrder: 69783,
  topItems: [{ name: 'Cơm tấm sườn nướng', quantity: 82, revenue: 5576000 }, { name: 'Trà đào cam sả', quantity: 76, revenue: 2432000 }, { name: 'Mỳ Ý sốt bò bằm', quantity: 54, revenue: 4266000 }, { name: 'Bún chả Hà Nội', quantity: 48, revenue: 2640000 }],
  hourly: []
};
