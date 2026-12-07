<script lang="ts">
  import { resolve } from '$app/paths';
  import Header from '#lib/components/Header.svelte';
  import KioskNav from '#lib/components/KioskNav.svelte';
  import MenuCard from '#lib/components/MenuCard.svelte';
  import { getBranches, getMenu } from '#lib/api';
  import { demoBranch, demoMenu } from '#lib/demo';
  import type { Branch, MenuItem } from '#lib/types';
  import { money } from '#lib/utils';

  let branch: Branch = $state(demoBranch);
  let menu: MenuItem[] = $state(demoMenu);
  let category = $state('Tất cả');
  let search = $state('');
  let loaded = $state(false);
  const categories = ['Tất cả', 'Món chính', 'Khai vị', 'Đồ uống', 'Tráng miệng'];

  $effect(() => {
    if (!loaded) {
      loaded = true;
      Promise.all([getBranches(), getMenu()]).then(([branches, items]) => {
        branch = branches[0] ?? demoBranch;
        menu = items;
      });
    }
  });

  let filtered = $derived(menu.filter((item) =>
    (category === 'Tất cả' || item.category === category) &&
    item.name.toLocaleLowerCase('vi').includes(search.trim().toLocaleLowerCase('vi'))
  ));
</script>

<svelte:head>
  <title>Self Restaurant</title>
  <meta name="description" content="Menu hôm nay của Self Restaurant" />
</svelte:head>

