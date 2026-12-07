<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getBranches, getDailyReport, getMonthlyReport } from '#lib/api';
  import { getSessionUser } from '#lib/auth/session';
  import { demoReport } from '#lib/demo';
  import { roleLabel } from '#lib/navigation';
  import { branchById, demoBranches, demoEmployees, demoMonthlyReport, demoPartners } from '#lib/staff-demo';
  import type { BranchProfile, DailyReport, MonthlyReport } from '#lib/types';
  import { isoDate, isoMonth, money } from '#lib/utils';

  const user = getSessionUser();
  let branchId = $derived(Number(page.params.branchId));
  let branch: BranchProfile | undefined = $state();
  let daily: DailyReport = $state(demoReport);
  let monthly: MonthlyReport = $state(demoMonthlyReport(isoMonth()));
  let reportDemo = $state(false);
  let date = $state(isoDate());

  $effect(() => {
    const id = branchId;
    branch = branchById(id);
    getBranches()
      .then((list) => {
        const found = list.find((item) => item.id === id);
        if (found) branch = { ...(branchById(id) ?? demoBranches[0]), ...found, id };
      })
      .catch(() => {});
  });

  // Managers may read any branch's reports through the existing branchId query parameter.
  $effect(() => {
    const id = branchId;
    const target = date;
    Promise.all([getDailyReport(target, id), getMonthlyReport(target.slice(0, 7), id)])
      .then(([day, month]) => { daily = day; monthly = month; reportDemo = false; })
      .catch(() => { daily = { ...demoReport, date: target }; monthly = demoMonthlyReport(target.slice(0, 7)); reportDemo = true; });
  });

  let staff = $derived(demoEmployees.filter((employee) => employee.branchId === branchId));
  let partners = $derived(branch ? demoPartners.filter((partner) => partner.branches.includes(branch!.code)) : []);
  let isOwnBranch = $derived(user?.branchId === branchId);
  let maxItem = $derived(Math.max(1, ...daily.topItems.map((item) => item.quantity)));

  const shortcuts = [
    { href: '/cashier/tables', label: 'Sơ đồ bàn', icon: 'fa-solid fa-chair' },
    { href: '/cashier/revenue', label: 'Doanh thu', icon: 'fa-solid fa-chart-line' },
    { href: '/kitchen', label: 'Hàng đợi bếp', icon: 'fa-solid fa-fire-burner' },
    { href: '/kitchen/inventory', label: 'Kho nguyên liệu', icon: 'fa-solid fa-boxes-stacked' }
  ] as const;
</script>

