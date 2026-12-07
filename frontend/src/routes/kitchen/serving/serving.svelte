<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getKitchenOrders, getMenu } from '#lib/api';
  import { demoKitchenOrders, demoMenu } from '#lib/demo';
  import type { KitchenOrder, MenuItem, OrderStatus } from '#lib/types';
  import { formatTime, money, timeAgo } from '#lib/utils';

  interface ServingRow {
    key: string;
    name: string;
    submitted: number;
    preparing: number;
    ready: number;
    tables: string[];
    oldest: string;
    menu?: MenuItem;
  }

  let orders: KitchenOrder[] = $state(demoKitchenOrders);
  let menu: MenuItem[] = $state(demoMenu);
  let usingDemo = $state(false);
  let updatedAt = $state(new Date());

  async function load() {
    const [ordersResult, menuResult] = await Promise.allSettled([getKitchenOrders(), getMenu()]);
    if (ordersResult.status === 'fulfilled') orders = ordersResult.value;
    if (menuResult.status === 'fulfilled') menu = menuResult.value;
    usingDemo = ordersResult.status === 'rejected';
    updatedAt = new Date();
  }

  $effect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  });

  const counted: OrderStatus[] = ['Submitted', 'Preparing', 'Ready'];

  // One row per dish, summing every order line that still has to reach a table.
  let rows = $derived.by(() => {
    const byDish: Record<string, ServingRow> = {};
    for (const order of orders) {
      for (const item of order.items) {
        if (!counted.includes(item.status)) continue;
        const key = item.menuItemId ? String(item.menuItemId) : item.name;
        const row = byDish[key] ??= { key, name: item.name, submitted: 0, preparing: 0, ready: 0, tables: [], oldest: order.createdAt, menu: menu.find((entry) => entry.id === item.menuItemId) };
        if (item.status === 'Submitted') row.submitted += item.quantity;
        if (item.status === 'Preparing') row.preparing += item.quantity;
        if (item.status === 'Ready') row.ready += item.quantity;
        if (order.tableCode !== '—' && !row.tables.includes(order.tableCode)) row.tables.push(order.tableCode);
        if (order.createdAt < row.oldest) row.oldest = order.createdAt;
      }
    }
    return Object.values(byDish).sort((a, b) => (b.submitted + b.preparing) - (a.submitted + a.preparing) || a.oldest.localeCompare(b.oldest));
  });

  let totals = $derived(rows.reduce((sum, row) => ({ submitted: sum.submitted + row.submitted, preparing: sum.preparing + row.preparing, ready: sum.ready + row.ready }), { submitted: 0, preparing: 0, ready: 0 }));
</script>

<AppShell title="Món cần phục vụ" subtitle="Thông tin món ăn và số lượng còn phải chuẩn bị, mang ra bàn">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Bếp</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Số lượng cần phục vụ</h1>
    </div>
    <div class="d-flex align-items-center gap-2 text-caption text-subtle">
      {#if usingDemo}<span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo</span>{/if}
      <span>Tự cập nhật mỗi 5 giây · {formatTime(updatedAt.toISOString())}</span>
    </div>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Món khác nhau" value={String(rows.length)} icon="▦" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Chờ làm" value={String(totals.submitted)} icon="◷" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đang chế biến" value={String(totals.preparing)} icon="🔥" tone="purple" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Sẵn sàng mang ra" value={String(totals.ready)} icon="✓" tone="green" /></div>
  </div>

  <section class="card">
    <div class="table-responsive">
      <table class="table align-middle mb-0 text-small">
        <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Món ăn</th><th class="text-center">Tổng cần phục vụ</th><th class="text-center">Chờ làm</th><th class="text-center">Đang làm</th><th class="text-center">Sẵn sàng</th><th>Bàn</th><th class="text-end pe-4">Menu hôm nay</th></tr></thead>
        <tbody>
          {#each rows as row (row.key)}
            {@const total = row.submitted + row.preparing + row.ready}
            <tr>
              <td class="ps-4">
                <div class="fw-bold">{row.name}</div>
                <div class="text-caption text-subtle">{row.menu ? `${row.menu.category} · ${money(row.menu.price)}` : 'Không có trong menu hôm nay'} · đơn sớm nhất {timeAgo(row.oldest)}</div>
              </td>
              <td class="text-center"><span class="serving-total d-inline-grid rounded-3 fw-bold">{total}</span></td>
              <td class="text-center">{#if row.submitted}<span class="badge rounded-pill bg-warning-subtle text-warning-emphasis px-3 py-2">{row.submitted}</span>{:else}<span class="text-subtle">—</span>{/if}</td>
              <td class="text-center">{#if row.preparing}<span class="badge rounded-pill bg-primary-subtle text-primary-emphasis px-3 py-2">{row.preparing}</span>{:else}<span class="text-subtle">—</span>{/if}</td>
              <td class="text-center">{#if row.ready}<span class="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2">{row.ready}</span>{:else}<span class="text-subtle">—</span>{/if}</td>
              <td>{#if row.tables.length}<div class="d-flex flex-wrap gap-1">{#each row.tables as table (table)}<span class="badge badge-brand rounded-pill">{table}</span>{/each}</div>{:else}<span class="text-subtle">—</span>{/if}</td>
              <td class="text-end pe-4">{#if row.menu}<span class="fw-semibold" class:text-danger={(row.menu.remaining ?? 0) < total}>Còn {row.menu.remaining ?? 0}</span>{:else}<span class="text-subtle">—</span>{/if}</td>
            </tr>
          {:else}
            <tr><td colspan="7" class="text-center text-muted py-5"><div class="display-6">✓</div><div class="mt-2 fw-bold">Không còn món nào cần phục vụ</div></td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
</AppShell>

<style>
  .serving-total {
    place-items: center;
    min-width: 2.25rem;
    height: 2.25rem;
    padding: 0 0.5rem;
    background: var(--navy);
    color: #fff;
  }
</style>
