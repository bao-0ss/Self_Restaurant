<script lang="ts">
  import { page } from '$app/state';
  import { getKioskState } from '#lib/api';
  import { demoSession } from '#lib/demo';
  import type { DiningSession } from '#lib/types';
  import { money } from '#lib/utils';

  let table = $derived(page.params.tableCode || 'A01');
  let session: DiningSession = $state(demoSession('A01'));

  $effect(() => {
    getKioskState(table).then((x) => session = x);
  });
</script>

<header class="mb-4 mb-md-5">
  <div class="eyebrow">Bàn {table}</div>
  <h1 class="display-6 fw-bold text-navy mt-1 mb-0">Hóa đơn tạm tính</h1>
  <p class="text-muted text-small mb-0 mt-2">Vui lòng gọi nhân viên khi bạn muốn thanh toán.</p>
</header>

<section class="card bill-card mx-auto p-4 p-md-5">
  <div class="d-flex align-items-center justify-content-between gap-3 border-bottom pb-3">
    <div>
      <div class="bill-brand text-tiny fw-bold text-subtle text-uppercase">SELF RESTAURANT</div>
      <div class="text-navy fw-bold mt-1">Hóa đơn bàn {table}</div>
    </div>
    <span class="badge rounded-pill bill-status px-3 py-2 text-caption fw-bold flex-shrink-0">Chưa thanh toán</span>
  </div>

  <div class="bill-items d-flex flex-column gap-3 py-4">
    {#each session.orders as order (order.id)}
      {#each order.items as item (item.id)}
        <div class="d-flex justify-content-between gap-3 text-small">
          <span>{item.quantity} × {item.name}</span>
          <span class="fw-semibold text-nowrap">{money(item.price * item.quantity)}</span>
        </div>
      {/each}
    {/each}
  </div>

  <div class="bill-totals border-top border-dashed pt-3 text-small">
    <div class="d-flex justify-content-between text-muted"><span>Tạm tính</span><span>{money(session.subtotal)}</span></div>
    <div class="d-flex justify-content-between text-muted mt-2"><span>Phí phục vụ (5%)</span><span>{money(session.serviceCharge)}</span></div>
    <div class="d-flex justify-content-between pt-2 mt-1 text-navy fw-bold fs-5"><span>Tổng cộng</span><span class="text-brand">{money(session.total)}</span></div>
  </div>

  <div class="bill-note rounded-3 bg-light text-center text-muted text-caption p-3 mt-4">Thanh toán tại quầy thu ngân · Cảm ơn bạn đã dùng bữa tại Self!</div>
</section>

<style>
  .bill-card {
    max-width: 42rem;
  }

  .bill-brand {
    letter-spacing: 0.12em;
  }

  .bill-status {
    background: #fff7ed;
    color: #b45309;
  }

  .bill-items {
    min-height: 3rem;
  }
</style>
