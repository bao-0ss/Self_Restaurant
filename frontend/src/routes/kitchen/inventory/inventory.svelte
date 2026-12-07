<script lang="ts">
  import AppShell from '#lib/components/AppShell.svelte';
  import StatCard from '#lib/components/StatCard.svelte';
  import { getSessionUser } from '#lib/auth/session';
  import { demoIngredients, demoReceipts, ingredientStock } from '#lib/staff-demo';
  import type { Ingredient, IngredientCategory, StockReceipt } from '#lib/types';
  import { formatDate, formatNumber, isoDate, money } from '#lib/utils';

  type Tab = 'today' | 'warehouse' | 'stock' | 'receive';

  const user = getSessionUser();
  let tab = $state<Tab>('today');
  let ingredients: Ingredient[] = $state(structuredClone(demoIngredients));
  let receipts: StockReceipt[] = $state(structuredClone(demoReceipts));
  let search = $state('');
  let category = $state<'all' | IngredientCategory>('all');
  let lowOnly = $state(false);

  const categories: IngredientCategory[] = ['Thịt & hải sản', 'Rau củ', 'Tinh bột', 'Gia vị & sốt', 'Sữa & trứng', 'Đồ uống'];
  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'today', label: 'Trong ngày', icon: 'fa-regular fa-calendar' },
    { id: 'warehouse', label: 'Trong kho', icon: 'fa-solid fa-warehouse' },
    { id: 'stock', label: 'Tồn kho', icon: 'fa-solid fa-scale-balanced' },
    { id: 'receive', label: 'Nhập kho', icon: 'fa-solid fa-truck-ramp-box' }
  ];

  const isLow = (item: Ingredient) => ingredientStock(item) < item.minStock;
  const byId = (id: number) => ingredients.find((item) => item.id === id);

  let filtered = $derived(ingredients.filter((item) =>
    (category === 'all' || item.category === category) &&
    (!lowOnly || isLow(item)) &&
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  ));
  let lowCount = $derived(ingredients.filter(isLow).length);
  let stockValue = $derived(ingredients.reduce((sum, item) => sum + ingredientStock(item) * item.unitCost, 0));
  let usedValue = $derived(ingredients.reduce((sum, item) => sum + item.used * item.unitCost, 0));
  let todayReceipts = $derived(receipts.filter((receipt) => receipt.date === isoDate()));

  // New stock receipt form. Only updates this page: inventory has no backend table yet.
  let form = $state({ ingredientId: demoIngredients[0].id, quantity: '', unitCost: String(demoIngredients[0].unitCost), supplier: demoIngredients[0].supplier });
  let formError = $state('');
  let formSuccess = $state('');
  let formIngredient = $derived(byId(Number(form.ingredientId)));

  function selectIngredient(id: number) {
    const item = byId(id);
    form.ingredientId = id;
    if (item) {
      form.unitCost = String(item.unitCost);
      form.supplier = item.supplier;
    }
  }

  function receive() {
    formError = '';
    formSuccess = '';
    const quantity = Number(form.quantity);
    const unitCost = Number(form.unitCost);
    const item = byId(Number(form.ingredientId));
    if (!item) return void (formError = 'Chọn nguyên liệu cần nhập.');
    if (!(quantity > 0)) return void (formError = 'Số lượng nhập phải lớn hơn 0.');
    if (!(unitCost >= 0)) return void (formError = 'Đơn giá không hợp lệ.');
    if (!form.supplier.trim()) return void (formError = 'Nhập tên nhà cung cấp.');

    item.received = Math.round((item.received + quantity) * 100) / 100;
    item.unitCost = unitCost;
    const id = Math.max(0, ...receipts.map((receipt) => receipt.id)) + 1;
    receipts = [{ id, code: `PN-${isoDate().slice(2, 7).replace('-', '')}-${String(id + 30).padStart(3, '0')}`, date: isoDate(), supplier: form.supplier.trim(), ingredientId: item.id, quantity, unitCost, receivedBy: user?.displayName ?? 'Bếp' }, ...receipts];
    formSuccess = `Đã nhập ${formatNumber(quantity)} ${item.unit} ${item.name}.`;
    form.quantity = '';
  }
</script>

