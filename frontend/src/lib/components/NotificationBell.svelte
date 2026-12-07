<script lang="ts">
  import { resolve } from "$app/paths";

  let { tableCode = "A01" }: { tableCode?: string } = $props();
  let open = $state(false);
  let wrapper: HTMLDivElement;
  let toggle: HTMLButtonElement;
  // Thông báo minh họa từ bản thiết kế; sửa danh sách này để thay đổi nội dung thông báo.
  let notifications = $state([
    {
      id: 1,
      title: "Món ăn đã sẵn sàng",
      description: "Bò bít tết sốt tiêu đang được mang ra bàn 14.",
      time: "2 phút trước",
      icon: "fa-solid fa-utensils",
      tone: "ready",
      unread: true,
    },
    {
      id: 2,
      title: "Bếp đang chế biến",
      description: "Salad cá hồi đang được chuẩn bị.",
      time: "8 phút trước",
      icon: "fa-solid fa-fire-burner",
      tone: "cooking",
      unread: true,
    },
    {
      id: 3,
      title: "Đặt bàn thành công",
      description: "Bàn 14 – Terrace Bay, 19:00 hôm nay.",
      time: "1 giờ trước",
      icon: "fa-regular fa-calendar-check",
      tone: "reservation",
      unread: false,
    },
  ]);
  let hasUnread = $derived(notifications.some((item) => item.unread));

  function closeOutside(event: MouseEvent) {
    if (event.target instanceof Node && !wrapper?.contains(event.target))
      open = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && open) {
      open = false;
      toggle?.focus();
    }
  }
</script>

<svelte:window onclick={closeOutside} onkeydown={handleKeydown} />

<div class="notification-wrapper" bind:this={wrapper}>
  <button
    bind:this={toggle}
    class="icon-button"
    type="button"
    aria-label="Thông báo món ăn và bàn"
    aria-expanded={open}
    aria-controls="customer-notifications"
    onclick={() => (open = !open)}
  >
    <i class="fa-regular fa-bell" aria-hidden="true"></i>{#if hasUnread}<span
        class="notification-dot"
      ></span>{/if}
  </button>
  {#if open}
    <div id="customer-notifications" class="notification-panel">
      <div class="notification-heading">
        <strong>Thông báo</strong><button
          type="button"
          onclick={() => notifications.forEach((item) => (item.unread = false))}
          >Đánh dấu đã đọc</button
        >
      </div>
      <ul class="notification-list" aria-label="Danh sách thông báo">
        {#each notifications as item (item.id)}
          <li>
            <button
              type="button"
              class="notification-item"
              class:read={!item.unread}
              aria-label={`${item.title}. ${item.description}${item.unread ? " Chưa đọc." : " Đã đọc."}`}
              onclick={() => (item.unread = false)}
            >
              <span class="notification-icon {item.tone}"
                ><i class={item.icon} aria-hidden="true"></i></span
              >
              <span class="notification-copy"
                ><strong>{item.title}</strong><span>{item.description}</span
                ><small>{item.time}</small></span
              >
              {#if item.unread}<span class="unread-dot" aria-hidden="true"
                ></span>{/if}
            </button>
          </li>
        {/each}
      </ul>

      <a
        class="notification-footer"
        href={resolve("/kiosk/[tableCode]/orders", { tableCode })}
        onclick={() => (open = false)}>Xem trạng thái đơn hàng</a
      >
    </div>
  {/if}
</div>

<style>
  .notification-wrapper {
    --header-panel: #131824;
    --header-border: rgba(255, 255, 255, 0.08);
    position: relative;
    flex-shrink: 0;
  }
  .notification-wrapper a,
  .notification-wrapper button {
    transition:
      background-color 150ms,
      color 150ms,
      border-color 150ms;
  }
  .notification-wrapper button {
    font: inherit;
  }
  .notification-wrapper a:focus-visible,
  .notification-wrapper button:focus-visible {
    outline: 2px solid #fb923c;
    outline-offset: 4px;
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
  .notification-panel {
    position: absolute;
    z-index: 10;
    right: 0;
    top: calc(100% + 12px);
    width: 320px;
    overflow: hidden;
    border: 1px solid var(--header-border);
    border-radius: 12px;
    background: var(--header-panel);
    box-shadow: 0 20px 40px #0009;
  }
  .notification-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 12px 16px;
    border-bottom: 1px solid var(--header-border);
  }
  .notification-heading strong {
    color: white;
    font-size: 13px;
  }
  .notification-heading button {
    padding: 0;
    border: 0;
    background: none;
    color: #fb923c;
    font-size: 11px;
  }
  .notification-heading button:hover {
    color: #fdba74;
  }
  .demo-label {
    margin: 0;
    padding: 8px 16px 4px;
    color: #94a3b8;
    font-size: 10px;
  }
  .notification-list {
    max-height: 320px;
    overflow-y: auto;
    margin: 0;
    padding: 4px 0;
    list-style: none;
  }
  .notification-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    padding: 10px 16px;
    border: 0;
    background: transparent;
    color: #e2e8f0;
    text-align: left;
  }
  .notification-item:hover {
    background: #1a2130;
  }
  .notification-item.read {
    opacity: 0.75;
  }
  .notification-icon {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    margin-top: 2px;
    border-radius: 8px;
    font-size: 12px;
  }
  .ready {
    background: #10b98126;
    color: #34d399;
  }
  .cooking {
    background: #f9731626;
    color: #fb923c;
  }
  .reservation {
    background: #0ea5e926;
    color: #38bdf8;
  }
  .notification-copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .notification-copy strong {
    font-size: 12px;
    font-weight: 600;
  }
  .notification-copy > span {
    color: #94a3b8;
    font-size: 11px;
  }
  .notification-copy small {
    color: #94a3b8;
    font:
      10px "JetBrains Mono",
      monospace;
  }
  .unread-dot {
    flex-shrink: 0;
    width: 8px;
    height: 8px;
    margin-top: 6px;
    border-radius: 50%;
    background: #f97316;
  }
  .notification-footer {
    display: block;
    padding: 10px 16px;
    border-top: 1px solid var(--header-border);
    color: #cbd5e1;
    text-align: center;
    font-size: 11.5px;
  }
  .notification-footer:hover {
    background: #1a2130;
    color: white;
  }
  /* Mobile: bảng thông báo bám theo cả hàng header (Header.svelte đặt .header-inner là position: relative) để không tràn ra ngoài màn hình. */
  @media (max-width: 767.98px) {
    .notification-wrapper {
      position: static;
    }
    .notification-panel {
      top: 48px;
      right: 0;
      width: min(320px, calc(100vw - 32px));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .notification-wrapper a,
    .notification-wrapper button {
      transition: none;
    }
  }
</style>
