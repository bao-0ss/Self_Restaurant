<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { getMenu, getKioskState } from '#lib/api';
  import MenuCard from '#lib/components/MenuCard.svelte';
  import { showCartToast } from '#lib/components/CartToast.svelte';
  import { demoMenu } from '#lib/demo';
  import type { MenuItem } from '#lib/types';

  let table = $derived(page.params.tableCode || 'A01');
  let menu: MenuItem[] = $state(demoMenu);
  let loaded = $state(false);

  $effect(() => {
    if (!loaded) {
      loaded = true;
      Promise.all([getMenu(), getKioskState(table)]).then(([items, session]) => {
        menu = items;
        if (session.orders.length) goto(resolve('/kiosk/[tableCode]/orders', { tableCode: table }), { replaceState: true });
      });
    }
  });

  const add = (item: MenuItem) => {
    const cart = JSON.parse(localStorage.getItem(`cart_${table}`) || '[]');
    const found = cart.find((x: MenuItem & { quantity: number }) => x.id === item.id);
    if (found) found.quantity += 1;
    else cart.push({ ...item, quantity: 1 });
    localStorage.setItem(`cart_${table}`, JSON.stringify(cart));
    showCartToast(item.name);
  };
</script>

<svelte:head><title>Đặt món · Bàn {table}</title></svelte:head>

<section class="kiosk-welcome bg-navy rounded-4 text-white p-4 p-md-5 mb-4 mb-md-5">
  <div class="eyebrow kiosk-welcome__eyebrow">Xin chào, bàn {table}</div>
  <h1 class="display-6 fw-bold mt-2 mb-0">Hôm nay mình ăn gì?</h1>
  <p class="text-light opacity-75 mb-0 mt-2">Chọn món yêu thích, bếp sẽ chuẩn bị ngay.</p>
</section>

<div class="d-flex align-items-end justify-content-between gap-3 mb-4">
  <div>
    <div class="eyebrow">Menu hôm nay</div>
    <h2 class="h3 fw-bold text-navy mt-1 mb-0">Món được phục vụ</h2>
  </div>
  <span class="text-caption text-subtle flex-shrink-0">{menu.length} món</span>
</div>

<div class="row g-4">
  {#each menu as item (item.id)}
    <div class="col-12 col-sm-6 col-lg-4"><MenuCard {item} onAdd={add} /></div>
  {/each}
</div>

<style>
  .kiosk-welcome {
    background-image: linear-gradient(135deg, rgba(37, 59, 83, 1), rgba(37, 59, 83, 0.9));
  }

  .kiosk-welcome__eyebrow {
    color: #fdc4ac;
  }
</style>
