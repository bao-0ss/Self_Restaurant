<script lang="ts">
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import { resolve } from "$app/paths";
  import type { CartItem } from "#lib/types";
  import { cartTotal, money } from "#lib/utils";
  import NotificationBell from "#lib/components/NotificationBell.svelte";

  let {
    tableCode = "A01",
    search = $bindable(""),
    showTableBadge = false,
  }: {
    tableCode?: string;
    search?: string;
    showTableBadge?: boolean;
  } = $props();
  let navigationOpen = $state(false);
  let profileOpen = $state(false);
  let navigationToggle: HTMLButtonElement;
  let profileWrapper: HTMLDivElement;
  let profileToggle: HTMLButtonElement;
  let searchInput: HTMLInputElement;
  let cart: CartItem[] = $state([]);
  const navigation = $derived([
    {
      label: "Trang Chủ",
      icon: "fa-solid fa-house-chimney",
      href: resolve("/index"),
      hot: false,
    },
    {
      label: "Đặt Bàn",
      icon: "fa-regular fa-calendar-check",
      href: resolve("/kiosk/[tableCode]", { tableCode }),
      hot: false,
    },
    {
      label: "Gọi Món",
      icon: "fa-solid fa-book-open",
      href: resolve("/kiosk/[tableCode]/menu", { tableCode }),
      hot: true,
    },
    {
      label: "Lịch Sử Đơn",
      icon: "fa-solid fa-clock-rotate-left",
      href: resolve("/kiosk/[tableCode]/orders", { tableCode }),
      hot: false,
    },
    {
      label: "Thông Tin Nhà Hàng",
      icon: "fa-solid fa-circle-info",
      href: `${resolve("/index")}#story`,
      hot: false,
    },
  ]);
  let cartCount = $derived(cart.reduce((sum, item) => sum + item.quantity, 0));

  onMount(() => {
    function readCart() {
      try {
        const stored: unknown = JSON.parse(
          localStorage.getItem(`cart_${tableCode}`) || "[]",
        );
        cart = Array.isArray(stored)
          ? stored.filter(
              (item): item is CartItem =>
                item !== null &&
                typeof item === "object" &&
                typeof item.name === "string" &&
                Number.isFinite(item.quantity) &&
                item.quantity > 0 &&
                Number.isFinite(item.price) &&
                item.price >= 0,
            )
          : [];
      } catch {
        cart = [];
      }
    }
    readCart();
    window.addEventListener("storage", readCart);
    window.addEventListener("focus", readCart);
    return () => {
      window.removeEventListener("storage", readCart);
      window.removeEventListener("focus", readCart);
    };
  });

  function isActive(href: string) {
    const target = new URL(href, page.url.href);
    return (
      page.url.pathname === target.pathname && page.url.hash === target.hash
    );
  }

  function closeOutside(event: MouseEvent) {
    if (!(event.target instanceof Node)) return;
    if (!profileWrapper?.contains(event.target)) profileOpen = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput?.focus();
    }
    if (event.key === "Escape") {
      if (profileOpen) {
        profileOpen = false;
        profileToggle?.focus();
      } else if (navigationOpen) {
        navigationOpen = false;
        navigationToggle?.focus();
      }
    }
  }
</script>

<svelte:head>
  <link
    href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap"
    rel="stylesheet"
  />
  <link
    href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
    rel="stylesheet"
  />
</svelte:head>

<svelte:window onclick={closeOutside} onkeydown={handleKeydown} />

