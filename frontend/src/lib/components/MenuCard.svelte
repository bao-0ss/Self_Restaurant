<script lang="ts">
  import type { MenuItem } from "#lib/types";
  import { money } from "#lib/utils";
  let {
    item,
    onAdd,
    compact = false,
  }: {
    item: MenuItem;
    onAdd?: (item: MenuItem) => void;
    compact?: boolean;
  } = $props();
  const gradientCount = 4;
  const emoji = ["🍛", "🍝", "🍜", "🍗", "🥗", "🍟", "🍑", "🍍", "☕", "🍮"];
</script>

<div class="menu-card card overflow-hidden">
  <div
    data-compact={compact}
    data-gradient={item.id % gradientCount}
    class="menu-visual position-relative d-flex align-items-center justify-content-center"
  >
    <span class="menu-emoji">{emoji[(item.id - 1) % emoji.length]}</span
    >{#if item.popular}<span
        class="menu-badge badge position-absolute top-0 start-0 m-3 text-uppercase fw-bold"
        >Bán chạy</span
      >{/if}
  </div>
  <div class="card-body">
    <div class="menu-category text-uppercase fw-bold mb-1">{item.category}</div>
    <h3 class="menu-name h6 fw-bold mb-0">{item.name}</h3>
    {#if !compact}<p class="menu-description small lh-base mb-0 mt-1">
        {item.description}
      </p>{/if}
    <div class="d-flex align-items-center justify-content-between gap-2 mt-3">
      <span class="menu-price fw-bold">{money(item.price)}</span
      >{#if onAdd}<button
          class="menu-add-button btn d-inline-grid flex-shrink-0 rounded-3 fw-bold"
          aria-label="Thêm {item.name}"
          onclick={() => onAdd?.(item)}>+</button
        >{/if}
    </div>
  </div>
</div>

<style>
  .menu-card {
    border: 1px solid var(--border);
    border-radius: 1rem;
    background: #fff;
    transition:
      transform 150ms ease,
      border-color 150ms ease,
      box-shadow 150ms ease;
  }

  .menu-card:hover {
    border-color: #f9c5b2;
    box-shadow: 0 0.75rem 1.5rem rgba(100, 116, 139, 0.15);
    transform: translateY(-0.125rem);
  }

  .menu-visual {
    height: 10rem;
  }

  .menu-visual[data-compact="true"] {
    height: 7rem;
  }

  .menu-visual[data-gradient="0"] {
    background: linear-gradient(135deg, #ffedd5, #fffbeb);
  }
  .menu-visual[data-gradient="1"] {
    background: linear-gradient(135deg, #dbeafe, #f0f9ff);
  }
  .menu-visual[data-gradient="2"] {
    background: linear-gradient(135deg, #d1fae5, #f7fee7);
  }
  .menu-visual[data-gradient="3"] {
    background: linear-gradient(135deg, #f3e8ff, #fdf4ff);
  }

  .menu-emoji {
    font-size: 3.75rem;
    transition: transform 150ms ease;
  }

  .menu-card:hover .menu-emoji {
    transform: scale(1.1);
  }

  .menu-visual[data-compact="true"] .menu-emoji {
    font-size: 3rem;
  }

  .menu-badge {
    padding: 0.375rem 0.625rem;
    border-radius: 50rem;
    background: var(--brand);
    color: #fff;
    font-size: 0.625rem;
    letter-spacing: 0.04em;
  }

  .menu-category {
    color: var(--subtle);
    font-size: 0.625rem;
    letter-spacing: 0.08em;
  }

  .menu-name {
    color: var(--navy);
  }

  .menu-description {
    display: -webkit-box;
    overflow: hidden;
    color: var(--muted);
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
  }

  .menu-price {
    color: var(--brand-dark);
  }

  .menu-add-button {
    place-items: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    background: #fff0e9;
    color: var(--brand-dark);
    font-size: 1.25rem;
    transition:
      background-color 150ms ease,
      color 150ms ease;
  }

  .menu-add-button:hover,
  .menu-add-button:focus-visible {
    background: var(--brand);
    color: #fff;
  }
</style>
