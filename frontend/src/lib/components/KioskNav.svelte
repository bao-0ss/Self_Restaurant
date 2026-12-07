<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';

  let { tableCode = 'A01', mobileOnly = false }: { tableCode?: string; mobileOnly?: boolean } = $props();
  let currentPath = $derived(page.url.pathname);
  const items = $derived([
    { label: 'Trang chủ', icon: '⌂', href: resolve('/index'), active: currentPath === resolve('/index') },
    { label: 'Thực đơn', icon: '☷', href: resolve('/kiosk/[tableCode]/menu', { tableCode }), active: currentPath.endsWith('/menu') || currentPath === resolve('/kiosk/[tableCode]', { tableCode }) },
    { label: 'Giỏ hàng', icon: '🛒', href: resolve('/kiosk/[tableCode]/cart', { tableCode }), active: currentPath.endsWith('/cart') }
  ]);
</script>

<nav class="kiosk-nav fixed-bottom border-top px-2 pt-2" class:kiosk-nav--mobile-only={mobileOnly} aria-label="Điều hướng kiosk">
  <div class="kiosk-nav__inner mx-auto d-flex justify-content-around gap-1">
    {#each items as item (item.label)}
      <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- mọi href đều được dựng bằng resolve() trong mảng items ở trên. -->
      <a href={item.href} class="kiosk-nav__link d-flex flex-column align-items-center gap-1 rounded-3 px-2 py-1 text-tiny fw-bold" class:kiosk-nav__link--active={item.active} aria-current={item.active ? 'page' : undefined}>
        <span class="fs-5 lh-1" aria-hidden="true">{item.icon}</span>{item.label}
      </a>
    {/each}
  </div>
</nav>

<style>
  .kiosk-nav {
    z-index: 1030;
    background-color: rgba(255, 255, 255, 0.95);
    border-color: rgba(226, 232, 240, 0.9) !important;
    backdrop-filter: blur(12px);
    padding-bottom: calc(0.5rem + env(safe-area-inset-bottom)) !important;
  }

  .kiosk-nav__inner {
    width: min(100%, 32rem);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .kiosk-nav__inner::-webkit-scrollbar {
    display: none;
  }

  .kiosk-nav__link {
    min-width: 4rem;
    flex: 0 0 auto;
    color: var(--subtle);
    text-align: center;
    text-decoration: none;
    transition: color 0.15s ease, background-color 0.15s ease;
  }

  .kiosk-nav__link:hover,
  .kiosk-nav__link:focus-visible,
  .kiosk-nav__link--active {
    color: var(--brand-dark);
    background: #fff0e9;
  }

  @media (max-width: 767.98px) {
    .kiosk-nav__link {
      flex: 1 1 0;
      min-height: 3rem;
      justify-content: center;
    }
  }

  @media (min-width: 768px) {
    .kiosk-nav--mobile-only {
      display: none;
    }
  }

  @media (max-width: 359.98px) {
    .kiosk-nav__inner {
      justify-content: flex-start !important;
    }
  }
</style>
