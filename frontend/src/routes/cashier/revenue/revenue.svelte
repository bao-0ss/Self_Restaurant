<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getDailyReport, getMonthlyReport } from '#lib/api';
  import { demoReport } from '#lib/demo';
  import { demoMonthlyReport } from '#lib/staff-demo';
  import type { DailyReport, MonthlyReport } from '#lib/types';
  import { formatDate, isoDate, isoMonth, money } from '#lib/utils';

  let tab = $state<'day' | 'month'>('day');
  let date = $state(isoDate());
  let month = $state(isoMonth());
  let daily: DailyReport = $state(demoReport);
  let monthly: MonthlyReport = $state(demoMonthlyReport(isoMonth()));
  let dailyDemo = $state(false);
  let monthlyDemo = $state(false);

  $effect(() => {
    const target = date;
    getDailyReport(target)
      .then((report) => { daily = report; dailyDemo = false; })
      .catch(() => { daily = { ...demoReport, date: target }; dailyDemo = true; });
  });

  $effect(() => {
    const target = month;
    if (!/^\d{4}-\d{2}$/.test(target)) return;
    getMonthlyReport(target)
      .then((report) => { monthly = report; monthlyDemo = false; })
      .catch(() => { monthly = demoMonthlyReport(target); monthlyDemo = true; });
  });

  let activeDays = $derived(monthly.days.filter((day) => day.orders > 0));
  let bestDay = $derived(activeDays.reduce<MonthlyReport['days'][number] | null>((best, day) => !best || day.revenue > best.revenue ? day : best, null));
  let maxDayRevenue = $derived(Math.max(1, ...monthly.days.map((day) => day.revenue)));
  let averagePerDay = $derived(activeDays.length ? monthly.revenue / activeDays.length : 0);
  let maxItemRevenue = $derived(Math.max(1, ...daily.topItems.map((item) => item.revenue)));
</script>

