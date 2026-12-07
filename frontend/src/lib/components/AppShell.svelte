<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { resolve } from "$app/paths";
  import type { Snippet } from "svelte";
  import { isDemoMode } from "#lib/api";
  import { clearSession, getSessionUser } from "#lib/auth/session";
  import { roleLabel, staffNav } from "#lib/navigation";
  import { getPreferences } from "#lib/preferences";
  import { initials } from "#lib/utils";
  let {
    children,
    title = "Self Restaurant",
    subtitle = "",
  }: { children: Snippet; title?: string; subtitle?: string } = $props();

  // Staff routes are client-rendered (ssr = false), so the session is readable here.
  const user = getSessionUser();
  const sections = user ? staffNav[user.role] : [];
  const compact = user ? getPreferences(user.username).compact : false;
  let menuOpen = $state(false);
  let menuWrapper: HTMLDivElement | undefined = $state();

  // Longest matching link wins, so /admin/branches/2 still highlights "Chi nhánh".
  let activeHref = $derived.by(() => {
    let best = "";
    for (const section of sections) {
      for (const item of section.items) {
        const href = resolve(item.href);
        const matches =
          page.url.pathname === href ||
          page.url.pathname.startsWith(`${href}/`);
        if (matches && href.length > best.length) best = href;
      }
    }
    return best;
  });

  function logout() {
    clearSession();
    goto(resolve("/login"));
  }

  function closeOutside(event: MouseEvent) {
    if (event.target instanceof Node && !menuWrapper?.contains(event.target))
      menuOpen = false;
  }
</script>

<svelte:head>
  <link
    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
    rel="stylesheet"
  />
</svelte:head>

<svelte:window
  onclick={closeOutside}
  onkeydown={(event) => {
    if (event.key === "Escape") menuOpen = false;
  }}
/>

