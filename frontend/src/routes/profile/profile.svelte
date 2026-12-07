<script lang="ts">
  import { resolve } from '$app/paths';
  import AppShell from '#lib/components/AppShell.svelte';
  import { getSessionUser } from '#lib/auth/session';
  import { navItemsFor, roleLabel } from '#lib/navigation';
  import { branchById, demoEmployees } from '#lib/staff-demo';
  import { formatDate, initials } from '#lib/utils';

  // The guard in +layout.ts guarantees a session on this page.
  const user = getSessionUser()!;
  // Contact details are not stored by the backend yet, so they come from the demo staff directory.
  const employee = demoEmployees.find((item) => item.username === user.username);
  const branch = branchById(user.branchId);
  const workspace = navItemsFor(user.role).filter((item) => item.href !== '/profile' && item.href !== '/settings');

  const permissions: Record<typeof user.role, string[]> = {
    Cashier: ['Xem sơ đồ bàn và trạng thái phục vụ', 'Tra cứu hóa đơn, thu tiền và đóng phiên bàn', 'Xem doanh thu theo ngày và theo tháng'],
    Kitchen: ['Nhận và cập nhật trạng thái món trong hàng đợi', 'Quản lý menu và số lượng phục vụ trong ngày', 'Theo dõi kho, tồn kho và nhập kho nguyên liệu', 'Xem công thức và định lượng món'],
    Manager: ['Truy cập tất cả chi nhánh và báo cáo', 'Quản lý nhà cung cấp, đối tác và nhân viên', 'Xem màn hình thu ngân và bếp của chi nhánh']
  };
</script>

<AppShell title="Hồ sơ cá nhân" subtitle="Thông tin tài khoản và công việc">
  <div class="row g-4">
    <div class="col-xl-4">
      <section class="card text-center">
        <div class="profile-cover rounded-top"></div>
        <div class="card-body px-4 pb-4 pt-0">
          <span class="profile-avatar-lg d-inline-grid rounded-circle fw-bold text-white">{initials(user.displayName)}</span>
          <h1 class="h4 fw-bold mt-3 mb-1">{user.displayName}</h1>
          <div class="text-small text-subtle">@{user.username}</div>
          <span class="badge badge-brand rounded-pill px-3 py-2 mt-3">{roleLabel[user.role]}</span>
          <div class="mt-4 d-grid">
            <a href={resolve('/settings')} class="btn btn-light border py-2 text-small fw-bold"><i class="fa-solid fa-gear me-2" aria-hidden="true"></i>Cài đặt tài khoản</a>
          </div>
        </div>
      </section>
    </div>

    <div class="col-xl-8 d-flex flex-column gap-4">
      <section class="card">
        <div class="card-body p-4">
          <h2 class="h5 fw-bold mb-3">Thông tin tài khoản</h2>
          <dl class="row g-3 mb-0 text-small">
            <dt class="col-sm-4 text-muted fw-normal">Họ tên hiển thị</dt><dd class="col-sm-8 mb-0 fw-semibold">{user.displayName}</dd>
            <dt class="col-sm-4 text-muted fw-normal">Tên đăng nhập</dt><dd class="col-sm-8 mb-0 fw-semibold">{user.username}</dd>
            <dt class="col-sm-4 text-muted fw-normal">Vai trò</dt><dd class="col-sm-8 mb-0 fw-semibold">{roleLabel[user.role]}</dd>
            <dt class="col-sm-4 text-muted fw-normal">Chi nhánh</dt><dd class="col-sm-8 mb-0 fw-semibold">{branch ? `${branch.name} — ${branch.address}` : `Chi nhánh #${user.branchId}`}</dd>
          </dl>
        </div>
      </section>

      <section class="card">
        <div class="card-body p-4">
          <div class="d-flex align-items-center justify-content-between gap-2 mb-3"><h2 class="h5 fw-bold mb-0">Thông tin công việc</h2><span class="badge badge-neutral rounded-pill">Dữ liệu demo</span></div>
          {#if employee}
            <dl class="row g-3 mb-0 text-small">
              <dt class="col-sm-4 text-muted fw-normal">Điện thoại</dt><dd class="col-sm-8 mb-0 fw-semibold">{employee.phone}</dd>
              <dt class="col-sm-4 text-muted fw-normal">Email</dt><dd class="col-sm-8 mb-0 fw-semibold">{employee.email}</dd>
              <dt class="col-sm-4 text-muted fw-normal">Ca làm việc</dt><dd class="col-sm-8 mb-0 fw-semibold">{employee.shift}</dd>
              <dt class="col-sm-4 text-muted fw-normal">Ngày vào làm</dt><dd class="col-sm-8 mb-0 fw-semibold">{formatDate(employee.joinedAt)}</dd>
              <dt class="col-sm-4 text-muted fw-normal">Trạng thái</dt><dd class="col-sm-8 mb-0 fw-semibold">{employee.status}</dd>
            </dl>
          {:else}
            <p class="text-small text-muted mb-0">Chưa có hồ sơ nhân sự cho tài khoản này.</p>
          {/if}
        </div>
      </section>

      <section class="card">
        <div class="card-body p-4">
          <h2 class="h5 fw-bold mb-3">Quyền hạn &amp; khu vực làm việc</h2>
          <ul class="text-small mb-4 ps-3">
            {#each permissions[user.role] as permission (permission)}<li class="mb-1">{permission}</li>{/each}
          </ul>
          <div class="d-flex flex-wrap gap-2">
            {#each workspace as item (item.href)}
              <a href={resolve(item.href)} class="btn btn-light border btn-sm fw-bold"><i class="{item.icon} me-2 text-brand" aria-hidden="true"></i>{item.label}</a>
            {/each}
          </div>
        </div>
      </section>
    </div>
  </div>
</AppShell>

<style>
  .profile-cover {
    height: 5.5rem;
    background-image: linear-gradient(135deg, var(--navy), #3b5675);
  }

  .profile-avatar-lg {
    place-items: center;
    width: 5.5rem;
    height: 5.5rem;
    margin-top: -2.75rem;
    border: 4px solid #fff;
    background: var(--brand);
    font-size: 1.75rem;
  }
</style>
