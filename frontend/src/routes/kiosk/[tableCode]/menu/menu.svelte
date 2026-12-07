<script lang="ts">
  import { page } from '$app/state';
  import MenuCard from '#lib/components/MenuCard.svelte';
  import { showCartToast } from '#lib/components/CartToast.svelte';
  import { getMenu } from '#lib/api';
  import { demoMenu } from '#lib/demo';
  import type { MenuItem } from '#lib/types';

  let table = $derived(page.params.tableCode || 'A01');
  let menu: MenuItem[] = $state(demoMenu);
  let category = $state('Tất cả');
  let query = $state('');
  const categories = [
    { name: 'Tất cả', icon: '🍽️' },
    { name: 'Món chính', icon: '🍛' },
    { name: 'Khai vị', icon: '🥗' },
    { name: 'Đồ uống', icon: '🍹' },
    { name: 'Tráng miệng', icon: '🍮' },
  ];

  $effect(() => {
    getMenu().then((items) => menu = items);
  });

  let filtered = $derived.by(() => {
    const q = query.trim().toLowerCase();
    return menu.filter(
      (item) =>
        (category === 'Tất cả' || item.category === category) &&
        (!q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)),
    );
  });

  const add = (item: MenuItem) => {
    const cart = JSON.parse(localStorage.getItem(`cart_${table}`) || '[]');
    const found = cart.find((x: MenuItem & { quantity: number }) => x.id === item.id);
    if (found) found.quantity++;
    else cart.push({ ...item, quantity: 1 });
    localStorage.setItem(`cart_${table}`, JSON.stringify(cart));
    showCartToast(item.name);
  };
</script>

<header class="mb-4 mb-md-5">
  <div class="eyebrow">Bàn {table}</div>
  <p class="text-muted text-small mb-0 mt-2">Nhấn dấu + để thêm món vào giỏ.</p>
</header>

<div class="menu-layout">
  <aside class="menu-sidebar" aria-label="Bộ lọc món ăn">
    <div class="menu-search position-relative">
      <span class="menu-search-icon" aria-hidden="true">🔍</span>
      <input
        type="search"
        class="form-control menu-search-input"
        placeholder="Tìm món ăn..."
        aria-label="Tìm kiếm món ăn"
        bind:value={query}
      />
      {#if query}
        <button
          class="menu-search-clear btn"
          aria-label="Xóa tìm kiếm"
          onclick={() => (query = '')}>✕</button>
      {/if}
    </div>

    <nav class="menu-category-list" aria-label="Danh mục món ăn">
      {#each categories as item (item.name)}
        <button
          class="menu-category-btn btn fw-semibold"
          class:active={category === item.name}
          aria-pressed={category === item.name}
          onclick={() => (category = item.name)}
        >
          <span aria-hidden="true">{item.icon}</span>
          {item.name}
        </button>
      {/each}
    </nav>
  </aside>

  <section class="menu-content">
    {#if filtered.length}
      <div class="row g-4">
        {#each filtered as item (item.id)}
          <div class="col-12 col-sm-6 col-lg-4"><MenuCard {item} onAdd={add} /></div>
        {/each}
      </div>
    {:else}
      <div class="menu-empty text-center py-5">
        <div class="menu-empty-icon" aria-hidden="true">🍽️</div>
        <p class="fw-semibold mb-1">Không tìm thấy món nào</p>
        <p class="text-muted text-small mb-3">Thử từ khóa khác hoặc chọn danh mục khác.</p>
        <button
          class="btn btn-light border"
          onclick={() => {
            query = '';
            category = 'Tất cả';
          }}>Xem tất cả món</button>
      </div>
    {/if}
  </section>
</div>

<style>
  .menu-layout {
    display: flex;
    gap: 2rem;
    align-items: flex-start;
  }

  .menu-sidebar {
    position: sticky;
    top: 1.5rem;
    display: flex;
    width: 15rem;
    flex-direction: column;
    flex-shrink: 0;
    gap: 1.25rem;
  }

  .menu-content {
    flex: 1;
    min-width: 0;
  }

  .menu-search-icon {
    position: absolute;
    top: 50%;
    left: 0.875rem;
    font-size: 0.875rem;
    opacity: 0.6;
    pointer-events: none;
    transform: translateY(-50%);
  }

  .menu-search-input {
    height: 2.75rem;
    padding-right: 2.5rem;
    padding-left: 2.5rem;
    border-color: var(--border);
    border-radius: 50rem;
    background: #fff;
  }

  .menu-search-input:focus {
    border-color: var(--brand);
    box-shadow: 0 0 0 0.25rem rgba(217, 119, 87, 0.15);
  }

  /* Ẩn nút xóa mặc định của trình duyệt để dùng nút tùy chỉnh. */
  .menu-search-input::-webkit-search-cancel-button {
    display: none;
  }

  .menu-search-clear {
    position: absolute;
    top: 50%;
    right: 0.375rem;
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    padding: 0;
    border-radius: 50%;
    color: var(--muted);
    transform: translateY(-50%);
  }

  .menu-search-clear:hover {
    background: #fff0e9;
    color: var(--brand-dark);
  }

  .menu-category-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .menu-category-btn {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    width: 100%;
    padding: 0.625rem 1rem;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    background: #fff;
    color: var(--muted);
    text-align: left;
    transition:
      background-color 150ms ease,
      border-color 150ms ease,
      color 150ms ease;
  }

  .menu-category-btn:hover {
    border-color: #f9c5b2;
    color: var(--navy);
  }

  .menu-category-btn.active {
    background: var(--navy);
    border-color: var(--navy);
    box-shadow: 0 0.125rem 0.25rem rgba(37, 59, 83, 0.14);
    color: #fff;
  }

  .menu-empty {
    border: 1px dashed var(--border);
    border-radius: 1rem;
    background: #fff;
  }

  .menu-empty-icon {
    margin-bottom: 0.5rem;
    font-size: 2.5rem;
  }

  /* Mobile: sidebar xếp lên trên, danh mục chuyển thành hàng cuộn ngang. */
  @media (max-width: 767.98px) {
    .menu-layout {
      flex-direction: column;
      gap: 1rem;
    }

    .menu-sidebar {
      position: static;
      width: 100%;
      gap: 0.75rem;
    }

    .menu-category-list {
      flex-direction: row;
      gap: 0.5rem;
      overflow-x: auto;
      padding-bottom: 0.25rem;
      scrollbar-width: none;
    }

    .menu-category-list::-webkit-scrollbar {
      display: none;
    }

    .menu-category-btn {
      width: auto;
      flex-shrink: 0;
      padding: 0.5rem 1rem;
      border-radius: 50rem;
    }
  }
</style>
