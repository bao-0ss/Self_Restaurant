<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { demoBranches, demoPartners } from '#lib/staff-demo';
  import type { PartnerType } from '#lib/types';
  import { formatDate } from '#lib/utils';

  let search = $state('');
  let type = $state<'all' | PartnerType>('all');

  const branchName = (code: string) => demoBranches.find((branch) => branch.code === code)?.name.replace('Self Restaurant · ', '') ?? code;
  // Contracts that ended or end within 90 days need renewing.
  const expiringSoon = (date: string) => new Date(date).getTime() - Date.now() < 90 * 86400000;

  let visible = $derived(demoPartners.filter((partner) => {
    const query = search.trim().toLowerCase();
    return (type === 'all' || partner.type === type) &&
      [partner.name, partner.category, partner.contactName].some((value) => value.toLowerCase().includes(query));
  }));
</script>

<AppShell title="Nhà cung cấp & đối tác" subtitle="Thông tin liên hệ, hợp đồng và phạm vi hợp tác">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Giám đốc</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Nhà cung cấp &amp; đối tác</h1>
    </div>
    <span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · chưa có bảng đối tác trong CSDL</span>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Nhà cung cấp" value={String(demoPartners.filter((partner) => partner.type === 'Nhà cung cấp').length)} icon="🚚" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đối tác dịch vụ" value={String(demoPartners.filter((partner) => partner.type === 'Đối tác').length)} icon="🤝" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đang hợp tác" value={String(demoPartners.filter((partner) => partner.status === 'Đang hợp tác').length)} icon="✓" tone="green" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Hợp đồng cần gia hạn (≤ 90 ngày)" value={String(demoPartners.filter((partner) => expiringSoon(partner.contractUntil)).length)} icon="!" tone="purple" /></div>
  </div>

  <div class="d-flex flex-wrap gap-2 mb-3">
    <input class="form-control form-control-sm partner-search" placeholder="Tìm tên, mặt hàng, người liên hệ…" bind:value={search} aria-label="Tìm đối tác" />
    {#each [['all', 'Tất cả'], ['Nhà cung cấp', 'Nhà cung cấp'], ['Đối tác', 'Đối tác']] as item (item[0])}
      <button type="button" class="btn btn-sm text-nowrap fw-bold {type === item[0] ? 'btn-secondary' : 'btn-light border'}" onclick={() => type = item[0] as typeof type}>{item[1]}</button>
    {/each}
  </div>

  <section class="card">
    <div class="table-responsive">
      <table class="table align-middle mb-0 text-small">
        <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Tên</th><th>Loại</th><th>Liên hệ</th><th>Chi nhánh</th><th>Hợp đồng đến</th><th class="pe-4">Trạng thái</th></tr></thead>
        <tbody>
          {#each visible as partner (partner.id)}
            <tr>
              <td class="ps-4"><div class="fw-bold">{partner.name}</div><div class="text-caption text-subtle">{partner.category}</div></td>
              <td><span class="badge rounded-pill {partner.type === 'Nhà cung cấp' ? 'badge-brand' : 'bg-primary-subtle text-primary-emphasis'}">{partner.type}</span></td>
              <td><div class="fw-semibold">{partner.contactName}</div><div class="text-caption text-subtle"><a href="tel:{partner.phone.replace(/\s/g, '')}" rel="external">{partner.phone}</a> · <a href="mailto:{partner.email}" rel="external">{partner.email}</a></div></td>
              <td><div class="d-flex flex-wrap gap-1">{#each partner.branches as code (code)}<span class="badge badge-neutral rounded-pill" title={branchName(code)}>{code}</span>{/each}</div></td>
              <td><span class:text-danger={expiringSoon(partner.contractUntil)} class:fw-bold={expiringSoon(partner.contractUntil)}>{formatDate(partner.contractUntil)}</span></td>
              <td class="pe-4"><span class="badge rounded-pill {partner.status === 'Đang hợp tác' ? 'text-bg-success' : 'text-bg-secondary'}">{partner.status}</span></td>
            </tr>
          {:else}
            <tr><td colspan="6" class="text-center text-muted py-4">Không có đối tác phù hợp.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  </section>
</AppShell>

<style>
  .partner-search {
    width: 20rem;
    max-width: 100%;
  }
</style>
