<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getDailyReport } from '#lib/api';
  import { demoReport } from '#lib/demo';
  import type { DailyReport } from '#lib/types';
  import { money } from '#lib/utils';

  let report: DailyReport = $state(demoReport);
  let date = $state(new Date().toISOString().slice(0, 10));
  let loaded = $state(false);

  $effect(() => {
    if (!loaded) {
      loaded = true;
      getDailyReport(date).then((x) => report = x);
    }
  });

  let maxRevenue = $derived(Math.max(...report.hourly.map((x) => x.revenue)));
</script>

<AppShell title="Báo cáo" subtitle="Hiệu quả kinh doanh theo ngày">
  <div class="mb-5 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Tổng quan</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Báo cáo doanh thu</h1>
    </div>
    <label class="report-date surface d-flex align-items-center gap-3 px-3 py-2 text-small fw-semibold" for="report-date">
      <span class="text-muted">Ngày</span>
      <input id="report-date" type="date" bind:value={date} class="form-control form-control-sm report-date-input" />
    </label>
  </div>

  <div class="row g-3">
    <div class="col-12 col-sm-6 col-lg-3"><StatCard label="Doanh thu hôm nay" value={money(report.revenue)} note="+12.5%" icon="₫" tone="orange" /></div>
    <div class="col-12 col-sm-6 col-lg-3"><StatCard label="Đơn hàng" value={report.orders.toLocaleString('vi-VN')} note="+8.2%" icon="▤" tone="blue" /></div>
    <div class="col-12 col-sm-6 col-lg-3"><StatCard label="Lượt khách" value={report.guests.toLocaleString('vi-VN')} note="+6.4%" icon="♙" tone="green" /></div>
    <div class="col-12 col-sm-6 col-lg-3"><StatCard label="Giá trị đơn trung bình" value={money(report.averageOrder)} icon="↗" tone="purple" /></div>
  </div>

  <div class="row g-4 mt-2">
    <div class="col-xl-7">
      <section class="card h-100">
        <div class="card-body p-4">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <div>
              <h2 class="h5 mb-0 fw-bold">Doanh thu theo giờ</h2>
              <p class="mt-1 mb-0 text-caption text-subtle">Phân bổ doanh thu trong ngày</p>
            </div>
            <span class="badge badge-brand rounded-3 px-3 py-2">Hôm nay</span>
          </div>

          <div class="revenue-chart mt-4 d-flex align-items-end gap-2 gap-sm-3">
            {#each report.hourly as point (point.hour)}
              <div class="chart-point d-flex h-100 flex-grow-1 flex-column justify-content-end gap-2">
                <div class="chart-bar position-relative w-100 rounded-top" style="height: {Math.max(8, point.revenue / maxRevenue * 100)}%">
                  <span class="chart-tooltip position-absolute rounded px-2 py-1 text-tiny fw-bold">{money(point.revenue)}</span>
                </div>
                <span class="chart-hour text-center text-tiny fw-semibold text-subtle">{point.hour}</span>
              </div>
            {/each}
          </div>
        </div>
      </section>
    </div>

    <div class="col-xl-5">
      <section class="card h-100">
        <div class="card-body p-4">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <div>
              <h2 class="h5 mb-0 fw-bold">Món bán chạy</h2>
              <p class="mt-1 mb-0 text-caption text-subtle">Theo số lượng đã bán</p>
            </div>
            <span class="text-small fw-bold text-brand">Chi tiết →</span>
          </div>

          <div class="mt-4 d-flex flex-column gap-4">
            {#each report.topItems as item, index (index)}
              <div class="d-flex align-items-center gap-3">
                <span class="rank-badge {index === 0 ? 'rank-primary' : 'rank-neutral'} text-caption fw-bold">0{index + 1}</span>
                <div class="min-w-0 flex-grow-1">
                  <div class="text-truncate text-small fw-bold">{item.name}</div>
                  <div class="progress item-progress mt-2"><div class="progress-bar bg-primary" style="width: {Math.max(18, item.quantity / report.topItems[0].quantity * 100)}%"></div></div>
                </div>
                <div class="text-end"><div class="text-small fw-bold">{item.quantity}</div><div class="text-tiny text-subtle">món</div></div>
              </div>
            {/each}
          </div>
        </div>
      </section>
    </div>
  </div>
</AppShell>

<style>
  .report-date {
    min-width: 12rem;
  }

  .report-date-input {
    width: auto;
    min-width: 8rem;
    border: 0;
    padding-right: 0;
    padding-left: 0;
    background-color: transparent;
  }

  .revenue-chart {
    height: 14rem;
  }

  .chart-bar {
    min-height: 0.5rem;
    background-color: #fbd1c2;
    transition: background-color 150ms ease;
  }

  .chart-bar:hover {
    background-color: var(--brand) !important;
  }

  .chart-tooltip {
    top: -1.75rem;
    left: 50%;
    color: #fff;
    background-color: var(--navy);
    white-space: nowrap;
    opacity: 0;
    pointer-events: none;
    transform: translateX(-50%);
    transition: opacity 150ms ease;
  }

  .chart-bar:hover .chart-tooltip {
    opacity: 1;
  }

  .rank-badge {
    display: inline-flex;
    flex: 0 0 auto;
    width: 2rem;
    height: 2rem;
    align-items: center;
    justify-content: center;
    border-radius: 0.5rem;
  }

  .rank-primary {
    color: var(--brand-dark);
    background-color: #fff0e9;
  }

  .rank-neutral {
    color: var(--muted);
    background-color: #f1f5f9;
  }

  .item-progress {
    height: 0.375rem;
  }
</style>
