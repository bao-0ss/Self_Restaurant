<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import { getCurrentOrders } from '#lib/api';
  import { demoSession } from '#lib/demo';
  import type { DiningSession, OrderStatus } from '#lib/types';
  import { money, timeAgo } from '#lib/utils';

  let table = $derived(page.params.tableCode || 'A01');
  let session: DiningSession = $state(demoSession('A01'));
  let loaded = $state(false);
  const statusLabel: Record<OrderStatus, string> = {
    Submitted: 'Đã nhận',
    Preparing: 'Đang làm',
    Ready: 'Sẵn sàng',
    Served: 'Đã phục vụ',
    Cancelled: 'Đã hủy'
  };
  const statusTone: Record<OrderStatus, string> = {
    Submitted: 'orders-status--submitted',
    Preparing: 'orders-status--preparing',
    Ready: 'orders-status--ready',
    Served: 'orders-status--served',
    Cancelled: 'orders-status--cancelled'
  };

  $effect(() => {
    if (!loaded) {
      loaded = true;
      getCurrentOrders(table).then((x) => session = x);
      const timer = setInterval(() => getCurrentOrders(table).then((x) => session = x), 5000);
      return () => clearInterval(timer);
    }
  });
</script>

<header class="mb-4 mb-md-5">
  <div class="eyebrow">Bàn {table}</div>
  <h1 class="display-6 fw-bold text-navy mt-1 mb-0">Đơn hàng của bạn</h1>
  <p class="text-muted text-small mb-0 mt-2">Bếp sẽ cập nhật trạng thái món theo thời gian thực.</p>
</header>

{#each session.orders as order (order.id)}
  <section class="card orders-card p-3 p-md-4 mb-4">
    <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
      <div>
        <div class="orders-code text-tiny fw-bold text-subtle text-uppercase">{order.code}</div>
        <div class="text-small text-muted mt-1">{timeAgo(order.createdAt)}</div>
      </div>
      <span class="badge rounded-pill px-3 py-2 text-caption fw-bold {statusTone[order.status]}">{statusLabel[order.status]}</span>
    </div>

    <div class="orders-items d-flex flex-column gap-3 border-top border-dashed mt-4 pt-3">
      {#each order.items as item (item.id)}
        <div class="d-flex align-items-center justify-content-between gap-3 text-small">
          <div class="d-flex align-items-center gap-3 min-w-0">
            <span class="orders-item__quantity d-grid flex-shrink-0 rounded-3 bg-warning-subtle text-brand text-caption fw-bold">{item.quantity}</span>
            <span class="text-truncate">{item.name}</span>
          </div>
          <span class="badge rounded-pill px-2 py-1 text-tiny fw-bold flex-shrink-0 {statusTone[item.status]}">{statusLabel[item.status]}</span>
        </div>
      {/each}
    </div>

    <div class="d-flex justify-content-between border-top mt-4 pt-3 fw-bold">
      <span>Tổng đơn</span>
      <span class="text-brand">{money(order.total)}</span>
    </div>
  </section>
{:else}
  <section class="card orders-empty border-dashed text-center p-5">
    <div class="display-5">🍽️</div>
    <p class="fw-bold mb-0 mt-3">Bạn chưa có đơn nào</p>
  </section>
{/each}

<a href={resolve('/kiosk/[tableCode]/menu', { tableCode: table })} class="btn btn-primary w-100 py-2 fw-bold">Gọi thêm món</a>

<style>
  .orders-card {
    background: #fff;
  }

  .orders-code {
    letter-spacing: 0.12em;
  }

  .orders-item__quantity {
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
  }

  .orders-status--submitted {
    background: #f1f5f9;
    color: #475569;
  }

  .orders-status--preparing {
    background: #fff0e9;
    color: var(--brand-dark);
  }

  .orders-status--ready {
    background: #dcfce7;
    color: #15803d;
  }

  .orders-status--served {
    background: #dbeafe;
    color: #1d4ed8;
  }

  .orders-status--cancelled {
    background: #fee2e2;
    color: #dc2626;
  }
</style>