<div class="landing-page min-vh-100 bg-warm text-navy">
  <Header bind:search />

  <main>
    <section class="container-xl landing-container hero-section">
      <div class="hero-copy">
        <div class="status-pill d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 text-caption fw-bold">
          <span class="status-dot"></span>
          Đang mở cửa · {branch.hours}
        </div>
        <h1 class="hero-title fw-bold text-navy">Ăn ngon,<br /><span class="text-brand">sống trọn.</span></h1>
        <p class="hero-description text-muted">Món ngon làm từ những điều tử tế. Đặt món tại bàn nhanh chóng, không cần chờ đợi.</p>
        <div class="d-flex flex-wrap gap-3 mt-4">
          <a href={resolve('/kiosk/[tableCode]', { tableCode: 'A01' })} class="btn btn-primary rounded-3 px-4 py-3 fw-bold shadow-sm">Đặt món tại bàn <span class="ms-2">→</span></a>
          <a href="#menu" class="btn btn-outline-secondary rounded-3 bg-white px-4 py-3 fw-bold">Xem thực đơn</a>
        </div>
        <div class="d-flex align-items-center gap-4 mt-5 text-small">
          <div>
            <div class="fw-bold text-navy">4.9/5 <span class="text-warning">★</span></div>
            <div class="mt-1 text-caption text-subtle">2.4k đánh giá</div>
          </div>
          <div class="hero-divider"></div>
          <div>
            <div class="fw-bold text-navy">15 phút</div>
            <div class="mt-1 text-caption text-subtle">Thời gian phục vụ</div>
          </div>
        </div>
      </div>

      <div class="hero-visual position-relative d-flex align-items-center justify-content-center overflow-hidden rounded-4">
        <div class="hero-orb hero-orb-top"></div>
        <div class="hero-orb hero-orb-bottom"></div>
        <div class="hero-emoji position-relative">🍛</div>
        <div class="favorite-card position-absolute bottom-0 start-0 m-4 rounded-4 bg-white p-3 shadow-sm">
          <div class="text-tiny fw-bold text-subtle">MÓN ĐƯỢC YÊU THÍCH</div>
          <div class="mt-1 fw-bold">Cơm tấm sườn nướng</div>
          <div class="mt-1 text-small fw-bold text-brand">{money(68000)}</div>
        </div>
      </div>
    </section>

    <section id="menu" class="menu-section border-top">
      <div class="container-xl landing-container py-5 py-md-6">
        <div class="d-flex flex-wrap align-items-end justify-content-between gap-3">
          <div>
            <div class="eyebrow">Hôm nay ăn gì?</div>
            <h2 class="mt-2 mb-0 fw-bold">Thực đơn của chúng tôi</h2>
          </div>
          <a href={resolve('/kiosk/[tableCode]/menu', { tableCode: 'A01' })} class="text-small fw-bold text-brand">Xem toàn bộ menu →</a>
        </div>
        <div class="category-strip d-flex gap-2 overflow-auto mt-4 pb-2">
          {#each categories as item (item)}
            <button class:category-active={category === item} class:category-inactive={category !== item} class="category-pill flex-shrink-0 rounded-pill border-0 px-3 py-2 text-small fw-semibold" onclick={() => category = item}>{item}</button>
          {/each}
        </div>
        <div class="menu-grid mt-4">
          {#each filtered.slice(0, 8) as item (item.id)}
            <MenuCard {item} compact />
          {:else}
            <p class="text-muted" role="status">Không tìm thấy món phù hợp. Hãy thử tên món khác hoặc đổi danh mục.</p>
          {/each}
        </div>
      </div>
    </section>

    <section id="story" class="container-xl landing-container py-5 py-md-6">
      <div class="story-panel rounded-4 bg-navy p-4 p-md-5 text-white">
        <div class="story-grid">
          <div>
            <div class="text-caption fw-bold text-warning text-uppercase">Từ căn bếp của Self</div>
            <h2 class="mt-3 mb-0 story-title fw-bold">Mỗi món ăn là một câu chuyện nhỏ.</h2>
          </div>
          <p class="align-self-end mb-0 text-small story-copy">Chúng tôi tin rằng một bữa ăn ngon không chỉ nằm ở hương vị. Đó là những nguyên liệu tươi mỗi ngày, căn bếp sạch sẽ, và sự chăm chút trong từng chi tiết. Cảm ơn bạn đã ghé Self.</p>
        </div>
      </div>
    </section>
  </main>

  <KioskNav mobileOnly />
</div>

<style>
  .landing-container { max-width: 1280px; }
  .hero-section { display: grid; gap: 2rem; padding-top: 2rem; padding-bottom: 4rem; }
  .hero-copy { align-self: center; }
  .status-pill { background: #fff2ec; color: var(--brand-dark); }
  .status-dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: #22c55e; }
  .hero-title { max-width: 40rem; margin: 1.25rem 0 0; font-size: clamp(3.25rem, 9vw, 6rem); line-height: 1.05; letter-spacing: -0.055em; }
  .hero-description { max-width: 32rem; margin: 1.5rem 0 0; line-height: 1.75; }
  .hero-divider { width: 1px; height: 2rem; background: var(--border); }
  .hero-visual { min-height: 22.5rem; background: linear-gradient(135deg, #ffeadf, #fff7eb 54%, #f8e4d7); }
  .hero-orb { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.45); }
  .hero-orb-top { width: 12rem; height: 12rem; top: -2.5rem; right: -2.5rem; }
  .hero-orb-bottom { width: 14rem; height: 14rem; bottom: -4rem; left: -2.5rem; background: rgba(253, 186, 116, 0.28); }
  .hero-emoji { font-size: clamp(8rem, 24vw, 13rem); line-height: 1; filter: drop-shadow(0 1rem 1.5rem rgba(37, 59, 83, 0.12)); }
  .favorite-card { z-index: 1; }
  .menu-section { background: #fff; }
  .category-strip { scrollbar-width: thin; }
  .category-pill { transition: background-color 0.2s ease, color 0.2s ease; }
  .category-active { background: var(--navy); color: #fff; }
  .category-inactive { background: #f1f5f9; color: var(--muted); }
  .category-inactive:hover { background: #fff2ec; color: var(--brand-dark); }
  .menu-grid { display: grid; gap: 1.25rem; }
  .story-title { max-width: 32rem; }
  .story-copy { max-width: 34rem; color: #cbd5e1; line-height: 1.9; }

  /* Chừa chỗ cho thanh điều hướng kiosk cố định ở chân trang trên điện thoại. */
  @media (max-width: 767.98px) {
    .landing-page { padding-bottom: calc(5rem + env(safe-area-inset-bottom)); }
  }

  @media (min-width: 768px) {
    .hero-section { grid-template-columns: 1.1fr 0.9fr; align-items: center; padding-top: 4rem; padding-bottom: 6rem; }
    .hero-visual { min-height: 30rem; }
    .menu-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .story-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5rem; }
    .py-md-6 { padding-top: 5rem !important; padding-bottom: 5rem !important; }
  }

  @media (min-width: 992px) {
    .menu-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
</style>