<div class="app-shell" class:compact>
  <aside class="app-sidebar d-none d-lg-flex flex-column">
    <div class="sidebar-brand d-flex align-items-center gap-3 border-bottom">
      <div class="brand-mark shadow-sm">S</div>
      <div>
        <div class="fw-bold sidebar-brand-name">SELF</div>
        <div class="sidebar-kicker text-uppercase fw-semibold">
          Restaurant OS
        </div>
      </div>
    </div>
    <div class="sidebar-scroll flex-grow-1 overflow-auto">
      {#each sections as section (section.title)}
        <div class="sidebar-section-label text-uppercase fw-bold">
          {section.title}
        </div>
        <nav class="sidebar-nav nav flex-column" aria-label={section.title}>
          {#each section.items as item (item.href)}
            {@const href = resolve(item.href)}
            <a
              {href}
              class:active={activeHref === href}
              aria-current={activeHref === href ? "page" : undefined}
              class="sidebar-link nav-link d-flex align-items-center gap-3 fw-semibold"
              ><span
                class:active={activeHref === href}
                class="sidebar-icon d-inline-grid"
                ><i class={item.icon} aria-hidden="true"></i></span
              >{item.label}</a
            >
          {/each}
        </nav>
      {/each}
    </div>
    <div class="sidebar-status p-3 small">
      <div class="fw-bold mb-2">Kết nối hệ thống</div>
      <div class="d-flex align-items-center gap-2">
        <span
          class:online={!isDemoMode}
          class:demo={isDemoMode}
          class="status-dot rounded-circle"
        ></span>{isDemoMode ? "Chế độ demo" : "API đang hoạt động"}
      </div>
    </div>
  </aside>
  <div class="app-content">
    <header
      class="app-header sticky-top d-flex align-items-center justify-content-between gap-3 border-bottom"
    >
      <div class="min-w-0">
        <div class="header-title fw-bold text-truncate">{title}</div>
        {#if subtitle}<div
            class="header-subtitle text-caption mt-1 text-truncate"
          >
            {subtitle}
          </div>{/if}
      </div>
      {#if user}
        <div class="position-relative flex-shrink-0" bind:this={menuWrapper}>
          <button
            type="button"
            class="profile-toggle btn d-flex align-items-center gap-3 border-0 p-1"
            aria-label="Tài khoản {user.displayName}"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onclick={() => (menuOpen = !menuOpen)}
          >
            <span class="d-none d-sm-block text-end"
              ><span class="d-block small fw-bold">{user.displayName}</span
              ><span class="d-block header-subtitle text-caption"
                >{roleLabel[user.role]}</span
              ></span
            >
            <span
              class="profile-avatar rounded-circle d-inline-grid fw-bold text-white"
              >{initials(user.displayName)}</span
            >
          </button>
          {#if menuOpen}
            <div
              class="profile-menu card position-absolute end-0 mt-2 p-2 shadow"
              role="menu"
            >
              <div class="px-3 py-2 border-bottom mb-1">
                <div class="small fw-bold text-truncate">
                  {user.displayName}
                </div>
                <div class="text-caption text-subtle">
                  @{user.username} · {roleLabel[user.role]}
                </div>
              </div>
              <a
                href={resolve("/profile")}
                class="profile-menu-item d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold"
                role="menuitem"
                ><i class="fa-regular fa-id-badge" aria-hidden="true"></i>Hồ sơ
                cá nhân</a
              >
              <a
                href={resolve("/settings")}
                class="profile-menu-item d-flex align-items-center gap-2 rounded-3 px-3 py-2 small fw-semibold"
                role="menuitem"
                ><i class="fa-solid fa-gear" aria-hidden="true"></i>Cài đặt</a
              >
              <button
                type="button"
                class="profile-menu-item profile-logout btn d-flex w-100 align-items-center gap-2 rounded-3 border-0 px-3 py-2 small fw-semibold"
                role="menuitem"
                onclick={logout}
                ><i
                  class="fa-solid fa-arrow-right-from-bracket"
                  aria-hidden="true"
                ></i>Đăng xuất</button
              >
            </div>
          {/if}
        </div>
      {/if}
    </header>
    <main class="app-main mx-auto">{@render children()}</main>
  </div>
  <nav class="mobile-nav d-flex d-lg-none border-top" aria-label="Điều hướng">
    {#each sections as section (section.title)}
      {#each section.items as item (item.href)}
        {@const href = resolve(item.href)}
        <a
          {href}
          class:active={activeHref === href}
          class="mobile-nav-link d-flex flex-column align-items-center gap-1 fw-bold"
          ><i class="mobile-nav-icon {item.icon}" aria-hidden="true"></i><span
            class="text-nowrap">{item.label}</span
          ></a
        >
      {/each}
    {/each}
  </nav>
</div>

<style>
  .app-shell {
    min-height: 100vh;
    background: var(--page);
    color: var(--ink);
  }

  .app-sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 1030;
    width: 16rem;
    border-right: 1px solid var(--border);
    background: #fff;
  }

  .sidebar-brand {
    flex: 0 0 auto;
    height: 5rem;
    padding: 0 1.75rem;
  }

  .sidebar-brand-name {
    letter-spacing: -0.02em;
  }

  .sidebar-kicker,
  .sidebar-section-label {
    color: var(--subtle);
    font-size: 0.625rem;
    letter-spacing: 0.2em;
  }

  .sidebar-section-label {
    padding: 1.75rem 1.25rem 0.75rem;
  }

  .sidebar-nav {
    gap: 0.25rem;
    padding: 0 0.75rem;
  }

  .sidebar-link {
    min-height: 3rem;
    padding: 0.75rem 1rem;
    border-radius: 0.75rem;
    color: var(--ink);
    transition:
      background-color 150ms ease,
      color 150ms ease;
  }

  .sidebar-link:hover,
  .sidebar-link.active {
    background: #fff5ef;
    color: var(--brand-dark);
  }

  .sidebar-icon {
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    border-radius: 0.5rem;
    background: #f1f5f9;
    font-size: 0.8125rem;
    transition: background-color 150ms ease;
  }

  .sidebar-icon.active {
    background: #ffeadf;
  }

  .sidebar-status {
    flex: 0 0 auto;
    margin: 1rem;
    background: #fff5ef;
    color: #9a4b32;
  }

  .status-dot {
    width: 0.5rem;
    height: 0.5rem;
  }

  .status-dot.online {
    background: #10b981;
  }
  .status-dot.demo {
    background: #fbbf24;
  }

  .app-content {
    min-height: 100vh;
  }

  .app-header {
    z-index: 1020;
    min-height: 5rem;
    padding: 0 2.5rem;
    background: rgba(255, 255, 255, 0.9);
    -webkit-backdrop-filter: blur(0.75rem);
    backdrop-filter: blur(0.75rem);
  }

  .header-title {
    font-size: 1.25rem;
  }

  .header-subtitle {
    color: var(--subtle);
  }

  .profile-toggle {
    border-radius: 999px;
    color: var(--ink);
  }

  .profile-toggle:hover,
  .profile-toggle[aria-expanded="true"] {
    background: #f1f5f9;
  }

  .profile-avatar {
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    background: var(--navy);
  }

  .profile-menu {
    z-index: 1040;
    width: 15rem;
  }

  .profile-menu-item {
    color: var(--ink);
    text-align: left;
  }

  .profile-menu-item:hover {
    background: #fff5ef;
    color: var(--brand-dark);
  }

  .profile-logout:hover {
    background: #fef2f2;
    color: #dc2626;
  }

  .app-main {
    width: min(100%, 1500px);
    padding: 2.5rem;
    padding-bottom: 6rem;
  }

  .compact .app-main {
    padding: 1.5rem;
    padding-bottom: 5rem;
  }

  .mobile-nav {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 1030;
    gap: 0.25rem;
    padding: 0.5rem;
    overflow-x: auto;
    background: #fff;
    scrollbar-width: none;
  }

  .mobile-nav::-webkit-scrollbar {
    display: none;
  }

  .mobile-nav-link {
    min-width: 4.25rem;
    padding: 0.25rem 0.5rem;
    border-radius: 0.75rem;
    color: var(--muted);
    font-size: 0.625rem;
  }

  .mobile-nav-link:hover,
  .mobile-nav-link.active {
    color: var(--brand-dark);
  }

  .mobile-nav-icon {
    font-size: 1rem;
    line-height: 1.25;
  }

  @media (min-width: 992px) {
    .app-content {
      margin-left: 16rem;
    }
  }

  @media (max-width: 767.98px) {
    .app-header {
      padding: 0 1.25rem;
    }

    .app-main,
    .compact .app-main {
      padding: 1.25rem;
      padding-bottom: 6rem;
    }
  }
</style>
