<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import MenuCard from '#lib/components/MenuCard.svelte';
  import { getMenu } from '#lib/api';
  import { demoMenu } from '#lib/demo';
  import type { MenuItem } from '#lib/types';

  let menu: MenuItem[] = $state(demoMenu);
  $effect(() => { getMenu().then((x) => menu = x); });
</script>

<AppShell title="Menu hôm nay" subtitle="Cập nhật món phục vụ và số lượng còn lại">
  <div class="mb-5 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Vận hành</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Món phục vụ hôm nay</h1>
    </div>
    <button class="btn btn-primary px-4 py-3 text-small fw-bold">+ Thêm món</button>
  </div>

  <div class="row g-4">
    {#each menu as item (item.id)}
      <div class="col-12 col-sm-6 col-lg-3">
        <MenuCard {item} compact />
        <div class="mt-2 d-flex align-items-center justify-content-between px-1 text-caption">
          <span class="text-subtle">Còn lại: <b class="text-muted">{item.remaining ?? 0}</b></span>
          <button class="btn btn-link p-0 text-brand text-decoration-none fw-bold text-caption">Chỉnh sửa</button>
        </div>
      </div>
    {/each}
  </div>
</AppShell>
