<script lang="ts">
  let { label, value, note = '', icon = '↗', tone = 'orange' }: { label: string; value: string; note?: string; icon?: string; tone?: 'orange' | 'blue' | 'green' | 'purple' } = $props();
</script>
<div class="stat-card card">
  <div class="d-flex align-items-start justify-content-between"><div class:stat-icon-orange={tone === 'orange'} class:stat-icon-blue={tone === 'blue'} class:stat-icon-green={tone === 'green'} class:stat-icon-purple={tone === 'purple'} class="stat-icon d-inline-grid rounded-3">{icon}</div>{#if note}<span class="stat-note badge rounded-pill fw-bold">{note}</span>{/if}</div>
  <div class="stat-value fw-bold">{value}</div>
  <div class="stat-label fw-medium mt-1">{label}</div>
</div>

<style>
  .stat-card {
    border: 1px solid var(--border);
    border-radius: 1rem;
    background: #fff;
    padding: 1.25rem;
  }

  .stat-icon {
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
  }

  .stat-icon-orange { background: #ffedd5; color: #ea580c; }
  .stat-icon-blue { background: #dbeafe; color: #2563eb; }
  .stat-icon-green { background: #d1fae5; color: #059669; }
  .stat-icon-purple { background: #f3e8ff; color: #9333ea; }

  .stat-note {
    padding: 0.375rem 0.5rem;
    background: #ecfdf5;
    color: #059669;
    font-size: 0.625rem;
  }

  .stat-value {
    margin-top: 1.25rem;
    color: var(--navy);
    font-size: 1.5rem;
    letter-spacing: -0.02em;
  }

  .stat-label {
    color: var(--subtle);
    font-size: 0.75rem;
  }
</style>
