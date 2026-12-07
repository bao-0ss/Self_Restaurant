<script lang="ts">
  import { page } from '$app/state';
  import type { Snippet } from 'svelte';
  import Header from '#lib/components/Header.svelte';
  import KioskNav from '#lib/components/KioskNav.svelte';
  import CartToast from '#lib/components/CartToast.svelte';

  let { children }: { children: Snippet } = $props();
  let tableCode = $derived(page.params.tableCode || 'A01');
</script>

<div class="kiosk-shell bg-warm text-navy min-vh-100">
  <Header {tableCode} showTableBadge />

  <main class="container-xl kiosk-main px-3 px-md-4 pt-4">
    {@render children()}
  </main>

  <CartToast {tableCode} />
  <KioskNav {tableCode} />
</div>

<style>
  .kiosk-main {
    padding-bottom: calc(6rem + env(safe-area-inset-bottom));
  }
</style>