<AppShell title="Kho nguyên liệu" subtitle="Nguyên liệu dùng trong ngày, trong kho, tồn kho và nhập kho">
  <div class="mb-4 d-flex flex-wrap align-items-end justify-content-between gap-3">
    <div>
      <div class="eyebrow mb-1">Bếp</div>
      <h1 class="h2 mb-0 fw-bold text-navy">Quản lý nguyên liệu</h1>
    </div>
    <span class="badge badge-neutral rounded-pill px-3 py-2">Dữ liệu demo · chưa có bảng kho trong CSDL</span>
  </div>

  <div class="row g-3 mb-4">
    <div class="col-6 col-lg-3"><StatCard label="Loại nguyên liệu" value={String(ingredients.length)} icon="▦" tone="blue" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Dưới mức tối thiểu" value={String(lowCount)} icon="!" tone="orange" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Giá trị tồn kho" value={money(stockValue)} icon="₫" tone="green" /></div>
    <div class="col-6 col-lg-3"><StatCard label="Đã xuất dùng hôm nay" value={money(usedValue)} icon="↘" tone="purple" /></div>
  </div>

  <div class="kitchen-filters d-flex gap-2 overflow-auto mb-3" role="tablist">
    {#each tabs as item (item.id)}
      <button type="button" role="tab" aria-selected={tab === item.id} class="btn btn-sm text-nowrap fw-bold px-3 {tab === item.id ? 'btn-secondary' : 'btn-light border'}" onclick={() => tab = item.id}><i class="{item.icon} me-2" aria-hidden="true"></i>{item.label}</button>
    {/each}
  </div>

  {#if tab !== 'receive'}
    <div class="d-flex flex-wrap gap-2 mb-3">
      <input class="form-control form-control-sm inventory-search" placeholder="Tìm nguyên liệu…" bind:value={search} aria-label="Tìm nguyên liệu" />
      <select class="form-select form-select-sm w-auto" bind:value={category} aria-label="Nhóm nguyên liệu">
        <option value="all">Tất cả nhóm</option>
        {#each categories as item (item)}<option value={item}>{item}</option>{/each}
      </select>
      <label class="form-check d-flex align-items-center gap-2 mb-0 ms-1 text-small"><input class="form-check-input mt-0" type="checkbox" bind:checked={lowOnly} />Chỉ hiện sắp hết</label>
    </div>
  {/if}

  <section class="card">
    <div class="card-body p-0">
      {#if tab === 'today'}
        <div class="p-4 pb-2"><h2 class="h6 fw-bold mb-1">Nguyên liệu dùng trong ngày {formatDate(isoDate())}</h2><p class="text-caption text-subtle mb-0">So sánh lượng dự kiến theo menu hôm nay với lượng đã xuất cho bếp</p></div>
        <div class="table-responsive">
          <table class="table align-middle mb-0 text-small">
            <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Nguyên liệu</th><th class="text-end">Dự kiến</th><th class="text-end">Đã dùng</th><th class="usage-col">Tiến độ</th><th class="text-end pe-4">Còn lại trong kho</th></tr></thead>
            <tbody>
              {#each filtered.filter((item) => item.plannedToday > 0) as item (item.id)}
                {@const ratio = Math.min(100, item.used / item.plannedToday * 100)}
                <tr>
                  <td class="ps-4"><div class="fw-semibold">{item.name}</div><div class="text-caption text-subtle">{item.category}</div></td>
                  <td class="text-end">{formatNumber(item.plannedToday)} {item.unit}</td>
                  <td class="text-end fw-semibold">{formatNumber(item.used)} {item.unit}</td>
                  <td><div class="progress usage-progress" role="progressbar" aria-label="Tiến độ dùng {item.name}" aria-valuenow={Math.round(ratio)} aria-valuemin={0} aria-valuemax={100}><div class="progress-bar {ratio >= 100 ? 'bg-success' : 'bg-primary'}" style="width: {ratio}%"></div></div></td>
                  <td class="text-end pe-4"><span class:text-danger={isLow(item)} class="fw-bold">{formatNumber(ingredientStock(item))} {item.unit}</span></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else if tab === 'warehouse'}
        <div class="table-responsive">
          <table class="table align-middle mb-0 text-small">
            <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Nguyên liệu</th><th>Nhóm</th><th>Vị trí</th><th>Nhà cung cấp</th><th class="text-end">Đơn giá</th><th class="text-end pe-4">Số lượng</th></tr></thead>
            <tbody>
              {#each filtered as item (item.id)}
                <tr>
                  <td class="ps-4 fw-semibold">{item.name}</td>
                  <td><span class="badge badge-neutral rounded-pill">{item.category}</span></td>
                  <td>{item.location}</td>
                  <td class="text-muted">{item.supplier}</td>
                  <td class="text-end">{money(item.unitCost)}/{item.unit}</td>
                  <td class="text-end pe-4 fw-bold">{formatNumber(ingredientStock(item))} {item.unit}</td>
                </tr>
              {:else}
                <tr><td colspan="6" class="text-center text-muted py-4">Không có nguyên liệu phù hợp.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else if tab === 'stock'}
        <div class="p-4 pb-2"><h2 class="h6 fw-bold mb-1">Bảng tồn kho</h2><p class="text-caption text-subtle mb-0">Tồn cuối = Tồn đầu ngày + Nhập trong ngày − Xuất dùng</p></div>
        <div class="table-responsive">
          <table class="table align-middle mb-0 text-small">
            <thead><tr class="text-caption text-subtle text-uppercase"><th class="ps-4">Nguyên liệu</th><th class="text-end">Tồn đầu</th><th class="text-end">Nhập</th><th class="text-end">Xuất</th><th class="text-end">Tồn cuối</th><th class="text-end">Tối thiểu</th><th class="pe-4">Trạng thái</th></tr></thead>
            <tbody>
              {#each filtered as item (item.id)}
                <tr>
                  <td class="ps-4 fw-semibold">{item.name} <span class="text-caption text-subtle fw-normal">({item.unit})</span></td>
                  <td class="text-end">{formatNumber(item.openingStock)}</td>
                  <td class="text-end text-success">+{formatNumber(item.received)}</td>
                  <td class="text-end text-danger">−{formatNumber(item.used)}</td>
                  <td class="text-end fw-bold">{formatNumber(ingredientStock(item))}</td>
                  <td class="text-end text-muted">{formatNumber(item.minStock)}</td>
                  <td class="pe-4">{#if isLow(item)}<span class="badge rounded-pill text-bg-danger">Cần nhập thêm</span>{:else}<span class="badge rounded-pill text-bg-success">Đủ dùng</span>{/if}</td>
                </tr>
              {:else}
                <tr><td colspan="7" class="text-center text-muted py-4">Không có nguyên liệu phù hợp.</td></tr>
              {/each}
            </tbody>
          </table>
        </div>
      {:else}
        <div class="row g-0">
          <div class="col-lg-5 border-end-lg p-4">
            <h2 class="h6 fw-bold mb-3">Tạo phiếu nhập kho</h2>
            <form class="d-flex flex-column gap-3" onsubmit={(event) => { event.preventDefault(); receive(); }}>
              <div>
                <label class="form-label text-small fw-bold" for="receive-ingredient">Nguyên liệu</label>
                <select id="receive-ingredient" class="form-select" value={form.ingredientId} onchange={(event) => selectIngredient(Number(event.currentTarget.value))}>
                  {#each ingredients as item (item.id)}<option value={item.id}>{item.name} ({item.unit})</option>{/each}
                </select>
                {#if formIngredient}<div class="form-text">Tồn hiện tại: <b>{formatNumber(ingredientStock(formIngredient))} {formIngredient.unit}</b> · tối thiểu {formatNumber(formIngredient.minStock)} {formIngredient.unit}</div>{/if}
              </div>
              <div class="row g-2">
                <div class="col-6"><label class="form-label text-small fw-bold" for="receive-qty">Số lượng</label><input id="receive-qty" class="form-control" type="number" min="0" step="0.01" bind:value={form.quantity} placeholder="0" /></div>
                <div class="col-6"><label class="form-label text-small fw-bold" for="receive-cost">Đơn giá (₫)</label><input id="receive-cost" class="form-control" type="number" min="0" step="500" bind:value={form.unitCost} /></div>
              </div>
              <div><label class="form-label text-small fw-bold" for="receive-supplier">Nhà cung cấp</label><input id="receive-supplier" class="form-control" bind:value={form.supplier} /></div>
              {#if Number(form.quantity) > 0}<div class="text-small text-muted">Thành tiền: <b class="text-navy">{money(Number(form.quantity) * Number(form.unitCost))}</b></div>{/if}
              {#if formError}<div class="alert alert-danger py-2 small mb-0" role="alert">{formError}</div>{/if}
              {#if formSuccess}<div class="alert alert-success py-2 small mb-0" role="status">{formSuccess}</div>{/if}
              <button class="btn btn-primary py-2 fw-bold">Xác nhận nhập kho</button>
              <p class="text-caption text-subtle mb-0">Phiếu nhập chỉ lưu trên màn hình này, tải lại trang sẽ mất.</p>
            </form>
          </div>
          <div class="col-lg-7 p-4">
            <div class="d-flex align-items-center justify-content-between mb-3"><h2 class="h6 fw-bold mb-0">Lịch sử nhập kho</h2><span class="text-caption text-subtle">Hôm nay: {todayReceipts.length} phiếu · {money(todayReceipts.reduce((sum, receipt) => sum + receipt.quantity * receipt.unitCost, 0))}</span></div>
            <div class="table-responsive">
              <table class="table align-middle mb-0 text-small">
                <thead><tr class="text-caption text-subtle text-uppercase"><th>Phiếu</th><th>Nguyên liệu</th><th class="text-end">SL</th><th class="text-end">Thành tiền</th></tr></thead>
                <tbody>
                  {#each receipts as receipt (receipt.id)}
                    {@const item = byId(receipt.ingredientId)}
                    <tr>
                      <td><div class="fw-semibold">{receipt.code}</div><div class="text-caption text-subtle">{formatDate(receipt.date)} · {receipt.receivedBy}</div></td>
                      <td><div>{item?.name}</div><div class="text-caption text-subtle">{receipt.supplier}</div></td>
                      <td class="text-end text-nowrap">{formatNumber(receipt.quantity)} {item?.unit}</td>
                      <td class="text-end fw-bold text-navy">{money(receipt.quantity * receipt.unitCost)}</td>
                    </tr>
                  {/each}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </section>
</AppShell>

<style>
  .inventory-search {
    width: 16rem;
    max-width: 100%;
  }

  .usage-col {
    width: 22%;
  }

  .usage-progress {
    height: 0.375rem;
    min-width: 5rem;
  }

  @media (min-width: 992px) {
    .border-end-lg {
      border-right: 1px solid var(--border);
    }
  }
</style>
