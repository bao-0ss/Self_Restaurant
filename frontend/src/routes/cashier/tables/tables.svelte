<script lang="ts">
  import { page } from '$app/state';
  import { resolve } from '$app/paths';
  import QRCode from 'qrcode';
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getTables } from '#lib/api';
  import { getSessionUser } from '#lib/auth/session';
  import { getPreferences } from '#lib/preferences';
  import { demoTables } from '#lib/staff-demo';
  import type { TableState, TableStatus } from '#lib/types';
  import { duration, formatTime, money } from '#lib/utils';

  let tables: TableStatus[] = $state(demoTables);
  let usingDemo = $state(false);
  let filter = $state<'all' | TableState>('all');
  let updatedAt = $state(new Date());
  let qrTable = $state<TableStatus | null>(null);
  let qrImage = $state('');

  const refreshSeconds = getPreferences(getSessionUser()?.username).refreshSeconds;

  async function load() {
    try {
      tables = await getTables();
      usingDemo = false;
    } catch {
      usingDemo = true;
    }
    updatedAt = new Date();
  }

  $effect(() => {
    load();
    const timer = setInterval(load, refreshSeconds * 1000);
    return () => clearInterval(timer);
  });

  const stateLabel: Record<TableState, string> = { Free: 'Bàn trống', Serving: 'Đang phục vụ', Waiting: 'Chờ thanh toán' };
  const stateTone: Record<TableState, string> = { Free: 'table-free', Serving: 'table-serving', Waiting: 'table-waiting' };

  let occupied = $derived(tables.filter((table) => table.state !== 'Free'));
  let visible = $derived(filter === 'all' ? tables : tables.filter((table) => table.state === filter));
  let openTotal = $derived(occupied.reduce((sum, table) => sum + table.total, 0));
  let kioskUrl = $derived(qrTable ? new URL(resolve('/kiosk/[tableCode]', { tableCode: qrTable.code }), page.url.origin).href : '');

  async function showQr(table: TableStatus) {
    qrTable = table;
    qrImage = '';
    qrImage = await QRCode.toDataURL(new URL(resolve('/kiosk/[tableCode]', { tableCode: table.code }), page.url.origin).href, { width: 320, margin: 1, color: { dark: '#253b53' } });
  }

  function printQr() {
    if (!qrTable || !qrImage) return;
    const popup = window.open('', '_blank', 'width=420,height=560');
    if (!popup) return;
    popup.document.title = `QR bàn ${qrTable.code}`;
    popup.document.body.style.cssText = 'font-family:sans-serif;text-align:center;padding:24px';
    const heading = popup.document.createElement('h2');
    heading.textContent = `Bàn ${qrTable.code}`;
    const image = popup.document.createElement('img');
    image.src = qrImage;
    image.width = 300;
    const caption = popup.document.createElement('p');
    caption.textContent = 'Quét mã để xem menu và gọi món';
    popup.document.body.append(heading, image, caption);
    image.onload = () => popup.print();
  }
</script>

<svelte:window onkeydown={(event) => { if (event.key === 'Escape') qrTable = null; }} />

