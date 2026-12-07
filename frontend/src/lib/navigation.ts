import type { UserRole } from './types';

export const roleLabel: Record<UserRole, string> = {
  Kitchen: 'Đầu bếp',
  Cashier: 'Thu ngân',
  Manager: 'Giám đốc'
};

const accountSection = {
  title: 'Tài khoản',
  items: [
    { href: '/profile', label: 'Hồ sơ', icon: 'fa-regular fa-id-badge' },
    { href: '/settings', label: 'Cài đặt', icon: 'fa-solid fa-gear' }
  ]
} as const;

// The first item of the first section is the role's home page.
export const staffNav = {
  Cashier: [
    {
      title: 'Thu ngân',
      items: [
        { href: '/cashier/tables', label: 'Sơ đồ bàn', icon: 'fa-solid fa-chair' },
        { href: '/cashier', label: 'Thanh toán', icon: 'fa-solid fa-cash-register' },
        { href: '/cashier/revenue', label: 'Doanh thu', icon: 'fa-solid fa-chart-line' }
      ]
    },
    accountSection
  ],
  Kitchen: [
    {
      title: 'Bếp',
      items: [
        { href: '/kitchen', label: 'Hàng đợi', icon: 'fa-solid fa-fire-burner' },
        { href: '/kitchen/serving', label: 'Cần phục vụ', icon: 'fa-solid fa-bell-concierge' },
        { href: '/kitchen/inventory', label: 'Kho nguyên liệu', icon: 'fa-solid fa-boxes-stacked' },
        { href: '/kitchen/recipes', label: 'Công thức món', icon: 'fa-solid fa-book-open' },
        { href: '/kitchen/menu-today', label: 'Menu hôm nay', icon: 'fa-solid fa-utensils' }
      ]
    },
    accountSection
  ],
  Manager: [
    {
      title: 'Quản trị',
      items: [
        { href: '/admin/branches', label: 'Chi nhánh', icon: 'fa-solid fa-store' },
        { href: '/admin/partners', label: 'Đối tác', icon: 'fa-solid fa-handshake' },
        { href: '/admin/employees', label: 'Nhân viên', icon: 'fa-solid fa-users' },
        { href: '/reports', label: 'Báo cáo', icon: 'fa-solid fa-chart-pie' }
      ]
    },
    {
      title: 'Vận hành',
      items: [
        { href: '/cashier/tables', label: 'Sơ đồ bàn', icon: 'fa-solid fa-chair' },
        { href: '/cashier/revenue', label: 'Doanh thu', icon: 'fa-solid fa-chart-line' },
        { href: '/kitchen', label: 'Bếp', icon: 'fa-solid fa-fire-burner' },
        { href: '/kitchen/inventory', label: 'Kho nguyên liệu', icon: 'fa-solid fa-boxes-stacked' }
      ]
    },
    accountSection
  ]
} as const;

export type NavItem = (typeof staffNav)[UserRole][number]['items'][number];
export type StaffPath = NavItem['href'];

export const homeFor = (role: UserRole): StaffPath => staffNav[role][0].items[0].href;

export const navItemsFor = (role: UserRole): NavItem[] => staffNav[role].flatMap((section) => [...section.items]);

/** Finds the nav item a stored path refers to, so callers get a typed route back. */
export const findNavItem = (role: UserRole, href: string): NavItem | undefined =>
  navItemsFor(role).find((item) => item.href === href);