<header class="customer-header">
  <div class="header-inner">
    <!-- Khối thương hiệu (icon + tên nhà hàng): đặt vị trí cả khối trong header bằng .header-brand. -->
    <div class="header-brand">
      <a
        class="brand-link"
        href={resolve("/index")}
        aria-label="Self Restaurant — Trang chủ"
      >
        <span class="brand-logo"
          ><span><i class="fa-solid fa-utensils" aria-hidden="true"></i></span
          ></span
        >
        <span class="brand-copy"
          ><strong>Self_Restaurant</strong><small>Patron Dining Portal</small
          ></span
        >
      </a>
    </div>

    <form
      class="header-search"
      role="search"
      onsubmit={(event) => {
        event.preventDefault();
        document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
      }}
    >
      <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
      <input
        bind:this={searchInput}
        bind:value={search}
        type="search"
        aria-label="Tìm món, thức uống"
        placeholder="Tìm món, thức uống..."
      />
      <kbd title="Ctrl+K hoặc Command+K">⌘K</kbd>
    </form>

    <a
      class="cart-pill"
      href={resolve("/kiosk/[tableCode]/cart", { tableCode })}
      aria-label={`Giỏ hàng: ${cartCount} món, ${money(cartTotal(cart))}`}
    >
      <span class="cart-icon"
        ><i class="fa-solid fa-basket-shopping" aria-hidden="true"
        ></i>{#if cartCount > 0}<span class="cart-badge">{cartCount}</span
          >{/if}</span
      >
      <span class="cart-copy"
        ><strong>{cartCount} món</strong><small>{money(cartTotal(cart))}</small
        ></span
      >
    </a>

    {#if showTableBadge}
      <span class="table-badge">Bàn {tableCode}</span>
    {/if}

    <nav
      id="customer-navigation"
      class="header-navigation"
      class:expanded={navigationOpen}
      aria-label="Điều hướng khách hàng"
    >
      <!-- eslint-disable svelte/no-navigation-without-resolve -- mọi href đều được dựng bằng resolve() trong mảng navigation ở trên. -->
      {#each navigation as item (item.label)}
        <a
          href={item.href}
          class:active={isActive(item.href)}
          aria-current={isActive(item.href) ? "page" : undefined}
          onclick={() => (navigationOpen = false)}
        >
          <i class={item.icon} aria-hidden="true"></i><span>{item.label}</span>
          {#if item.hot}<span class="hot-badge">Hot</span>{/if}
        </a>
      {/each}
      <!-- eslint-enable svelte/no-navigation-without-resolve -->
    </nav>

    <NotificationBell {tableCode} />

    <span class="header-divider" aria-hidden="true"></span>
    <div class="profile-wrapper" bind:this={profileWrapper}>
      <button
        bind:this={profileToggle}
        class="profile-button"
        type="button"
        aria-label="Hồ sơ khách hàng"
        aria-expanded={profileOpen}
        aria-controls="customer-profile"
        onclick={() => (profileOpen = !profileOpen)}
      >
        <span class="profile-avatar">ER<span class="online-dot"></span></span>
        <span class="profile-copy"
          ><strong>Elena Rostova</strong><small
            ><i class="fa-solid fa-crown" aria-hidden="true"></i> Patron VIP Tier</small
          ></span
        >
        <i class="fa-solid fa-chevron-down profile-chevron" aria-hidden="true"
        ></i>
      </button>
      {#if profileOpen}
        <div id="customer-profile" class="profile-panel">
          <strong>Hồ sơ minh họa</strong>
          <p>Thông tin khách hàng từ bản thiết kế.</p>
          <a href={resolve("/login")}
            >Đăng nhập dành cho nhân viên <span aria-hidden="true">→</span></a
          >
        </div>
      {/if}
    </div>
    <button
      bind:this={navigationToggle}
      class="icon-button navigation-toggle"
      type="button"
      aria-label={navigationOpen ? "Đóng điều hướng" : "Mở điều hướng"}
      aria-expanded={navigationOpen}
      aria-controls="customer-navigation"
      onclick={() => (navigationOpen = !navigationOpen)}
    >
      <i
        class={navigationOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"}
        aria-hidden="true"
      ></i>
    </button>
  </div>
</header>

<style>
  .customer-header {
    --header-panel: #131824;
    --header-border: rgba(255, 255, 255, 0.08);
    position: sticky;
    top: 0;
    z-index: 1040;
    padding: 12px 20px;
    border-bottom: 1px solid var(--header-border);
    background: rgba(14, 18, 27, 0.97);
    color: #e2e8f0;
    font-family: "Plus Jakarta Sans", sans-serif;
    line-height: 1.5;
    backdrop-filter: blur(12px);
    box-shadow: 0 10px 20px -10px #0006;
    color-scheme: dark;
  }
  .header-inner {
    display: flex;
    align-items: center;
    gap: 16px;
    max-width: 1720px;
    margin: 0 auto;
  }
  .customer-header a,
  .customer-header button {
    transition:
      background-color 150ms,
      color 150ms,
      border-color 150ms;
  }
  .customer-header button {
    font: inherit;
  }
  .customer-header a:focus-visible,
  .customer-header button:focus-visible {
    outline: 2px solid #fb923c;
    outline-offset: 4px;
  }
  .header-brand {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }
  .brand-link {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .brand-logo {
    width: 40px;
    height: 40px;
    padding: 1px;
    border-radius: 12px;
    background: linear-gradient(135deg, #f59e0b, #ea580c, #e11d48);
    box-shadow: 0 6px 16px #7c2d122f;
  }
  .brand-logo > span {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    border-radius: 11px;
    background: #131722;
    color: #fb923c;
  }
  .brand-link:hover .brand-logo > span {
    background: transparent;
    color: white;
  }
  .brand-copy,
  .cart-copy,
  .profile-copy {
    display: flex;
    flex-direction: column;
  }
  .brand-copy strong {
    color: white;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.4px;
  }
  .brand-copy small {
    color: #94a3b8;
    font-size: 11px;
    letter-spacing: 0.3px;
  }
  .header-search {
    position: relative;
    width: 234px;
    flex: 0 1 234px;
    margin: 0;
  }
  .header-search > i {
    position: absolute;
    top: 50%;
    left: 12px;
    transform: translateY(-50%);
    color: #64748b;
    font-size: 12px;
    pointer-events: none;
  }
  .header-search input {
    width: 100%;
    min-width: 0;
    padding: 12px 36px 12px 32px;
    border: 1px solid var(--header-border);
    border-radius: 8px;
    background: #0e121b;
    color: #e2e8f0;
    font: inherit;
    font-size: 13px;
  }
  .header-search input::placeholder {
    color: #64748b;
  }
  .header-search input:focus {
    outline: 0;
    border-color: #f97316;
    box-shadow: 0 0 0 2px #f9731630;
  }
  .header-search input::-webkit-search-cancel-button {
    display: none;
  }
  .header-search kbd {
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    padding: 0 4px;
    border: 1px solid #ffffff1a;
    border-radius: 4px;
    background: var(--header-panel);
    color: #94a3b8;
    font:
      9.5px "JetBrains Mono",
      monospace;
    pointer-events: none;
  }
  .cart-pill {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
    min-height: 36px;
    padding: 5px 12px;
    border: 1px solid var(--header-border);
    border-radius: 8px;
    background: var(--header-panel);
  }
  .cart-pill:hover {
    background: #1a2130;
    border-color: #f9731666;
  }
  .cart-icon {
    position: relative;
    color: #fb923c;
    font-size: 14px;
  }
  .cart-badge {
    position: absolute;
    top: -8px;
    right: -8px;
    display: grid;
    place-items: center;
    min-width: 16px;
    height: 16px;
    padding: 0 3px;
    border: 1px solid #0e121b;
    border-radius: 20px;
    background: linear-gradient(to right, #ea580c, #d97706);
    color: white;
    font-size: 9px;
    font-weight: 700;
  }
  .cart-copy {
    line-height: 1.2;
  }
  .cart-copy strong {
    color: white;
    font-size: 11.5px;
  }
  .cart-copy small {
    margin-top: 2px;
    color: #94a3b8;
    font:
      10px "JetBrains Mono",
      monospace;
  }
  .table-badge {
    flex-shrink: 0;
    padding: 6px 12px;
    border: 1px solid #10b98155;
    border-radius: 20px;
    background: #10b98126;
    color: #34d399;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }
  .header-navigation {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }
  .header-navigation a {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-radius: 8px;
    color: #cbd5e1;
    white-space: nowrap;
    font-size: 12px;
    font-weight: 500;
  }
  .header-navigation a > i {
    color: #94a3b8;
    font-size: 12px;
  }
  .header-navigation a:hover {
    background: var(--header-panel);
    color: white;
  }
  .header-navigation a.active {
    background: linear-gradient(to right, #ea580c, #d97706);
    color: white;
    font-weight: 600;
    box-shadow: 0 4px 6px #43140755;
  }
  .header-navigation a.active > i {
    color: #fed7aa;
  }
  .hot-badge {
    padding: 0 5px;
    border: 1px solid #f973164d;
    border-radius: 20px;
    background: #f9731620;
    color: #fb923c;
    font-size: 9px;
    font-weight: 800;
    text-transform: uppercase;
  }
  .profile-wrapper {
    position: relative;
    flex-shrink: 0;
  }
  .icon-button {
    position: relative;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border: 1px solid var(--header-border);
    border-radius: 8px;
    background: var(--header-panel);
    color: #cbd5e1;
    font-size: 13px;
  }
  .icon-button:hover {
    background: #1a2130;
    color: white;
  }
  .notification-dot {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #f97316;
    box-shadow: 0 0 0 2px #0e121b;
  }
  .profile-panel {
    position: absolute;
    z-index: 10;
    right: 0;
    top: calc(100% + 12px);
    overflow: hidden;
    border: 1px solid var(--header-border);
    border-radius: 12px;
    background: var(--header-panel);
    box-shadow: 0 20px 40px #0009;
  }
  .header-divider {
    flex-shrink: 0;
    width: 1px;
    height: 24px;
    background: var(--header-border);
  }
  .profile-button {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: #e2e8f0;
    text-align: left;
  }
  .profile-button:hover {
    background: #131824b3;
  }
  .profile-avatar {
    position: relative;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border: 1px solid #ffffff33;
    border-radius: 50%;
    background: linear-gradient(45deg, #ea580c, #f59e0b, #facc15);
    color: white;
    font-size: 12px;
    font-weight: 700;
  }
  .online-dot {
    position: absolute;
    right: -2px;
    bottom: -2px;
    width: 10px;
    height: 10px;
    border: 2px solid #0e121b;
    border-radius: 50%;
    background: #10b981;
  }
  .profile-copy {
    line-height: 1.4;
  }
  .profile-copy strong {
    font-size: 12px;
  }
  .profile-copy small {
    color: #fbbf24;
    font-size: 9.5px;
    font-weight: 600;
  }
  .profile-copy small i {
    font-size: 8.5px;
  }
  .profile-chevron {
    margin-left: 2px;
    color: #64748b;
    font-size: 9.5px;
  }
  .profile-panel {
    width: 260px;
    padding: 16px;
    font-size: 12px;
  }
  .profile-panel strong {
    color: white;
  }
  .profile-panel p {
    margin: 8px 0 12px;
    color: #94a3b8;
  }
  .profile-panel a {
    color: #fb923c;
  }
  .navigation-toggle {
    display: none;
    flex-shrink: 0;
  }
  @media (min-width: 1680px) {
    .customer-header {
      padding-right: 32px;
      padding-left: 32px;
    }
    .header-inner {
      gap: 24px;
    }
    .header-search {
      width: 250px;
      flex-basis: 250px;
    }
    .header-navigation a {
      padding: 7px 14px;
      font-size: 13px;
    }
  }
  @media (max-width: 1599.98px) {
    .header-inner {
      flex-wrap: wrap;
    }
    .header-search {
      margin-left: auto;
    }
    .navigation-toggle {
      display: grid;
    }
    .header-navigation {
      display: none;
      flex-basis: 100%;
      flex-wrap: wrap;
      order: 1;
      margin-left: 0;
      padding-top: 12px;
      border-top: 1px solid var(--header-border);
    }
    .header-navigation.expanded {
      display: flex;
    }
  }
  @media (max-width: 767.98px) {
    .customer-header {
      padding: 12px 16px;
    }
    .header-inner {
      gap: 12px;
    }
    .header-brand {
      margin-right: auto;
    }
    .brand-copy strong {
      font-size: 15px;
    }
    .brand-copy small {
      font-size: 9px;
    }
    .profile-copy,
    .header-divider,
    .profile-chevron,
    .cart-copy {
      display: none;
    }
    .profile-button {
      padding: 0;
    }
    .header-search {
      order: 1;
      flex-basis: 100%;
      width: 100%;
    }
    .header-search input {
      padding-top: 10px;
      padding-bottom: 10px;
    }
    /* Mobile: điều hướng chuyển xuống thanh KioskNav cố định ở chân trang, nên ẩn cả hàng liên kết lẫn nút mở. */
    .navigation-toggle,
    .header-navigation,
    .header-navigation.expanded {
      display: none;
    }
    .cart-pill {
      justify-content: center;
      width: 36px;
      padding: 5px;
    }
    /* Làm mốc định vị cho bảng thông báo của NotificationBell trên mobile. */
    .header-inner {
      position: relative;
    }
  }
  @media (max-width: 399.98px) {
    .customer-header {
      padding-right: 12px;
      padding-left: 12px;
    }
    .header-inner {
      gap: 8px;
    }
    .brand-link {
      gap: 8px;
    }
    .brand-copy strong {
      font-size: 13px;
    }
    .brand-logo {
      width: 32px;
      height: 32px;
    }
    .profile-wrapper {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .customer-header a,
    .customer-header button {
      transition: none;
    }
  }
</style>
