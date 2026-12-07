<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import { demoIngredients, demoRecipes, ingredientStock } from '#lib/staff-demo';
  import type { Recipe } from '#lib/types';
  import { formatNumber, money } from '#lib/utils';

  let search = $state('');
  let category = $state('all');
  let expanded = $state<number | null>(demoRecipes[0].menuItemId);

  const categories = [...new Set(demoRecipes.map((recipe) => recipe.category))];
  const ingredient = (id: number) => demoIngredients.find((item) => item.id === id);
  const emoji = ['🍛', '🍝', '🍜', '🍗', '🥗', '🍟', '🍑', '🍍', '☕', '🍮'];

  // Portions the current stock can still cover, limited by the scarcest ingredient.
  function portionsLeft(recipe: Recipe) {
    return Math.max(0, Math.min(...recipe.ingredients.map((line) => {
      const item = ingredient(line.ingredientId);
      return item ? Math.floor(ingredientStock(item) / line.quantity) : 0;
    })));
  }

  function limitingIngredient(recipe: Recipe) {
    let best = { name: '', portions: Infinity };
    for (const line of recipe.ingredients) {
      const item = ingredient(line.ingredientId);
      const portions = item ? Math.floor(ingredientStock(item) / line.quantity) : 0;
      if (portions < best.portions) best = { name: item?.name ?? '', portions };
    }
    return best.name;
  }

  const costPerPortion = (recipe: Recipe) => recipe.ingredients.reduce((sum, line) => sum + line.quantity * (ingredient(line.ingredientId)?.unitCost ?? 0), 0);

  let visible = $derived(demoRecipes.filter((recipe) =>
    (category === 'all' || recipe.category === category) &&
    (recipe.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      recipe.ingredients.some((line) => ingredient(line.ingredientId)?.name.toLowerCase().includes(search.trim().toLowerCase())))
  ));
</script>

<AppShell title="Công thức món" subtitle="Các món ăn và nguyên liệu cần dùng cho mỗi phần">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Bếp</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Món ăn &amp; định lượng</h1>
    </div>
    <span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · chưa có bảng công thức trong CSDL</span>
  </div>

  <div class="d-flex flex-wrap gap-2 mb-4">
    <input class="form-control form-control-sm recipe-search" placeholder="Tìm món hoặc nguyên liệu…" bind:value={search} aria-label="Tìm món hoặc nguyên liệu" />
    <div class="kitchen-filters d-flex gap-2 overflow-auto">
      <button type="button" class="btn btn-sm text-nowrap fw-bold {category === 'all' ? 'btn-secondary' : 'btn-light border'}" onclick={() => category = 'all'}>Tất cả</button>
      {#each categories as item (item)}
        <button type="button" class="btn btn-sm text-nowrap fw-bold {category === item ? 'btn-secondary' : 'btn-light border'}" onclick={() => category = item}>{item}</button>
      {/each}
    </div>
  </div>

  <div class="row g-4 align-items-start">
    {#each visible as recipe (recipe.menuItemId)}
      {@const portions = portionsLeft(recipe)}
      {@const open = expanded === recipe.menuItemId}
      <article class="col-12 col-xl-6">
        <div class="card">
          <button type="button" class="recipe-head btn w-100 text-start d-flex align-items-center gap-3 p-4 border-0" aria-expanded={open} onclick={() => expanded = open ? null : recipe.menuItemId}>
            <span class="recipe-emoji d-inline-grid rounded-3 flex-shrink-0">{emoji[(recipe.menuItemId - 1) % emoji.length]}</span>
            <span class="min-w-0 flex-grow-1">
              <span class="d-block fw-bold text-truncate">{recipe.name}</span>
              <span class="d-block text-caption text-subtle">{recipe.category} · {recipe.ingredients.length} nguyên liệu · {recipe.prepMinutes} phút</span>
            </span>
            <span class="text-end flex-shrink-0">
              <span class="d-block fw-bold {portions < 10 ? 'text-danger' : 'text-navy'}">{portions} phần</span>
              <span class="d-block text-caption text-subtle">còn làm được</span>
            </span>
            <i class="fa-solid fa-chevron-down recipe-chevron text-subtle ms-1" class:open aria-hidden="true"></i>
          </button>
          {#if open}
            <div class="card-body pt-0 px-4 pb-4">
              <table class="table table-sm align-middle mb-0 text-small">
                <thead><tr class="text-caption text-subtle text-uppercase"><th>Nguyên liệu</th><th class="text-end">Định lượng / phần</th><th class="text-end">Tồn kho</th></tr></thead>
                <tbody>
                  {#each recipe.ingredients as line (line.ingredientId)}
                    {@const item = ingredient(line.ingredientId)}
                    {#if item}
                      <tr>
                        <td class="fw-semibold">{item.name}</td>
                        <td class="text-end">{formatNumber(line.quantity, 3)} {item.unit}</td>
                        <td class="text-end" class:text-danger={ingredientStock(item) < item.minStock}>{formatNumber(ingredientStock(item))} {item.unit}</td>
                      </tr>
                    {/if}
                  {/each}
                </tbody>
              </table>
              <div class="mt-3 d-flex flex-wrap justify-content-between gap-2 text-caption">
                <span class="text-muted">Giá vốn nguyên liệu: <b class="text-navy">{money(costPerPortion(recipe))}</b> / phần</span>
                <span class="text-muted">Nguyên liệu giới hạn: <b class="text-navy">{limitingIngredient(recipe)}</b></span>
              </div>
            </div>
          {/if}
        </div>
      </article>
    {:else}
      <div class="col-12"><div class="card border-dashed p-5 text-center text-muted">Không tìm thấy món phù hợp.</div></div>
    {/each}
  </div>
</AppShell>

<style>
  .recipe-search {
    width: 18rem;
    max-width: 100%;
  }

  .recipe-head {
    border-radius: 1rem;
    color: var(--ink);
  }

  .recipe-head:hover {
    background: #fffaf7;
  }

  .recipe-emoji {
    place-items: center;
    width: 3rem;
    height: 3rem;
    background: #fff0e9;
    font-size: 1.5rem;
  }

  .recipe-chevron {
    transition: transform 150ms ease;
  }

  .recipe-chevron.open {
    transform: rotate(180deg);
  }
</style>
