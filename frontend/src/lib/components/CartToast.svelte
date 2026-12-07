<script module lang="ts">
  // Thanh thông báo nổi khi thêm món vào giỏ. Gọi showCartToast(tên món) từ bất kỳ trang nào;
  // <CartToast /> được đặt một lần trong kiosk-shell.svelte.
  const HIDE_AFTER_MS = 3000;

  const toast = $state({ visible: false, itemName: '', count: 0 });
  let hideTimer: ReturnType<typeof setTimeout> | undefined;

  export function showCartToast(itemName: string) {
    toast.count = toast.visible && toast.itemName === itemName ? toast.count + 1 : 1;
    toast.itemName = itemName;
    toast.visible = true;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideCartToast, HIDE_AFTER_MS);
  }

  export function hideCartToast() {
    clearTimeout(hideTimer);
    toast.visible = false;
  }
</script>

<script lang="ts">
  import { resolve } from '$app/paths';

  let { tableCode = 'A01' }: { tableCode?: string } = $props();
</script>

<div class="cart-toast-region" role="status" aria-live="polite">
  {#if toast.visible}
    <div class="cart-toast">
      <span class="cart-toast__icon" aria-hidden="true">✓</span>
      <div class="cart-toast__copy">
        <strong>Thêm thành công</strong>
        <span>{toast.itemName}{toast.count > 1 ? ` ×${toast.count}` : ''} đã vào giỏ hàng</span>
      </div>
      <a class="cart-toast__action" href={resolve('/kiosk/[tableCode]/cart', { tableCode })} onclick={hideCartToast}>Xem giỏ hàng</a>
      <button class="cart-toast__close" type="button" aria-label="Đóng thông báo" onclick={hideCartToast}>×</button>
    </div>
  {/if}
</div>

<style>
  /* Nằm ngay trên thanh KioskNav cố định ở chân trang. */
  .cart-toast-region {
    position: fixed;
    right: 0;
    bottom: calc(5rem + env(safe-area-inset-bottom));
    left: 0;
    z-index: 1035;
    display: flex;
    justify-content: center;
    padding: 0 1rem;
    pointer-events: none;
  }

  .cart-toast {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: min(100%, 28rem);
    padding: 0.75rem 0.75rem 0.75rem 1rem;
    border-radius: 1rem;
    background: var(--navy);
    color: #fff;
    box-shadow: 0 1rem 2rem rgba(15, 23, 42, 0.25);
    pointer-events: auto;
    animation: cart-toast-in 0.2s ease-out;
  }

  .cart-toast__icon {
    display: grid;
    flex-shrink: 0;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: #22c55e;
    font-weight: 700;
  }

  .cart-toast__copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    font-size: 0.875rem;
    line-height: 1.3;
  }

  .cart-toast__copy span {
    overflow: hidden;
    color: #cbd5e1;
    font-size: 0.8125rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .cart-toast__action {
    flex-shrink: 0;
    padding: 0.5rem 0.75rem;
    border-radius: 0.625rem;
    background: var(--brand);
    color: #fff;
    font-size: 0.8125rem;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
  }

  .cart-toast__action:hover,
  .cart-toast__action:focus-visible {
    background: var(--brand-dark);
  }

  .cart-toast__close {
    flex-shrink: 0;
    width: 1.75rem;
    height: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: #94a3b8;
    font-size: 1.25rem;
    line-height: 1;
  }

  .cart-toast__close:hover,
  .cart-toast__close:focus-visible {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
  }

  @keyframes cart-toast-in {
    from { opacity: 0; transform: translateY(0.5rem); }
    to { opacity: 1; transform: translateY(0); }
  }

  @media (prefers-reduced-motion: reduce) {
    .cart-toast { animation: none; }
  }
</style>
