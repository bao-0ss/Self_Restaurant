<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { submitOrder } from '#lib/api';
  import type { CartItem } from '#lib/types';
  import { cartTotal, money } from '#lib/utils';

  let table = $derived(page.params.tableCode || 'A01');
  let cart: CartItem[] = $state([]);
  let sending = $state(false);
  let sent = $state(false);
  let error = $state('');

  $effect(() => {
    try {
      cart = JSON.parse(localStorage.getItem(`cart_${table}`) || '[]');
    } catch {
      cart = [];
    }
  });

  const update = (item: CartItem, diff: number) => {
    item.quantity += diff;
    if (item.quantity <= 0) cart = cart.filter((x) => x.id !== item.id);
    localStorage.setItem(`cart_${table}`, JSON.stringify(cart));
  };

  async function sendOrder() {
    if (!cart.length) return;
    sending = true;
    try {
      await submitOrder(table, { items: cart.map((x) => ({ menuItemId: x.id, quantity: x.quantity })) });
      localStorage.removeItem(`cart_${table}`);
      cart = [];
      sent = true;
      setTimeout(() => goto(resolve('/kiosk/[tableCode]/orders', { tableCode: table })), 900);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Không thể gửi đơn hàng';
    } finally {
      sending = false;
    }
  }
</script>

<header class="mb-4 mb-md-5">
  <div class="eyebrow">Bàn {table}</div>
  <h1 class="display-6 fw-bold text-navy mt-1 mb-0">Giỏ món</h1>
  {#if error}<div class="alert alert-danger mt-3 mb-0 py-2 px-3 text-small fw-semibold" role="alert">{error}</div>{/if}
</header>

{#if sent}
  <section class="card cart-state cart-state--success border-success-subtle bg-success-subtle text-center p-4 p-md-5">
    <div class="display-3 text-success">✓</div>
    <h2 class="h4 fw-bold text-success-emphasis mt-3">Đã gửi món xuống bếp!</h2>
    <p class="text-success-emphasis text-small mb-0 mt-2">Đang chuyển bạn đến trạng thái đơn hàng.</p>
  </section>
{:else if cart.length === 0}
  <section class="card cart-state border-dashed text-center p-4 p-md-5">
    <div class="display-3">🛒</div>
    <h2 class="h4 fw-bold text-navy mt-3">Giỏ món đang trống</h2>
    <p class="text-muted text-small mb-0 mt-2">Chọn món từ thực đơn để bắt đầu.</p>
    <a href={resolve('/kiosk/[tableCode]/menu', { tableCode: table })} class="btn btn-primary mt-4 px-4 py-2 fw-bold">Xem thực đơn</a>
  </section>
{:else}
  <div class="row g-4 cart-layout">
    <div class="col-12 col-lg cart-layout__items">
      <div class="d-flex flex-column gap-3">
        {#each cart as item (item.id)}
          <article class="card cart-item p-3">
            <div class="d-flex align-items-center gap-3">
              <div class="cart-item__icon d-grid flex-shrink-0 rounded-3 bg-warning-subtle fs-2">🍛</div>
              <div class="min-w-0 flex-grow-1">
                <h3 class="h6 text-navy fw-bold text-truncate mb-1">{item.name}</h3>
                <div class="text-small fw-semibold text-brand">{money(item.price)}</div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-light border cart-item__quantity-btn fs-5" aria-label="Giảm số lượng" onclick={() => update(item, -1)}>−</button>
                <span class="cart-item__quantity text-center fw-bold">{item.quantity}</span>
                <button class="btn btn-primary cart-item__quantity-btn fs-5" aria-label="Tăng số lượng" onclick={() => update(item, 1)}>+</button>
              </div>
            </div>
          </article>
        {/each}
      </div>
    </div>

    <aside class="col-12 col-lg-auto cart-layout__summary">
      <div class="card cart-summary p-4">
        <h2 class="h6 text-navy fw-bold mb-0">Tóm tắt đơn</h2>
        <div class="d-flex justify-content-between text-small text-muted mt-4"><span>Tạm tính</span><span>{money(cartTotal(cart))}</span></div>
        <div class="d-flex justify-content-between text-small text-muted mt-2"><span>Phí phục vụ (5%)</span><span>{money(cartTotal(cart) * .05)}</span></div>
        <div class="border-top border-dashed my-3"></div>
        <div class="d-flex justify-content-between fw-bold"><span>Tổng cộng</span><span class="text-brand">{money(cartTotal(cart) * 1.05)}</span></div>
        <button class="btn btn-primary w-100 mt-4 py-2 fw-bold" disabled={sending} onclick={sendOrder}>{sending ? 'Đang gửi…' : 'Gửi món xuống bếp'}</button>
      </div>
    </aside>
  </div>
{/if}

<style>
  .cart-state {
    border-radius: 1rem;
  }

  .cart-layout__summary {
    width: 100%;
  }

  .cart-summary {
    height: fit-content;
  }

  .cart-item__icon {
    place-items: center;
    width: 4rem;
    height: 4rem;
  }

  .cart-item__quantity-btn {
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
  }

  .cart-item__quantity {
    width: 1.25rem;
  }

  @media (min-width: 992px) {
    .cart-layout__summary {
      width: 360px;
    }
  }
</style>
