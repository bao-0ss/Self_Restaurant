<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import AppShell from '#lib/components/AppShell.svelte';
  import { apiBase } from '#lib/api';
  import { clearSession, getSessionUser } from '#lib/auth/session';
  import { homeFor, navItemsFor, roleLabel } from '#lib/navigation';
  import { defaultPreferences, getPreferences, savePreferences } from '#lib/preferences';

  // The guard in +layout.ts guarantees a session on this page.
  const user = getSessionUser()!;
  const pages = navItemsFor(user.role).filter((item) => item.href !== '/settings');
  let preferences = $state(getPreferences(user.username));
  let saved = $state(false);

  function save() {
    savePreferences(user.username, preferences);
    saved = true;
    setTimeout(() => saved = false, 2500);
  }

  function reset() {
    preferences = { ...defaultPreferences };
    save();
  }

  // Password change is validated locally only: the backend has no endpoint for it yet.
  let password = $state({ current: '', next: '', confirm: '' });
  let passwordMessage = $state<{ ok: boolean; text: string } | null>(null);

  function changePassword() {
    if (!password.current) 
      passwordMessage = { ok: false, text: 'Nhập mật khẩu hiện tại.' };
    else if (password.next.length < 8) 
      passwordMessage = { ok: false, text: 'Mật khẩu mới cần ít nhất 8 ký tự.' };
    else if (!/[A-Z]/.test(password.next) || !/\d/.test(password.next)) 
      passwordMessage = { ok: false, text: 'Mật khẩu mới cần có chữ in hoa và chữ số.' };
    else if (password.next !== password.confirm) 
      passwordMessage = { ok: false, text: 'Mật khẩu xác nhận không khớp.' };
    else {
      passwordMessage = { ok: false, text: 'Mật khẩu hợp lệ, nhưng hệ thống chưa có API đổi mật khẩu nên chưa thể lưu. Liên hệ admin để được cấp lại.' };
      password = { current: '', next: '', confirm: '' };
    }
  }

  function logout() {
    clearSession();
    goto(resolve('/login'));
  }
</script>

<AppShell title="Cài đặt" subtitle="Tùy chỉnh khu vực làm việc trên thiết bị này">
  <div class="settings-content mx-auto d-flex flex-column gap-4">
    <section class="card">
      <div class="card-body p-4">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div><h2 class="h5 fw-bold mb-1">Giao diện &amp; hiển thị</h2><p class="text-caption text-subtle mb-0">Lưu trên trình duyệt này cho tài khoản @{user.username}</p></div>
          {#if saved}<span class="badge text-bg-success rounded-pill px-3 py-2" role="status">Đã lưu</span>{/if}
        </div>
        <form class="d-flex flex-column gap-3" onsubmit={(event) => { event.preventDefault(); save(); }}>
          <div>
            <label class="form-label text-small fw-bold" for="start-page">Trang mở đầu sau khi đăng nhập</label>
            <select id="start-page" class="form-select" bind:value={preferences.startPage}>
              <option value="">Mặc định ({pages.find((item) => item.href === homeFor(user.role))?.label})</option>
              {#each pages as item (item.href)}<option value={item.href}>{item.label}</option>{/each}
            </select>
          </div>
          <div>
            <label class="form-label text-small fw-bold" for="refresh">Chu kỳ tự làm mới sơ đồ bàn</label>
            <select id="refresh" class="form-select" bind:value={preferences.refreshSeconds}>
              {#each [5, 10, 30, 60] as seconds (seconds)}<option value={seconds}>{seconds} giây</option>{/each}
            </select>
          </div>
          <label class="form-check form-switch d-flex align-items-center gap-2 mb-0">
            <input class="form-check-input mt-0" type="checkbox" role="switch" bind:checked={preferences.compact} />
            <span class="text-small"><b>Giao diện gọn</b> — giảm khoảng trắng để hiển thị nhiều nội dung hơn</span>
          </label>
          <div class="d-flex flex-wrap gap-2 mt-2">
            <button class="btn btn-primary px-4 py-2 fw-bold">Lưu cài đặt</button>
            <button type="button" class="btn btn-light border px-4 py-2 fw-bold" onclick={reset}>Khôi phục mặc định</button>
          </div>
          <p class="text-caption text-subtle mb-0">Giao diện gọn áp dụng khi chuyển sang trang khác.</p>
        </form>
      </div>
    </section>

    <section class="card">
      <div class="card-body p-4">
        <h2 class="h5 fw-bold mb-1">Bảo mật</h2>
        <p class="text-caption text-subtle mb-3">Đổi mật khẩu đăng nhập</p>
        <form class="row g-3" onsubmit={(event) => { event.preventDefault(); changePassword(); }}>
          <input type="text" autocomplete="username" value={user.username} hidden readonly />
          <div class="col-12"><label class="form-label text-small fw-bold" for="current-password">Mật khẩu hiện tại</label><input id="current-password" type="password" autocomplete="current-password" class="form-control" bind:value={password.current} /></div>
          <div class="col-md-6"><label class="form-label text-small fw-bold" for="new-password">Mật khẩu mới</label><input id="new-password" type="password" autocomplete="new-password" class="form-control" bind:value={password.next} /></div>
          <div class="col-md-6"><label class="form-label text-small fw-bold" for="confirm-password">Nhập lại mật khẩu mới</label><input id="confirm-password" type="password" autocomplete="new-password" class="form-control" bind:value={password.confirm} /></div>
          {#if passwordMessage}<div class="col-12"><div class="alert {passwordMessage.ok ? 'alert-success' : 'alert-warning'} py-2 small mb-0" role="alert">{passwordMessage.text}</div></div>{/if}
          <div class="col-12"><button class="btn btn-secondary px-4 py-2 fw-bold">Đổi mật khẩu</button></div>
        </form>
      </div>
    </section>

    <section class="card">
      <div class="card-body p-4">
        <h2 class="h5 fw-bold mb-3">Phiên đăng nhập</h2>
        <dl class="row g-2 text-small mb-4">
          <dt class="col-sm-4 text-muted fw-normal">Tài khoản</dt><dd class="col-sm-8 mb-0 fw-semibold">{user.displayName} (@{user.username})</dd>
          <dt class="col-sm-4 text-muted fw-normal">Vai trò</dt><dd class="col-sm-8 mb-0 fw-semibold">{roleLabel[user.role]}</dd>
          <dt class="col-sm-4 text-muted fw-normal">Máy chủ API</dt><dd class="col-sm-8 mb-0 fw-semibold text-break">{apiBase || "Cùng địa chỉ trang web"}</dd>
        </dl>
        <button type="button" class="btn btn-outline-danger px-4 py-2 fw-bold" onclick={logout}><i class="fa-solid fa-arrow-right-from-bracket me-2" aria-hidden="true"></i>Đăng xuất</button>
      </div>
    </section>
  </div>
</AppShell>

<style>
  .settings-content {
    max-width: 48rem;
  }
</style>
