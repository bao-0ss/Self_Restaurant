<script lang="ts">
  import { resolve } from '$app/paths';
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getBranches } from '#lib/api';
  import { demoBranches, demoEmployees } from '#lib/staff-demo';
  import type { BranchProfile } from '#lib/types';
  import { money } from '#lib/utils';

  let branches: BranchProfile[] = $state(demoBranches);
  let usingDemo = $state(false);

  // Real branches come from the API; contact details and figures are demo data until the backend has them.
  $effect(() => {
    getBranches()
      .then((list) => {
        branches = list.map((branch, index) => ({ ...(demoBranches.find((demo) => demo.id === branch.id) ?? demoBranches[index % demoBranches.length]), id: branch.id, code: branch.code, name: branch.name, address: branch.address }));
        usingDemo = false;
      })
      .catch(() => usingDemo = true);
  });

  const staffCount = (branchId: number) => demoEmployees.filter((employee) => employee.branchId === branchId).length;
  let totalToday = $derived(branches.reduce((sum, branch) => sum + branch.revenueToday, 0));
  let totalMonth = $derived(branches.reduce((sum, branch) => sum + branch.revenueMonth, 0));
  let totalTables = $derived(branches.reduce((sum, branch) => sum + branch.tables, 0));
</script>

<AppShell title="Chi nhánh" subtitle="Các chi nhánh đang quản lý">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Giám đốc</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Chi nhánh quản lý</h1>
    </div>
    <span class="badge badge-neutral rounded-pill px-3 py-2">{usingDemo ? 'Dữ liệu demo' : 'Danh sách từ API · số liệu doanh thu demo'}</span>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Chi nhánh" value={String(branches.length)} icon="⌂" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Tổng số bàn" value={String(totalTables)} icon="▦" tone="purple" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Doanh thu hôm nay" value={money(totalToday)} icon="₫" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Doanh thu tháng" value={money(totalMonth)} icon="↗" tone="green" /></div>
  </div>

  <div class="row g-4">
    {#each branches as branch (branch.id)}
      <article class="col-12 col-md-6 col-xl-4">
        <div class="card h-100 branch-card">
          <div class="card-body p-4 d-flex flex-column">
            <div class="d-flex align-items-start gap-3">
              <span class="branch-code d-inline-grid rounded-3 fw-bold flex-shrink-0">{branch.code}</span>
              <div class="min-w-0">
                <h2 class="h6 fw-bold mb-1">{branch.name}</h2>
                <div class="text-caption text-subtle"><i class="fa-solid fa-location-dot me-1" aria-hidden="true"></i>{branch.address}</div>
              </div>
            </div>
            <dl class="row g-2 mt-3 mb-0 text-small flex-grow-1">
              <dt class="col-5 text-muted fw-normal">Quản lý</dt><dd class="col-7 text-end fw-semibold mb-0">{branch.manager}</dd>
              <dt class="col-5 text-muted fw-normal">Giờ mở cửa</dt><dd class="col-7 text-end fw-semibold mb-0">{branch.hours}</dd>
              <dt class="col-5 text-muted fw-normal">Bàn · nhân viên</dt><dd class="col-7 text-end fw-semibold mb-0">{branch.tables} bàn · {staffCount(branch.id)} người</dd>
              <dt class="col-5 text-muted fw-normal">Hôm nay</dt><dd class="col-7 text-end fw-bold text-navy mb-0">{money(branch.revenueToday)}</dd>
              <dt class="col-5 text-muted fw-normal">Tháng này</dt><dd class="col-7 text-end fw-bold text-navy mb-0">{money(branch.revenueMonth)}</dd>
            </dl>
            <a href={resolve('/admin/branches/[branchId]', { branchId: String(branch.id) })} class="btn btn-primary mt-4 py-2 text-small fw-bold">Truy cập chi nhánh →</a>
          </div>
        </div>
      </article>
    {/each}
  </div>
</AppShell>

<style>
  .branch-card {
    transition: border-color 150ms ease, box-shadow 150ms ease;
  }

  .branch-card:hover {
    border-color: #f9ae95;
    box-shadow: 0 0.5rem 1.5rem rgba(15, 23, 42, 0.06);
  }

  .branch-code {
    place-items: center;
    min-width: 3rem;
    height: 3rem;
    padding: 0 0.5rem;
    background: #fff0e9;
    color: var(--brand-dark);
    font-size: 0.8125rem;
  }
</style>