<AppShell title="Sơ đồ bàn" subtitle="Theo dõi bàn khách đang sử dụng sau khi quét mã QR">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Thu ngân</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Bàn đang sử dụng</h1>
    </div>
    <div class="d-flex align-items-center gap-2 text-caption text-subtle">
      {#if usingDemo}<span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo</span>{/if}
      <span>Cập nhật {formatTime(updatedAt.toISOString())}</span>
      <button type="button" class="btn btn-light border btn-sm fw-bold" onclick={load}><i class="fa-solid fa-rotate-right me-1" aria-hidden="true"></i>Làm mới</button>
    </div>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Tổng số bàn" value={String(tables.length)} icon="▦" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đang có khách" value={String(occupied.length)} icon="♙" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Chờ thanh toán" value={String(tables.filter((table) => table.state === 'Waiting').length)} icon="₫" tone="purple" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Tạm tính đang mở" value={money(openTotal)} icon="↗" tone="green" /></div>
  </div>

  <div class="kitchen-filters d-flex gap-2 overflow-auto mb-4">
    {#each [['all', 'Tất cả'], ['Serving', 'Đang phục vụ'], ['Waiting', 'Chờ thanh toán'], ['Free', 'Bàn trống']] as item (item[0])}
      <button type="button" class="btn btn-sm text-nowrap fw-bold {filter === item[0] ? 'btn-secondary' : 'btn-light border'}" onclick={() => filter = item[0] as typeof filter}>{item[1]}</button>
    {/each}
  </div>

  <div class="row g-4">
    {#each visible as table (table.code)}
      <article class="col-12 col-sm-6 col-xl-4">
        <div class="table-card card h-100 {stateTone[table.state]}">
          <div class="card-body p-4 d-flex flex-column">
            <div class="d-flex align-items-start justify-content-between gap-3">
              <div class="d-flex align-items-center gap-3">
                <span class="table-code d-inline-grid rounded-3 fw-bold">{table.code}</span>
                <div>
                  <div class="fw-bold">Bàn {table.code}</div>
                  <div class="text-caption text-subtle">{table.seats} ghế</div>
                </div>
              </div>
              <span class="table-badge badge rounded-pill px-3 py-2">{stateLabel[table.state]}</span>
            </div>

            {#if table.state === 'Free'}
              <p class="mt-4 mb-0 text-small text-muted flex-grow-1">Bàn đang trống. Khách quét mã QR trên bàn để bắt đầu gọi món.</p>
            {:else}
              <dl class="table-facts mt-4 mb-0 row g-2 text-small flex-grow-1">
                <dt class="col-6 text-muted fw-normal">Mở phiên</dt><dd class="col-6 text-end fw-semibold mb-0">{table.openedAt ? `${formatTime(table.openedAt)} · ${duration(table.openedAt)}` : '—'}</dd>
                <dt class="col-6 text-muted fw-normal">Số đơn</dt><dd class="col-6 text-end fw-semibold mb-0">{table.orderCount}</dd>
                <dt class="col-6 text-muted fw-normal">Món chưa phục vụ</dt><dd class="col-6 text-end fw-semibold mb-0">{table.pendingItems}</dd>
                <dt class="col-6 text-muted fw-normal">Tạm tính</dt><dd class="col-6 text-end fw-bold text-navy mb-0">{money(table.total)}</dd>
              </dl>
            {/if}

            <div class="mt-4 d-flex gap-2">
              {#if table.state !== 'Free'}
                <a href={resolve(`/cashier?table=${encodeURIComponent(table.code)}`)} class="btn btn-light border flex-grow-1 py-2 text-small fw-bold">Hóa đơn</a>
                <a href={resolve(`/cashier/checkout?table=${encodeURIComponent(table.code)}`)} class="btn btn-primary flex-grow-1 py-2 text-small fw-bold">Thanh toán</a>
              {/if}
              <button type="button" class="btn btn-light border py-2 px-3 text-small fw-bold {table.state === 'Free' ? 'flex-grow-1' : ''}" onclick={() => showQr(table)} aria-label="Mã QR bàn {table.code}"><i class="fa-solid fa-qrcode" aria-hidden="true"></i>{#if table.state === 'Free'}<span class="ms-2">Mã QR của bàn</span>{/if}</button>
            </div>
          </div>
        </div>
      </article>
    {:else}
      <div class="col-12"><div class="card border-dashed p-5 text-center text-muted">Không có bàn nào ở trạng thái này.</div></div>
    {/each}
  </div>
</AppShell>

{#if qrTable}
  <div class="qr-backdrop position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" role="presentation" onclick={(event) => { if (event.target === event.currentTarget) qrTable = null; }}>
    <div class="qr-dialog card p-4 text-center" role="dialog" aria-modal="true" aria-labelledby="qr-title">
      <div class="d-flex align-items-center justify-content-between mb-3">
        <h2 id="qr-title" class="h5 fw-bold mb-0">Mã QR bàn {qrTable.code}</h2>
        <button type="button" class="btn-close" aria-label="Đóng" onclick={() => qrTable = null}></button>
      </div>
      <div class="qr-image mx-auto d-grid rounded-3">
        {#if qrImage}<img src={qrImage} alt="Mã QR gọi món bàn {qrTable.code}" width="260" height="260" />{:else}<span class="text-subtle small">Đang tạo mã…</span>{/if}
      </div>
      <p class="mt-3 mb-1 text-small text-muted">Khách quét mã để mở menu và gọi món tại bàn.</p>
      <div class="qr-url text-caption text-subtle text-break">{kioskUrl}</div>
      <div class="mt-4 d-flex gap-2">
        <a href={resolve('/kiosk/[tableCode]', { tableCode: qrTable.code })} target="_blank" rel="noopener" class="btn btn-light border flex-grow-1 py-2 text-small fw-bold">Mở trang bàn</a>
        <button type="button" class="btn btn-primary flex-grow-1 py-2 text-small fw-bold" disabled={!qrImage} onclick={printQr}><i class="fa-solid fa-print me-2" aria-hidden="true"></i>In mã QR</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .table-card {
    border-top-width: 4px;
  }

  .table-free { border-top-color: #cbd5e1; }
  .table-serving { border-top-color: var(--brand); }
  .table-waiting { border-top-color: #8b5cf6; }

  .table-code {
    place-items: center;
    width: 3rem;
    height: 3rem;
    background: #f1f5f9;
    color: var(--navy);
  }

  .table-serving .table-code { background: #fff0e9; color: var(--brand-dark); }
  .table-waiting .table-code { background: #f3e8ff; color: #7c3aed; }

  .table-badge { background: #f1f5f9; color: var(--muted); }
  .table-serving .table-badge { background: #fff0e9; color: var(--brand-dark); }
  .table-waiting .table-badge { background: #f3e8ff; color: #7c3aed; }

  .qr-backdrop {
    z-index: 1060;
    background: rgba(15, 23, 42, 0.5);
  }

  .qr-dialog {
    width: min(100%, 24rem);
  }

  .qr-image {
    place-items: center;
    width: 17rem;
    height: 17rem;
    max-width: 100%;
    border: 1px solid var(--border);
    background: #fff;
  }

  .qr-image img {
    width: 100%;
    max-width: 16rem;
    height: auto;
  }
</style>
