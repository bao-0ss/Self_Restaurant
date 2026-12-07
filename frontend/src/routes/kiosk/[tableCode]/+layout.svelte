<script lang="ts">
  import type { LayoutProps } from './$types';
  import KioskShell from './kiosk-shell.svelte';

  let { children }: LayoutProps = $props();
</script>

<KioskShell {children} />