<AppShell title={branch?.name ?? 'Chi nhánh'} subtitle="Bảng điều khiển chi nhánh">
  <a href={resolve('/admin/branches')} class="d-inline-flex align-items-center gap-2 text-small fw-semibold text-muted mb-3"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i>Tất cả chi nhánh</a>

  {#if !branch}
    <div class="card border-dashed p-5 text-center text-muted">Không tìm thấy chi nhánh #{page.params.branchId}.</div>
  {:else}
    <div class="branch-hero card bg-navy text-white p-4 p-md-5 mb-4">
      <div class="d-flex flex-wrap align-items-start justify-content-between gap-3">
        <div>
          <div class="eyebrow branch-eyebrow">Chi nhánh {branch.code}</div>
          <h1 class="h2 fw-bold mt-2 mb-2">{branch.name}</h1>
          <div class="branch-meta d-flex flex-wrap gap-3 small">
            <span><i class="fa-solid fa-location-dot me-1" aria-hidden="true"></i>{branch.address}</span>
            <span><i class="fa-solid fa-phone me-1" aria-hidden="true"></i>{branch.phone}</span>
            <span><i class="fa-regular fa-clock me-1" aria-hidden="true"></i>{branch.hours}</span>
          </div>
        </div>
        <label class="branch-date d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold" for="branch-date">Ngày<input id="branch-date" type="date" bind:value={date} max={isoDate()} class="form-control form-control-sm border-0 bg-transparent text-white px-0" /></label>
      </div>
    </div>

    {#if reportDemo}<div class="mb-3"><span class="badge badge-neutral rounded-pill px-3 py-2">Số liệu demo · không kết nối được API</span></div>{/if}
    <div class="row g-3 mb-4">
      <div class="col-6 col-lg-3"><StatCard label="Doanh thu ngày" value={money(daily.revenue)} icon="₫" tone="orange" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Hóa đơn ngày" value={daily.orders.toLocaleString('vi-VN')} icon="▤" tone="blue" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Doanh thu tháng {monthly.month}" value={money(monthly.revenue)} icon="↗" tone="green" /></div>
      <div class="col-6 col-lg-3"><StatCard label="Nhân viên" value={String(staff.length)} icon="♙" tone="purple" /></div>
    </div>

    <div class="row g-4">
      <div class="col-xl-7">
        <section class="card h-100">
          <div class="card-body p-4">
            <h2 class="h5 fw-bold mb-1">Món bán chạy trong ngày</h2>
            <p class="text-caption text-subtle mb-4">Theo số lượng đã bán</p>
            <div class="d-flex flex-column gap-3">
              {#each daily.topItems as item, index (item.name)}
                <div class="d-flex align-items-center gap-3">
                  <span class="rank-badge text-caption fw-bold" class:rank-primary={index === 0}>{String(index + 1).padStart(2, '0')}</span>
                  <div class="min-w-0 flex-grow-1">
                    <div class="d-flex justify-content-between gap-2 text-small"><span class="fw-bold text-truncate">{item.name}</span><span class="text-muted flex-shrink-0">{item.quantity} món · {money(item.revenue)}</span></div>
                    <div class="progress item-progress mt-2"><div class="progress-bar bg-primary" style="width: {item.quantity / maxItem * 100}%"></div></div>
                  </div>
                </div>
              {:else}
                <div class="text-center text-muted small py-4">Chưa có món nào được bán trong ngày.</div>
              {/each}
            </div>
          </div>
        </section>
      </div>
      <div class="col-xl-5">
        <section class="card mb-4">
          <div class="card-body p-4">
            <h2 class="h5 fw-bold mb-1">Truy cập vận hành</h2>
            <p class="text-caption text-subtle mb-3">{isOwnBranch ? 'Mở màn hình vận hành của chi nhánh này.' : 'Màn hình vận hành dùng chi nhánh trong tài khoản đăng nhập. Đăng nhập tài khoản của chi nhánh này để thao tác trực tiếp.'}</p>
            <div class="row g-2">
              {#each shortcuts as item (item.href)}
                <div class="col-6"><a href={resolve(item.href)} class="shortcut btn btn-light border w-100 d-flex flex-column align-items-center gap-2 py-3 text-small fw-bold" class:disabled={!isOwnBranch} aria-disabled={!isOwnBranch}><i class="{item.icon} text-brand" aria-hidden="true"></i>{item.label}</a></div>
              {/each}
            </div>
          </div>
        </section>
        <section class="card">
          <div class="card-body p-4">
            <div class="d-flex align-items-center justify-content-between mb-3"><h2 class="h5 fw-bold mb-0">Nhân viên</h2><a href={resolve('/admin/employees')} class="text-small fw-bold text-brand">Tất cả →</a></div>
            <ul class="list-unstyled mb-0 d-flex flex-column gap-3">
              {#each staff as employee (employee.id)}
                <li class="d-flex align-items-center justify-content-between gap-3 text-small">
                  <div class="min-w-0"><div class="fw-semibold text-truncate">{employee.name}</div><div class="text-caption text-subtle">{roleLabel[employee.role]} · {employee.shift}</div></div>
                  <span class="badge rounded-pill flex-shrink-0 {employee.status === 'Đang làm' ? 'text-bg-success' : 'text-bg-warning'}">{employee.status}</span>
                </li>
              {:else}
                <li class="text-muted small">Chưa có dữ liệu nhân viên.</li>
              {/each}
            </ul>
            {#if partners.length}<div class="mt-4 pt-3 border-top text-caption text-subtle">Đối tác phục vụ chi nhánh: {partners.map((partner) => partner.name).join(', ')}</div>{/if}
          </div>
        </section>
      </div>
    </div>
  {/if}
</AppShell>

<style>
  .branch-hero {
    border: 0;
    background-image: linear-gradient(135deg, #253b53, #1d2f43);
  }

  .branch-eyebrow {
    color: #fdc4ac;
  }

  .branch-meta {
    color: rgba(255, 255, 255, 0.75);
  }

  .branch-date {
    background: rgba(255, 255, 255, 0.12);
  }

  .branch-date input {
    width: auto;
    color-scheme: dark;
  }

  .rank-badge {
    display: inline-flex;
    flex: 0 0 auto;
    width: 2rem;
    height: 2rem;
    align-items: center;
    justify-content: center;
    border-radius: 0.5rem;
    background: #f1f5f9;
    color: var(--muted);
  }

  .rank-badge.rank-primary {
    background: #fff0e9;
    color: var(--brand-dark);
  }

  .item-progress {
    height: 0.375rem;
  }

  .shortcut.disabled {
    opacity: 0.55;
  }
</style>