<AppShell title="Doanh thu" subtitle="Doanh thu của chi nhánh theo ngày và theo tháng">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Thu ngân</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Báo cáo doanh thu</h1>
    </div>
    <div class="d-flex flex-wrap align-items-center gap-2">
      <div class="btn-group" role="group" aria-label="Chọn kỳ báo cáo">
        <button type="button" class="btn btn-sm fw-bold px-3 {tab === 'day' ? 'btn-secondary' : 'btn-light border'}" onclick={() => tab = 'day'}>Theo ngày</button>
        <button type="button" class="btn btn-sm fw-bold px-3 {tab === 'month' ? 'btn-secondary' : 'btn-light border'}" onclick={() => tab = 'month'}>Theo tháng</button>
      </div>
      {#if tab === 'day'}
        <label class="surface d-flex align-items-center gap-2 px-3 py-1 text-small fw-semibold" for="revenue-date"><span class="text-muted">Ngày</span><input id="revenue-date" type="date" bind:value={date} max={isoDate()} class="form-control form-control-sm border-0 bg-transparent px-0 period-input" /></label>
      {:else}
        <label class="surface d-flex align-items-center gap-2 px-3 py-1 text-small fw-semibold" for="revenue-month"><span class="text-muted">Tháng</span><input id="revenue-month" type="month" bind:value={month} max={isoMonth()} class="form-control form-control-sm border-0 bg-transparent px-0 period-input" /></label>
      {/if}
    </div>
  </div>

  {#if tab === 'day'}
    {#if dailyDemo}<div class="mb-3"><span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · không kết nối được API</span></div>{/if}
    <div class="row g-3">
      <div class="col-6 col-lg-3"><StatCard label="Doanh thu trong ngày" value={money(daily.revenue)} icon="₫" tone="orange" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Hóa đơn đã thanh toán" value={daily.orders.toLocaleString('vi-VN')} icon="▤" tone="blue" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Món đã bán" value={daily.guests.toLocaleString('vi-VN')} icon="◎" tone="green" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Giá trị TB / hóa đơn" value={money(daily.averageOrder)} icon="↗" tone="purple" /></div>
    </div>

    <section class="card mt-4">
      <div class="card-body p-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            <h2 class="h5 mb-0 fw-bold">Món bán ra ngày {formatDate(daily.date)}</h2>
            <p class="mt-1 mb-0 text-caption text-subtle">Theo doanh thu từ các hóa đơn đã thanh toán</p>
          </div>
        </div>
        {#if daily.topItems.length}
          <div class="table-responsive mt-3">
            <table class="table align-middle mb-0 text-small">
              <thead><tr class="text-caption text-subtle text-uppercase"><th>Món</th><th class="text-end">Số lượng</th><th class="text-end">Doanh thu</th><th class="d-none d-md-table-cell revenue-bar-col">Tỷ trọng</th></tr></thead>
              <tbody>
                {#each daily.topItems as item (item.name)}
                  <tr>
                    <td class="fw-semibold">{item.name}</td>
                    <td class="text-end">{item.quantity}</td>
                    <td class="text-end fw-bold text-navy">{money(item.revenue)}</td>
                    <td class="d-none d-md-table-cell"><div class="progress revenue-progress"><div class="progress-bar bg-primary" style="width: {item.revenue / maxItemRevenue * 100}%"></div></div></td>
                  </tr>
                {/each}
              </tbody>
            </table>
          </div>
        {:else}
          <div class="mt-4 text-center text-muted small py-4">Chưa có hóa đơn nào được thanh toán trong ngày này.</div>
        {/if}
      </div>
    </section>
  {:else}
    {#if monthlyDemo}<div class="mb-3"><span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · không kết nối được API</span></div>{/if}
    <div class="row g-3">
      <div class="col-6 col-lg-3"><StatCard label="Doanh thu tháng {monthly.month}/{monthly.year}" value={money(monthly.revenue)} icon="₫" tone="orange" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Hóa đơn trong tháng" value={monthly.orders.toLocaleString('vi-VN')} icon="▤" tone="blue" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Trung bình / ngày có bán" value={money(averagePerDay)} icon="≈" tone="green" /></div>
      <div class="col-6 col-lg-3"><StatCard label={bestDay ? `Ngày cao nhất (${formatDate(bestDay.date)})` : 'Ngày cao nhất'} value={bestDay ? money(bestDay.revenue) : '—'} icon="★" tone="purple" /></div>
    </div>

    <section class="card mt-4">
      <div class="card-body p-4">
        <h2 class="h5 mb-0 fw-bold">Doanh thu theo ngày</h2>
        <p class="mt-1 mb-0 text-caption text-subtle">Rê chuột vào cột để xem chi tiết</p>
        <div class="month-chart mt-4 d-flex align-items-end">
          {#each monthly.days as day (day.date)}
            <div class="month-col d-flex h-100 flex-column justify-content-end align-items-center gap-1">
              <div class="month-bar w-100 rounded-top" class:empty={day.revenue === 0} style="height: {Math.max(2, day.revenue / maxDayRevenue * 100)}%" title="{formatDate(day.date)}: {money(day.revenue)} · {day.orders} hóa đơn"></div>
              <span class="month-label text-tiny text-subtle">{Number(day.date.slice(8))}</span>
            </div>
          {/each}
        </div>
      </div>
    </section>

    <section class="card mt-4">
      <div class="card-body p-4">
        <h2 class="h5 mb-3 fw-bold">Chi tiết từng ngày</h2>
        <div class="table-responsive month-table">
          <table class="table table-sm align-middle mb-0 text-small">
            <thead class="sticky-top bg-white"><tr class="text-caption text-subtle text-uppercase"><th>Ngày</th><th class="text-end">Hóa đơn</th><th class="text-end">Doanh thu</th></tr></thead>
            <tbody>
              {#each [...monthly.days].reverse().filter((day) => day.orders > 0) as day (day.date)}
                <tr><td>{formatDate(day.date)}</td><td class="text-end">{day.orders}</td><td class="text-end fw-bold text-navy">{money(day.revenue)}</td></tr>
              {:else}
                <tr><td colspan="3" class="text-center text-muted py-4">Chưa có doanh thu trong tháng này.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  {/if}
</AppShell>

<style>
  .period-input {
    width: auto;
    min-width: 8rem;
  }

  .revenue-bar-col {
    width: 30%;
  }

  .revenue-progress {
    height: 0.375rem;
  }

  .month-chart {
    height: 14rem;
    gap: 3px;
  }

  .month-col {
    flex: 1 1 0;
    min-width: 0;
  }

  .month-bar {
    background: #fbd1c2;
    transition: background-color 150ms ease;
  }

  .month-bar:hover {
    background: var(--brand);
  }

  .month-bar.empty {
    background: #e2e8f0;
  }

  .month-label {
    line-height: 1;
  }

  .month-table {
    max-height: 22rem;
  }

  @media (max-width: 767.98px) {
    .month-chart {
      height: 10rem;
      gap: 1px;
    }

    .month-col:nth-child(even) .month-label {
      visibility: hidden;
    }
  }
</style>
