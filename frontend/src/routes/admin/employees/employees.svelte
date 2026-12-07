<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { roleLabel } from '#lib/navigation';
  import { branchById, demoBranches, demoEmployees } from '#lib/staff-demo';
  import type { Employee, UserRole } from '#lib/types';
  import { formatDate, initials } from '#lib/utils';

  let search = $state('');
  let branchFilter = $state('all');
  let roleFilter = $state<'all' | UserRole>('all');
  let selected = $state<Employee | null>(null);

  const roles: UserRole[] = ['Manager', 'Cashier', 'Kitchen'];
  const branchShort = (id: number) => branchById(id)?.name.replace('Self Restaurant · ', '') ?? `#${id}`;

  let visible = $derived(demoEmployees.filter((employee) => {
    const query = search.trim().toLowerCase();
    return (branchFilter === 'all' || employee.branchId === Number(branchFilter)) &&
      (roleFilter === 'all' || employee.role === roleFilter) &&
      [employee.name, employee.username, employee.phone, employee.email].some((value) => value.toLowerCase().includes(query));
  }));
</script>

<svelte:window onkeydown={(event) => { if (event.key === 'Escape') selected = null; }} />

<AppShell title="Nhân viên" subtitle="Thông tin nhân viên tại các chi nhánh">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Giám đốc</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Thông tin nhân viên</h1>
    </div>
    <span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · hồ sơ nhân sự chưa có trong CSDL</span>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Tổng nhân viên" value={String(demoEmployees.length)} icon="♙" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đầu bếp" value={String(demoEmployees.filter((employee) => employee.role === 'Kitchen').length)} icon="🔥" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Thu ngân" value={String(demoEmployees.filter((employee) => employee.role === 'Cashier').length)} icon="₫" tone="green" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đang nghỉ phép" value={String(demoEmployees.filter((employee) => employee.status === 'Nghỉ phép').length)} icon="☾" tone="purple" /></div>
  </div>

  <div class="d-flex flex-wrap gap-2 mb-3">
    <input class="form-control form-control-sm employee-search" placeholder="Tìm tên, tài khoản, SĐT…" bind:value={search} aria-label="Tìm nhân viên" />
    <select class="form-select form-select-sm w-auto" bind:value={branchFilter} aria-label="Lọc theo chi nhánh">
      <option value="all">Tất cả chi nhánh</option>
      {#each demoBranches as branch (branch.id)}<option value={String(branch.id)}>{branchShort(branch.id)}</option>{/each}
    </select>
    <select class="form-select form-select-sm w-auto" bind:value={roleFilter} aria-label="Lọc theo vai trò">
      <option value="all">Tất cả vai trò</option>
      {#each roles as role (role)}<option value={role}>{roleLabel[role]}</option>{/each}
    </select>
  </div>

  <section class="card">
    <div class="table-responsive">
      <table class="table table-hover align-middle mb-0 text-small">
        <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Nhân viên</th><th>Vai trò</th><th>Chi nhánh</th><th>Liên hệ</th><th>Ca làm</th><th>Ngày vào làm</th><th class="pe-4">Trạng thái</th></tr></thead>
        <tbody>
          {#each visible as employee (employee.id)}
            <tr class="employee-row" onclick={() => selected = employee}>
              <td class="ps-4">
                <button type="button" class="btn btn-link p-0 d-flex align-items-center gap-3 text-start text-decoration-none" onclick={(event) => { event.stopPropagation(); selected = employee; }}>
                  <span class="employee-avatar d-inline-grid rounded-circle fw-bold flex-shrink-0">{initials(employee.name)}</span>
                  <span><span class="d-block fw-bold text-navy">{employee.name}</span><span class="d-block text-caption text-subtle">@{employee.username}</span></span>
                </button>
              </td>
              <td><span class="badge rounded-pill role-{employee.role}">{roleLabel[employee.role]}</span></td>
              <td>{branchShort(employee.branchId)}</td>
              <td><div>{employee.phone}</div><div class="text-caption text-subtle">{employee.email}</div></td>
              <td class="text-nowrap">{employee.shift}</td>
              <td>{formatDate(employee.joinedAt)}</td>
              <td class="pe-4"><span class="badge rounded-pill {employee.status === 'Đang làm' ? 'text-bg-success' : 'text-bg-warning'}">{employee.status}</span></td>
            </tr>
          {:else}
            <tr><td colspan="7" class="text-center text-muted py-4">Không có nhân viên phù hợp.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
</AppShell>

{#if selected}
  <div class="employee-backdrop position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" role="presentation" onclick={(event) => { if (event.target === event.currentTarget) selected = null; }}>
    <div class="employee-dialog card p-4" role="dialog" aria-modal="true" aria-labelledby="employee-title">
      <div class="d-flex align-items-start justify-content-between gap-3">
        <div class="d-flex align-items-center gap-3">
          <span class="employee-avatar employee-avatar-lg d-inline-grid rounded-circle fw-bold">{initials(selected.name)}</span>
          <div><h2 id="employee-title" class="h5 fw-bold mb-1">{selected.name}</h2><span class="badge rounded-pill role-{selected.role}">{roleLabel[selected.role]}</span></div>
        </div>
        <button type="button" class="btn-close" aria-label="Đóng" onclick={() => selected = null}></button>
      </div>
      <dl class="row g-2 mt-3 mb-0 text-small">
        <dt class="col-5 text-muted fw-normal">Tài khoản</dt><dd class="col-7 mb-0 fw-semibold">@{selected.username}</dd>
        <dt class="col-5 text-muted fw-normal">Chi nhánh</dt><dd class="col-7 mb-0 fw-semibold">{branchShort(selected.branchId)}</dd>
        <dt class="col-5 text-muted fw-normal">Điện thoại</dt><dd class="col-7 mb-0 fw-semibold">{selected.phone}</dd>
        <dt class="col-5 text-muted fw-normal">Email</dt><dd class="col-7 mb-0 fw-semibold text-break">{selected.email}</dd>
        <dt class="col-5 text-muted fw-normal">Ca làm</dt><dd class="col-7 mb-0 fw-semibold">{selected.shift}</dd>
        <dt class="col-5 text-muted fw-normal">Ngày vào làm</dt><dd class="col-7 mb-0 fw-semibold">{formatDate(selected.joinedAt)}</dd>
        <dt class="col-5 text-muted fw-normal">Trạng thái</dt><dd class="col-7 mb-0 fw-semibold">{selected.status}</dd>
      </dl>
    </div>
  </div>
{/if}

<style>
  .employee-search {
    width: 18rem;
    max-width: 100%;
  }

  .employee-row {
    cursor: pointer;
  }

  .employee-avatar {
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    background: var(--navy);
    color: #fff;
    font-size: 0.75rem;
  }

  .employee-avatar-lg {
    width: 3.5rem;
    height: 3.5rem;
    font-size: 1.125rem;
  }

  .role-Manager { background: #f3e8ff; color: #7c3aed; }
  .role-Cashier { background: #dcfce7; color: #15803d; }
  .role-Kitchen { background: #fff0e9; color: var(--brand-dark); }

  .employee-backdrop {
    z-index: 1060;
    background: rgba(15, 23, 42, 0.5);
  }

  .employee-dialog {
    width: min(100%, 28rem);
  }
</style>
