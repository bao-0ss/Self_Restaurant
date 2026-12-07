<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { login } from '#lib/api';
  import { setSession } from '#lib/auth/session';
  import { findNavItem, homeFor } from '#lib/navigation';
  import { getPreferences } from '#lib/preferences';

  let username = $state('cashier');
  let password = $state('Demo123!');
  let loading = $state(false);
  let error = $state('');

  async function submit() {
    loading = true;
    error = '';
    try {
      const result = await login(username, password);
      setSession(result);
      const startPage = findNavItem(result.role, getPreferences(result.username).startPage);
      goto(resolve(startPage?.href ?? homeFor(result.role)));
    } catch (e) {
      error = e instanceof Error ? e.message : 'Đăng nhập thất bại';
    } finally {
      loading = false;
    }
  }
</script>

<svelte:head><title>Đăng nhập · Self Restaurant</title></svelte:head>

<div class="login-page min-vh-100 bg-warm">
  <div class="row g-0 min-vh-100">
    <div class="col-lg-6 d-none d-lg-flex align-items-center justify-content-center bg-navy p-5">
      <div class="login-promo text-white">
        <div class="brand-mark login-promo-mark">S</div>
        <h1 class="login-promo-heading mt-5 fw-bold text-white">Mọi thứ<br /><span class="text-brand">trong tầm tay.</span></h1>
        <p class="login-promo-copy mt-4 mb-0">Quản lý bếp, đơn hàng và doanh thu của Self Restaurant trên một màn hình duy nhất.</p>
        <div class="mt-5 d-flex flex-wrap gap-3 small login-promo-features"><span>● Vận hành đơn giản</span><span>● Dữ liệu rõ ràng</span></div>
      </div>
    </div>

    <div class="col-lg-6 d-flex align-items-center justify-content-center p-4 p-md-5">
      <div class="login-panel w-100">
        <a href={resolve('/index')} class="d-flex align-items-center gap-3 text-decoration-none">
          <span class="brand-mark">S</span>
          <span class="fw-bold">SELF RESTAURANT</span>
        </a>

        <div class="login-intro mt-5">
          <div class="eyebrow">KHU VỰC NHÂN VIÊN</div>
          <h2 class="mt-2 mb-0 fw-bold">Chào mừng trở lại</h2>
          <p class="mt-2 mb-0 text-small text-muted">Đăng nhập để tiếp tục quản lý nhà hàng.</p>
        </div>

        <form class="login-form mt-4" onsubmit={(e) => { e.preventDefault(); submit(); }}>
          <div class="mb-3">
            <label class="form-label text-small fw-bold" for="username">Tên đăng nhập</label>
            <input id="username" bind:value={username} class="form-control login-input" placeholder="Ví dụ: cashier" />
          </div>
          <div class="mb-3">
            <label class="form-label text-small fw-bold" for="password">Mật khẩu</label>
            <input id="password" bind:value={password} type="password" class="form-control login-input" />
          </div>
          {#if error}<div class="alert alert-danger mb-3 py-3 small fw-semibold" role="alert">{error}</div>{/if}
          <button disabled={loading} class="btn btn-primary w-100 py-3 fw-bold">{loading ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
        </form>

        <div class="demo-account mt-4 rounded-3 p-3 text-caption"><b>Tài khoản demo:</b> <b>kitchen</b> (đầu bếp), <b>cashier</b> (thu ngân) hoặc <b>manager</b> (giám đốc). Mật khẩu: <b>Demo123!</b></div>
        <a href={resolve('/index')} class="login-back-link d-block mt-4 text-center text-small fw-semibold text-subtle">← Về trang khách hàng</a>
      </div>
    </div>
  </div>
</div>

<style>
  .login-page {
    color: var(--ink);
  }

  .login-promo {
    width: 100%;
    max-width: 28rem;
  }

  .login-promo-mark {
    width: 3.5rem;
    height: 3.5rem;
    border-radius: 1rem;
    font-size: 1.875rem;
  }

  .login-promo-heading {
    font-size: 3rem;
    line-height: 1.1;
  }

  .login-promo-copy {
    color: rgba(255, 255, 255, 0.72);
    line-height: 1.75;
  }

  .login-promo-features {
    color: rgba(255, 255, 255, 0.72);
  }

  .login-panel {
    max-width: 28rem;
  }

  .login-intro {
    margin-top: 3.5rem !important;
  }

  .login-input {
    padding: 0.875rem 1rem;
  }

  .demo-account {
    background: #fff5ef;
    color: #9a4b32;
    line-height: 1.75;
  }

  .login-back-link:hover {
    color: var(--brand-dark) !important;
  }
</style>
