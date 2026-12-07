<script lang="ts">
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import AppShell from '#lib/components/AppShell.svelte';
  import { getBill } from '#lib/api';
  import { demoSession } from '#lib/demo';
  import type { DiningSession } from '#lib/types';
  import { money } from '#lib/utils';

  // Opened from the table map as /cashier?table=A01: look the bill up straight away.
  const requestedTable = page.url.searchParams.get('table');
  let tableCode = $state(requestedTable || 'A01');
  let session: DiningSession = $state(demoSession('A01'));
  let searched = $state(false);
  let loading = $state(false);
  let error = $state('');

  async function search() {
    loading = true;
    error = '';
    try {
      session = await getBill(tableCode);
      searched = true;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Không thể tải hóa đơn';
    } finally {
      loading = false;
    }
  }

  if (requestedTable) search();
</script>

<AppShell title="Thu ngân" subtitle="Tra cứu bàn và xử lý thanh toán">
  <div class="row g-4 g-xl-5">
    {#if error}<div class="col-12"><div class="alert alert-danger mb-0 py-3 small fw-semibold" role="alert">{error}</div></div>{/if}

    <div class="col-xl">
      <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div>
          <div class="eyebrow mb-1">Bàn đang mở</div>
          <h1 class="h2 mb-0 fw-bold text-navy">Thanh toán</h1>
        </div>
        <a href={resolve('/cashier/checkout')} class="btn btn-secondary px-4 py-3 text-small fw-bold">Mở quầy checkout →</a>
      </div>

      <div class="card">
        <div class="card-body p-4">
          <div class="text-small fw-bold">Mã bàn</div>
          <div class="mt-3 d-flex gap-3">
            <input bind:value={tableCode} class="form-control min-w-0 flex-grow-1 text-uppercase fw-bold" placeholder="A01" />
            <button class="btn btn-primary px-4 py-3 text-small fw-bold" onclick={search}>{loading ? 'Đang tìm…' : 'Tra cứu'}</button>
          </div>
        </div>
      </div>

      {#if searched}
        <div class="card mt-4">
          <div class="card-body p-4">
            <div class="d-flex align-items-center justify-content-between gap-3">
              <div>
                <div class="h5 mb-1 fw-bold">Bàn {session.tableCode}</div>
                <div class="text-caption text-subtle">{session.orders.length} đơn · {session.guestCount} khách</div>
              </div>
              <span class="badge rounded-pill bg-warning-subtle px-3 py-2 text-warning-emphasis">Chưa thanh toán</span>
            </div>
            <div class="mt-4 d-flex flex-column gap-3 border-top border-dashed pt-3">
              {#each session.orders as order (order.id)}
                {#each order.items as item (item.id)}
                  <div class="d-flex justify-content-between text-small"><span>{item.quantity} × {item.name}</span><span class="fw-semibold">{money(item.price * item.quantity)}</span></div>
                {/each}
              {/each}
            </div>
          </div>
        </div>
      {/if}
    </div>

    <div class="col-xl-auto cashier-summary-column align-self-start">
      <div class="card cashier-summary-card">
        <div class="card-body p-4">
          <div class="text-caption fw-bold text-uppercase text-subtle">Tổng cần thu</div>
          <div class="mt-2 display-6 fw-bold text-navy">{money(session.total)}</div>
          <div class="mt-4 d-flex flex-column gap-2 text-small">
            <div class="d-flex justify-content-between text-muted"><span>Tạm tính</span><span>{money(session.subtotal)}</span></div>
            <div class="d-flex justify-content-between text-muted"><span>Phí phục vụ</span><span>{money(session.serviceCharge)}</span></div>
          </div>
          <a href={resolve(`/cashier/checkout?table=${encodeURIComponent(tableCode)}`)} class="btn btn-primary mt-4 w-100 py-3 text-small fw-bold">Tiến hành thanh toán</a>
        </div>
      </div>
    </div>
  </div>
</AppShell>

<style>
  .cashier-summary-column {
    width: 23.75rem;
    max-width: 100%;
  }

  .cashier-summary-card {
    position: sticky;
    top: 6rem;
  }

  @media (max-width: 1199.98px) {
    .cashier-summary-card {
      position: static;
    }
  }
</style>
