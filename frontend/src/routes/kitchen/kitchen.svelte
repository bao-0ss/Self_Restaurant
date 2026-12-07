<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import { getKitchenOrders, updateOrderItemStatus } from '#lib/api';
  import { demoKitchenOrders } from '#lib/demo';
  import type { KitchenOrder, OrderStatus } from '#lib/types';
  import { timeAgo } from '#lib/utils';

  let orders: KitchenOrder[] = $state(demoKitchenOrders);
  let filter = $state<'all' | OrderStatus>('all');
  let loaded = $state(false);

  $effect(() => {
    if (!loaded) {
      loaded = true;
      getKitchenOrders().then((x) => orders = x);
      const timer = setInterval(() => getKitchenOrders().then((x) => orders = x), 5000);
      return () => clearInterval(timer);
    }
  });

  const nextStatus = (status: OrderStatus): OrderStatus => status === 'Submitted' ? 'Preparing' : status === 'Preparing' ? 'Ready' : 'Served';

  async function advance(order: KitchenOrder, itemId: number) {
    const item = order.items.find((x) => x.id === itemId);
    if (!item) return;
    item.status = nextStatus(item.status);
    orders = orders;
    await updateOrderItemStatus(itemId, item.status);
  }

  let visible = $derived(filter === 'all' ? orders : orders.filter((order) => order.items.some((item) => item.status === filter)));

  const tone: Record<OrderStatus, string> = {
    Submitted: 'border-warning-subtle bg-warning-subtle',
    Preparing: 'border-primary-subtle bg-primary-subtle',
    Ready: 'border-success-subtle bg-success-subtle',
    Served: 'border-secondary-subtle bg-secondary-subtle',
    Cancelled: 'border-danger-subtle bg-danger-subtle'
  };

  const label: Record<OrderStatus, string> = {
    Submitted: 'Chờ nhận',
    Preparing: 'Đang chế biến',
    Ready: 'Sẵn sàng',
    Served: 'Đã phục vụ',
    Cancelled: 'Đã hủy'
  };
</script>

<AppShell title="Bếp" subtitle="Theo dõi và xử lý món theo thời gian thực">
  <div class="mb-5 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Hàng đợi món</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Bếp hôm nay</h1>
    </div>
    <div class="kitchen-filters d-flex gap-2 overflow-auto">
      {#each [['all', 'Tất cả'], ['Submitted', 'Mới'], ['Preparing', 'Đang làm'], ['Ready', 'Sẵn sàng']] as item (item[0])}
        <button class="btn btn-sm text-nowrap fw-bold {filter === item[0] ? 'btn-secondary' : 'btn-light border'}" onclick={() => filter = item[0] as typeof filter}>{item[1]}</button>
      {/each}
    </div>
  </div>

  <div class="row g-4">
    {#each visible as order (order.id)}
      <article class="col-12 col-md-6 col-xl-4">
        <div class="card h-100 overflow-hidden">
          <div class="card-header d-flex align-items-center justify-content-between gap-3 bg-white p-4">
            <div>
              <div class="h5 mb-1 fw-bold">{order.code}</div>
              <div class="text-caption text-subtle">Bàn {order.tableCode} · {timeAgo(order.createdAt)}</div>
            </div>
            <span class="badge badge-brand rounded-pill px-3 py-2">{order.items.length} món</span>
          </div>
          <div class="card-body d-flex flex-column gap-3 p-4">
            {#each order.items as item (item.id)}
              <div class="kitchen-item rounded-3 border p-3 {tone[item.status]}">
                <div class="d-flex align-items-start justify-content-between gap-3">
                  <div>
                    <div class="fw-bold">{item.name}</div>
                    <div class="mt-1 text-caption text-muted">Số lượng: <b>{item.quantity}</b></div>
                  </div>
                  <span class="text-tiny fw-bold">{label[item.status]}</span>
                </div>
                {#if item.status !== 'Ready' && item.status !== 'Served'}
                  <button class="btn btn-light kitchen-action mt-3 w-100 py-2 text-small fw-bold text-navy shadow-sm" onclick={() => advance(order, item.id)}>{item.status === 'Submitted' ? 'Bắt đầu làm' : 'Đánh dấu sẵn sàng'} →</button>
                {/if}
              </div>
            {/each}
          </div>
        </div>
      </article>
    {:else}
      <div class="col-12">
        <div class="empty-kitchen card border-dashed bg-white p-5 text-center">
          <div class="display-6">✓</div>
          <div class="mt-3 fw-bold">Không có món trong hàng đợi</div>
        </div>
      </div>
    {/each}
  </div>
</AppShell>

<style>
  .kitchen-filters {
    max-width: 100%;
    padding-bottom: 0.125rem;
  }

  .kitchen-item {
    border-color: transparent !important;
  }

  .kitchen-action {
    background-color: rgba(255, 255, 255, 0.8);
    border-color: rgba(255, 255, 255, 0.8);
  }

  .empty-kitchen {
    border-color: var(--subtle);
  }
</style>
