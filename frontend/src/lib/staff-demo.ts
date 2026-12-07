// Demo data for staff workspaces whose backend tables do not exist yet
// (inventory, recipes, partners, employee profiles). Tables and monthly
// revenue are only used as a fallback when the API is unreachable.
import type { BranchProfile, Employee, Ingredient, MonthlyReport, Partner, Recipe, StockReceipt, TableStatus } from './types';
import { isoDate } from './utils';

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString();
const daysAgo = (days: number) => isoDate(new Date(Date.now() - days * 86400000));

export const demoBranches: BranchProfile[] = [
  { id: 1, code: 'MAIN', name: 'Self Restaurant · Nguyễn Trãi', address: '186 Nguyễn Trãi, Thanh Xuân, Hà Nội', phone: '024 3858 1186', manager: 'Trần Minh Anh', tables: 6, hours: '07:00 — 22:00', openedYear: 2021, revenueToday: 12840000, revenueMonth: 318600000 },
  { id: 2, code: 'CG', name: 'Self Restaurant · Cầu Giấy', address: '25 Trần Thái Tông, Cầu Giấy, Hà Nội', phone: '024 3792 2525', manager: 'Lê Thu Hà', tables: 10, hours: '09:00 — 22:30', openedYear: 2023, revenueToday: 9420000, revenueMonth: 241300000 },
  { id: 3, code: 'HK', name: 'Self Restaurant · Hoàn Kiếm', address: '12 Hàng Bài, Hoàn Kiếm, Hà Nội', phone: '024 3936 1212', manager: 'Phạm Quốc Bảo', tables: 8, hours: '08:00 — 23:00', openedYear: 2024, revenueToday: 15260000, revenueMonth: 402750000 }
];

export const demoTables: TableStatus[] = [
  { code: 'A01', seats: 2, state: 'Serving', sessionCode: 'S-A01-1042', openedAt: minutesAgo(38), orderCount: 2, pendingItems: 2, total: 247000 },
  { code: 'A02', seats: 2, state: 'Free', sessionCode: '', openedAt: null, orderCount: 0, pendingItems: 0, total: 0 },
  { code: 'A03', seats: 4, state: 'Waiting', sessionCode: 'S-A03-1039', openedAt: minutesAgo(72), orderCount: 3, pendingItems: 0, total: 512000 },
  { code: 'A04', seats: 4, state: 'Serving', sessionCode: 'S-A04-1044', openedAt: minutesAgo(12), orderCount: 1, pendingItems: 4, total: 286000 },
  { code: 'A05', seats: 4, state: 'Free', sessionCode: '', openedAt: null, orderCount: 0, pendingItems: 0, total: 0 },
  { code: 'A06', seats: 4, state: 'Free', sessionCode: '', openedAt: null, orderCount: 0, pendingItems: 0, total: 0 }
];

