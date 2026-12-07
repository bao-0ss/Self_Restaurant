<script lang="ts">
  import { resolve } from '$app/paths';
  import AppShell from '#lib/components/AppShell.svelte';
  import { page } from '$app/state';
  import { getBill, payBill } from '#lib/api';
  import { demoSession } from '#lib/demo';
  import type { DiningSession } from '#lib/types';
  import { money } from '#lib/utils';

  let table = $derived(page.url.searchParams.get('table') || 'A01');
  let session: DiningSession = $state(demoSession('A01'));
  let amount = $state('');
  let member = $state('');
  let paid = $state(false);
  let loading = $state(false);
  let error = $state('');

  $effect(() => {
    getBill(table).then((x) => session = x).catch((e) => error = e instanceof Error ? e.message : 'Không thể tải hóa đơn');
  });

  let change = $derived(Math.max(0, (Number(amount) || 0) - session.total));

  async function confirm() {
    if (Number(amount) < session.total) return;
    loading = true;
    error = '';
    try {
      await payBill(table, Number(amount), 'Cash', member || undefined);
      paid = true;
    } catch (e) {
      error = e instanceof Error ? e.message : 'Thanh toán thất bại';
    } finally {
      loading = false;
    }
  }
</script>

<AppShell title="Thanh toán" subtitle="Hoàn tất giao dịch và đóng phiên bàn">
  <div class="checkout-content mx-auto">
    {#if error}<div class="alert alert-danger mt-4 py-3 small fw-semibold" role="alert">{error}</div>{/if}
    <a href={resolve('/cashier')} class="back-link d-inline-block mt-2 text-small fw-bold text-subtle">← Quay lại danh sách bàn</a>

    {#if paid}
      <div class="success-card card mt-4 border-success-subtle bg-success-subtle p-4 p-md-5 text-center">
        <div class="display-1 text-success">✓</div>
        <h1 class="h3 mt-3 mb-0 fw-bold text-success-emphasis">Thanh toán thành công</h1>
        <p class="mt-2 mb-0 text-small text-success-emphasis">Bàn {table} đã được đóng phiên.</p>
        <button class="btn btn-secondary mt-4 px-4 py-3 text-small fw-bold" onclick={() => paid = false}>Thanh toán bàn khác</button>
      </div>
    {:else}
      <div class="row g-4 mt-2">
        <div class="col-md">
          <div class="card h-100">
            <div class="card-body p-4">
              <div class="d-flex align-items-center justify-content-between gap-3">
                <div>
                  <div class="text-caption fw-bold text-uppercase text-subtle">Hóa đơn</div>
                  <h1 class="h3 mt-1 mb-0 fw-bold">Bàn {table}</h1>
                </div>
                <span class="badge rounded-pill bg-warning-subtle px-3 py-2 text-warning-emphasis">Chưa thu</span>
              </div>

              <div class="invoice-items mt-4 d-flex flex-column gap-3 border-top border-dashed pt-4">
                {#each session.orders as order (order.id)}
                  {#each order.items as item (item.id)}
                    <div class="d-flex justify-content-between text-small"><span>{item.quantity} × {item.name}</span><span class="fw-semibold">{money(item.price * item.quantity)}</span></div>
                  {/each}
                {/each}
              </div>

              <div class="mt-4 d-flex flex-column gap-2 border-top pt-4 text-small">
                <div class="d-flex justify-content-between text-muted"><span>Tạm tính</span><span>{money(session.subtotal)}</span></div>
                <div class="d-flex justify-content-between text-muted"><span>Phí phục vụ</span><span>{money(session.serviceCharge)}</span></div>
                <div class="d-flex justify-content-between mt-2 h5 mb-0 fw-bold"><span>Tổng cộng</span><span class="text-brand">{money(session.total)}</span></div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-auto payment-column">
          <div class="card">
            <div class="card-body p-4">
              <h2 class="h5 mb-0 fw-bold">Nhận thanh toán</h2>
              <label class="form-label mt-4 text-small fw-bold" for="amount">Tiền khách đưa</label>
              <input id="amount" bind:value={amount} type="number" class="form-control form-control-lg payment-amount fw-bold" placeholder="0" />

              <label class="form-label mt-3 mb-0 text-small fw-bold" for="member">Mã thành viên <span class="fw-normal text-subtle">(không bắt buộc)</span></label>
              <input id="member" bind:value={member} class="form-control mt-2" placeholder="MEMBER001" />

              <div class="change-display mt-4 d-flex justify-content-between rounded-3 bg-light p-3 text-small"><span>Tiền thừa</span><b class="text-success">{money(change)}</b></div>
              <button disabled={loading || Number(amount) < session.total} class="btn btn-primary mt-4 w-100 py-3 text-small fw-bold" onclick={confirm}>{loading ? 'Đang xử lý…' : 'Xác nhận thanh toán'}</button>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</AppShell>

<style>
  .checkout-content {
    max-width: 64rem;
  }

  .payment-column {
    width: 21.875rem;
    max-width: 100%;
  }

  .payment-amount {
    font-size: 1.125rem;
  }

  .back-link:hover {
    color: var(--brand-dark) !important;
  }
</style>