export function demoMonthlyReport(month: string): MonthlyReport {
  const [year, monthIndex] = month.split('-').map(Number);
  const daysInMonth = new Date(year, monthIndex, 0).getDate();
  const today = isoDate();
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, '0')}`;
    if (date > today) return { date, revenue: 0, orders: 0 };
    const weekday = new Date(`${date}T00:00:00`).getDay();
    const weekend = weekday === 0 || weekday === 6;
    const orders = (weekend ? 150 : 105) + ((index * 37) % 41);
    return { date, revenue: orders * (66000 + ((index * 53) % 9) * 1000), orders };
  });
  return {
    year,
    month: monthIndex,
    revenue: days.reduce((sum, day) => sum + day.revenue, 0),
    orders: days.reduce((sum, day) => sum + day.orders, 0),
    days
  };
}

export const demoIngredients: Ingredient[] = [
  { id: 1, name: 'Sườn heo', category: 'Thịt & hải sản', unit: 'kg', openingStock: 18, received: 10, used: 9.2, plannedToday: 10, minStock: 8, unitCost: 145000, location: 'Kho lạnh 1', supplier: 'Thực phẩm sạch Hà Thành' },
  { id: 2, name: 'Thịt bò xay', category: 'Thịt & hải sản', unit: 'kg', openingStock: 6, received: 0, used: 3.4, plannedToday: 4, minStock: 5, unitCost: 260000, location: 'Kho lạnh 1', supplier: 'Thực phẩm sạch Hà Thành' },
  { id: 3, name: 'Thịt ba chỉ', category: 'Thịt & hải sản', unit: 'kg', openingStock: 12, received: 5, used: 6.1, plannedToday: 7, minStock: 6, unitCost: 165000, location: 'Kho lạnh 1', supplier: 'Thực phẩm sạch Hà Thành' },
  { id: 4, name: 'Đùi gà', category: 'Thịt & hải sản', unit: 'kg', openingStock: 15, received: 8, used: 7.5, plannedToday: 8, minStock: 6, unitCost: 92000, location: 'Kho lạnh 2', supplier: 'Thực phẩm sạch Hà Thành' },
  { id: 5, name: 'Cá ngừ ngâm dầu', category: 'Thịt & hải sản', unit: 'hộp', openingStock: 24, received: 0, used: 6, plannedToday: 8, minStock: 10, unitCost: 38000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 6, name: 'Gạo tấm', category: 'Tinh bột', unit: 'kg', openingStock: 40, received: 25, used: 14, plannedToday: 15, minStock: 20, unitCost: 21000, location: 'Kệ khô B', supplier: 'Đại lý Minh Phát' },
  { id: 7, name: 'Mỳ Ý spaghetti', category: 'Tinh bột', unit: 'kg', openingStock: 10, received: 0, used: 2.6, plannedToday: 3, minStock: 4, unitCost: 68000, location: 'Kệ khô B', supplier: 'Đại lý Minh Phát' },
  { id: 8, name: 'Bún tươi', category: 'Tinh bột', unit: 'kg', openingStock: 0, received: 12, used: 8.4, plannedToday: 9, minStock: 3, unitCost: 15000, location: 'Kho mát', supplier: 'Bún Phú Đô' },
  { id: 9, name: 'Khoai tây', category: 'Rau củ', unit: 'kg', openingStock: 20, received: 0, used: 6.3, plannedToday: 7, minStock: 8, unitCost: 26000, location: 'Kho mát', supplier: 'Nông trại Đà Lạt Xanh' },
  { id: 10, name: 'Rau xà lách', category: 'Rau củ', unit: 'kg', openingStock: 3, received: 4, used: 3.8, plannedToday: 4, minStock: 2, unitCost: 42000, location: 'Kho mát', supplier: 'Nông trại Đà Lạt Xanh' },
  { id: 11, name: 'Rau sống các loại', category: 'Rau củ', unit: 'kg', openingStock: 2, received: 5, used: 4.2, plannedToday: 4.5, minStock: 2, unitCost: 35000, location: 'Kho mát', supplier: 'Nông trại Đà Lạt Xanh' },
  { id: 12, name: 'Dứa tươi', category: 'Rau củ', unit: 'quả', openingStock: 14, received: 0, used: 9, plannedToday: 10, minStock: 8, unitCost: 18000, location: 'Kho mát', supplier: 'Nông trại Đà Lạt Xanh' },
  { id: 13, name: 'Cam tươi', category: 'Rau củ', unit: 'kg', openingStock: 6, received: 0, used: 2.9, plannedToday: 3, minStock: 3, unitCost: 45000, location: 'Kho mát', supplier: 'Nông trại Đà Lạt Xanh' },
  { id: 14, name: 'Trứng gà', category: 'Sữa & trứng', unit: 'quả', openingStock: 120, received: 60, used: 74, plannedToday: 80, minStock: 60, unitCost: 3500, location: 'Kho mát', supplier: 'Thực phẩm sạch Hà Thành' },
  { id: 15, name: 'Sữa đặc', category: 'Sữa & trứng', unit: 'hộp', openingStock: 8, received: 0, used: 3, plannedToday: 3, minStock: 6, unitCost: 26000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 16, name: 'Phô mai Parmesan', category: 'Sữa & trứng', unit: 'kg', openingStock: 1.5, received: 0, used: 0.4, plannedToday: 0.5, minStock: 1, unitCost: 520000, location: 'Kho lạnh 2', supplier: 'Đại lý Minh Phát' },
  { id: 17, name: 'Sốt cà chua', category: 'Gia vị & sốt', unit: 'lít', openingStock: 9, received: 0, used: 2.2, plannedToday: 2.5, minStock: 3, unitCost: 55000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 18, name: 'Mật ong', category: 'Gia vị & sốt', unit: 'lít', openingStock: 4, received: 0, used: 0.8, plannedToday: 1, minStock: 1, unitCost: 240000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 19, name: 'Sốt cay Hàn Quốc', category: 'Gia vị & sốt', unit: 'kg', openingStock: 3, received: 0, used: 1.1, plannedToday: 1.2, minStock: 1.5, unitCost: 135000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 20, name: 'Đường', category: 'Gia vị & sốt', unit: 'kg', openingStock: 15, received: 0, used: 2.4, plannedToday: 2.5, minStock: 5, unitCost: 24000, location: 'Kệ khô B', supplier: 'Đại lý Minh Phát' },
  { id: 21, name: 'Trà đen', category: 'Đồ uống', unit: 'kg', openingStock: 2, received: 0, used: 0.5, plannedToday: 0.6, minStock: 0.5, unitCost: 310000, location: 'Kệ khô A', supplier: 'Trà Thái Nguyên Tân Cương' },
  { id: 22, name: 'Đào ngâm', category: 'Đồ uống', unit: 'hộp', openingStock: 12, received: 6, used: 7, plannedToday: 8, minStock: 6, unitCost: 52000, location: 'Kệ khô A', supplier: 'Đại lý Minh Phát' },
  { id: 23, name: 'Cà phê rang xay', category: 'Đồ uống', unit: 'kg', openingStock: 3, received: 2, used: 1.1, plannedToday: 1.2, minStock: 1, unitCost: 280000, location: 'Kệ khô A', supplier: 'Cà phê Mộc Tây Nguyên' }
];

export const demoReceipts: StockReceipt[] = [
  { id: 1, code: 'PN-2410-031', date: daysAgo(0), supplier: 'Thực phẩm sạch Hà Thành', ingredientId: 1, quantity: 10, unitCost: 145000, receivedBy: 'Bếp demo' },
  { id: 2, code: 'PN-2410-030', date: daysAgo(0), supplier: 'Bún Phú Đô', ingredientId: 8, quantity: 12, unitCost: 15000, receivedBy: 'Bếp demo' },
  { id: 3, code: 'PN-2410-029', date: daysAgo(0), supplier: 'Nông trại Đà Lạt Xanh', ingredientId: 11, quantity: 5, unitCost: 35000, receivedBy: 'Bếp demo' },
  { id: 4, code: 'PN-2410-028', date: daysAgo(0), supplier: 'Thực phẩm sạch Hà Thành', ingredientId: 14, quantity: 60, unitCost: 3500, receivedBy: 'Nguyễn Văn Hùng' },
  { id: 5, code: 'PN-2410-027', date: daysAgo(1), supplier: 'Đại lý Minh Phát', ingredientId: 6, quantity: 25, unitCost: 21000, receivedBy: 'Nguyễn Văn Hùng' },
  { id: 6, code: 'PN-2410-026', date: daysAgo(1), supplier: 'Thực phẩm sạch Hà Thành', ingredientId: 4, quantity: 8, unitCost: 92000, receivedBy: 'Bếp demo' },
  { id: 7, code: 'PN-2410-025', date: daysAgo(2), supplier: 'Cà phê Mộc Tây Nguyên', ingredientId: 23, quantity: 2, unitCost: 280000, receivedBy: 'Bếp demo' }
];

export const demoRecipes: Recipe[] = [
  { menuItemId: 1, name: 'Cơm tấm sườn nướng', category: 'Món chính', prepMinutes: 15, ingredients: [{ ingredientId: 6, quantity: 0.2 }, { ingredientId: 1, quantity: 0.18 }, { ingredientId: 14, quantity: 1 }, { ingredientId: 18, quantity: 0.01 }, { ingredientId: 11, quantity: 0.03 }] },
  { menuItemId: 2, name: 'Mỳ Ý sốt bò bằm', category: 'Món chính', prepMinutes: 12, ingredients: [{ ingredientId: 7, quantity: 0.12 }, { ingredientId: 2, quantity: 0.1 }, { ingredientId: 17, quantity: 0.08 }, { ingredientId: 16, quantity: 0.015 }] },
  { menuItemId: 3, name: 'Bún chả Hà Nội', category: 'Món chính', prepMinutes: 18, ingredients: [{ ingredientId: 8, quantity: 0.2 }, { ingredientId: 3, quantity: 0.15 }, { ingredientId: 11, quantity: 0.08 }, { ingredientId: 20, quantity: 0.02 }] },
  { menuItemId: 4, name: 'Gà giòn sốt cay', category: 'Món chính', prepMinutes: 16, ingredients: [{ ingredientId: 4, quantity: 0.25 }, { ingredientId: 19, quantity: 0.04 }, { ingredientId: 14, quantity: 1 }] },
  { menuItemId: 5, name: 'Salad cá ngừ', category: 'Khai vị', prepMinutes: 8, ingredients: [{ ingredientId: 10, quantity: 0.12 }, { ingredientId: 5, quantity: 0.5 }, { ingredientId: 14, quantity: 1 }] },
  { menuItemId: 6, name: 'Khoai tây chiên', category: 'Khai vị', prepMinutes: 7, ingredients: [{ ingredientId: 9, quantity: 0.2 }, { ingredientId: 16, quantity: 0.01 }] },
  { menuItemId: 7, name: 'Trà đào cam sả', category: 'Đồ uống', prepMinutes: 4, ingredients: [{ ingredientId: 21, quantity: 0.008 }, { ingredientId: 22, quantity: 0.25 }, { ingredientId: 13, quantity: 0.05 }, { ingredientId: 20, quantity: 0.02 }] },
  { menuItemId: 8, name: 'Nước ép dứa bạc hà', category: 'Đồ uống', prepMinutes: 5, ingredients: [{ ingredientId: 12, quantity: 0.5 }, { ingredientId: 20, quantity: 0.015 }] },
  { menuItemId: 9, name: 'Cà phê sữa đá', category: 'Đồ uống', prepMinutes: 5, ingredients: [{ ingredientId: 23, quantity: 0.025 }, { ingredientId: 15, quantity: 0.1 }] },
  { menuItemId: 10, name: 'Bánh flan caramel', category: 'Tráng miệng', prepMinutes: 3, ingredients: [{ ingredientId: 14, quantity: 1 }, { ingredientId: 15, quantity: 0.08 }, { ingredientId: 20, quantity: 0.02 }] }
];

export const demoPartners: Partner[] = [
  { id: 1, name: 'Thực phẩm sạch Hà Thành', type: 'Nhà cung cấp', category: 'Thịt, gia cầm, trứng', contactName: 'Nguyễn Thị Lan', phone: '0912 345 678', email: 'lan.nt@hathanhfood.vn', contractUntil: '2027-06-30', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] },
  { id: 2, name: 'Nông trại Đà Lạt Xanh', type: 'Nhà cung cấp', category: 'Rau củ, trái cây', contactName: 'Võ Đức Thắng', phone: '0903 222 789', email: 'thang@dalatxanh.vn', contractUntil: '2027-03-31', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] },
  { id: 3, name: 'Đại lý Minh Phát', type: 'Nhà cung cấp', category: 'Đồ khô, gia vị, sốt', contactName: 'Trần Văn Phát', phone: '0987 111 456', email: 'sales@minhphat.com.vn', contractUntil: '2026-12-31', status: 'Đang hợp tác', branches: ['MAIN', 'CG'] },
  { id: 4, name: 'Bún Phú Đô', type: 'Nhà cung cấp', category: 'Bún, bánh phở tươi', contactName: 'Đỗ Thị Hoa', phone: '0936 789 012', email: 'hoa.bunphudo@gmail.com', contractUntil: '2026-11-30', status: 'Đang hợp tác', branches: ['MAIN', 'HK'] },
  { id: 5, name: 'Cà phê Mộc Tây Nguyên', type: 'Nhà cung cấp', category: 'Cà phê rang xay', contactName: 'Y Bhăm Niê', phone: '0905 678 345', email: 'order@mocTN.vn', contractUntil: '2027-01-15', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] },
  { id: 6, name: 'Trà Thái Nguyên Tân Cương', type: 'Nhà cung cấp', category: 'Trà', contactName: 'Hoàng Văn Sơn', phone: '0974 456 123', email: 'son@tracuong.vn', contractUntil: '2026-09-30', status: 'Tạm dừng', branches: ['MAIN'] },
  { id: 7, name: 'GrabFood', type: 'Đối tác', category: 'Giao đồ ăn', contactName: 'Phòng đối tác nhà hàng', phone: '1900 2097', email: 'merchant.vn@grab.com', contractUntil: '2027-12-31', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] },
  { id: 8, name: 'ShopeeFood', type: 'Đối tác', category: 'Giao đồ ăn', contactName: 'Bộ phận merchant', phone: '1900 1221', email: 'merchant@shopeefood.vn', contractUntil: '2027-08-31', status: 'Đang hợp tác', branches: ['CG', 'HK'] },
  { id: 9, name: 'VNPAY', type: 'Đối tác', category: 'Thanh toán QR', contactName: 'Phạm Hải Yến', phone: '1900 5555 77', email: 'yen.ph@vnpay.vn', contractUntil: '2028-02-28', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] },
  { id: 10, name: 'Vệ sinh công nghiệp Sao Việt', type: 'Đối tác', category: 'Vệ sinh, diệt côn trùng', contactName: 'Lý Minh Tuấn', phone: '0868 909 303', email: 'tuan@saoviet.vn', contractUntil: '2026-12-15', status: 'Đang hợp tác', branches: ['MAIN', 'CG', 'HK'] }
];

export const demoEmployees: Employee[] = [
  { id: 1, username: 'manager', name: 'Trần Minh Anh', role: 'Manager', branchId: 1, phone: '0912 000 111', email: 'minhanh@selfrestaurant.vn', shift: 'Hành chính 08:00 – 17:00', joinedAt: '2021-03-15', status: 'Đang làm' },
  { id: 2, username: 'cashier', name: 'Nguyễn Thu Trang', role: 'Cashier', branchId: 1, phone: '0934 222 333', email: 'trang.nt@selfrestaurant.vn', shift: 'Ca sáng 07:00 – 15:00', joinedAt: '2022-07-01', status: 'Đang làm' },
  { id: 3, username: 'kitchen', name: 'Nguyễn Văn Hùng', role: 'Kitchen', branchId: 1, phone: '0905 444 555', email: 'hung.nv@selfrestaurant.vn', shift: 'Ca sáng 07:00 – 15:00', joinedAt: '2021-05-20', status: 'Đang làm' },
  { id: 4, username: 'bep.lan', name: 'Đặng Thị Lan', role: 'Kitchen', branchId: 1, phone: '0977 121 212', email: 'lan.dt@selfrestaurant.vn', shift: 'Ca chiều 14:00 – 22:00', joinedAt: '2023-01-09', status: 'Đang làm' },
  { id: 5, username: 'thungan.khoa', name: 'Bùi Đăng Khoa', role: 'Cashier', branchId: 1, phone: '0939 343 434', email: 'khoa.bd@selfrestaurant.vn', shift: 'Ca chiều 14:00 – 22:00', joinedAt: '2024-02-19', status: 'Nghỉ phép' },
  { id: 6, username: 'ql.ha', name: 'Lê Thu Hà', role: 'Manager', branchId: 2, phone: '0913 565 656', email: 'ha.lt@selfrestaurant.vn', shift: 'Hành chính 08:00 – 17:00', joinedAt: '2023-04-03', status: 'Đang làm' },
  { id: 7, username: 'bep.tuan', name: 'Hoàng Anh Tuấn', role: 'Kitchen', branchId: 2, phone: '0966 787 878', email: 'tuan.ha@selfrestaurant.vn', shift: 'Ca sáng 09:00 – 16:00', joinedAt: '2023-04-10', status: 'Đang làm' },
  { id: 8, username: 'thungan.my', name: 'Phan Thảo My', role: 'Cashier', branchId: 2, phone: '0948 989 090', email: 'my.pt@selfrestaurant.vn', shift: 'Ca chiều 15:00 – 22:30', joinedAt: '2024-06-01', status: 'Đang làm' },
  { id: 9, username: 'ql.bao', name: 'Phạm Quốc Bảo', role: 'Manager', branchId: 3, phone: '0903 131 313', email: 'bao.pq@selfrestaurant.vn', shift: 'Hành chính 08:00 – 17:00', joinedAt: '2024-01-22', status: 'Đang làm' },
  { id: 10, username: 'bep.son', name: 'Vũ Thanh Sơn', role: 'Kitchen', branchId: 3, phone: '0985 242 424', email: 'son.vt@selfrestaurant.vn', shift: 'Ca chiều 15:00 – 23:00', joinedAt: '2024-02-05', status: 'Đang làm' },
  { id: 11, username: 'thungan.vy', name: 'Đỗ Tường Vy', role: 'Cashier', branchId: 3, phone: '0919 353 535', email: 'vy.dt@selfrestaurant.vn', shift: 'Ca sáng 08:00 – 15:00', joinedAt: '2024-03-11', status: 'Đang làm' }
];

export const ingredientStock = (item: Ingredient) => Math.round((item.openingStock + item.received - item.used) * 100) / 100;
export const branchById = (id: number) => demoBranches.find((branch) => branch.id === id);
