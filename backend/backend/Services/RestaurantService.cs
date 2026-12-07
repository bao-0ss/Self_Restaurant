using backend.Data;
using backend.Dtos;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services;

public sealed class RestaurantService(AppDbContext db)
{
    public async Task<List<MenuResponse>> GetMenuAsync(
        int branchId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        return await db.DailyMenuItems
            .AsNoTracking()
            .Where(x => x.BranchId == branchId
                && x.ServiceDate == date
                && x.IsAvailable
                && x.MenuItem.IsActive)
            .OrderBy(x => x.MenuItem.Category)
            .ThenBy(x => x.MenuItem.Name)
            .Select(x => new MenuResponse(
                x.MenuItemId,
                x.MenuItem.Name,
                x.MenuItem.Description,
                x.MenuItem.Category,
                x.MenuItem.ImageUrl,
                x.Price,
                x.QuantityAvailable,
                x.IsAvailable))
            .ToListAsync(cancellationToken);
    }

    public async Task<KioskStateResponse?> GetStateAsync(
        string tableCode,
        CancellationToken cancellationToken = default)
    {
        var session = await db.DiningSessions
            .AsNoTracking()
            .Include(x => x.RestaurantTable)
            .Include(x => x.Orders)
                .ThenInclude(x => x.Items)
            .SingleOrDefaultAsync(x => x.RestaurantTable.Code == tableCode
                && x.RestaurantTable.IsActive
                && !x.IsPaid, cancellationToken);

        if (session is null)
        {
            var table = await db.RestaurantTables
                .AsNoTracking()
                .SingleOrDefaultAsync(
                    x => x.Code == tableCode && x.IsActive,
                    cancellationToken);

            return table is null
                ? null
                : new KioskStateResponse(table.Code, "", false, 0m, []);
        }

        return new KioskStateResponse(
            session.RestaurantTable.Code,
            session.SessionCode,
            session.IsPaid,
            session.Orders.Sum(x => x.Total),
            session.Orders
                .OrderByDescending(x => x.CreatedAtUtc)
                .Select(ToDto)
                .ToList());
    }

    public async Task<BillResponse?> GetBillAsync(
        string tableCode,
        int branchId,
        CancellationToken cancellationToken = default)
    {
        var session = await db.DiningSessions
            .AsNoTracking()
            .Include(x => x.RestaurantTable)
            .Include(x => x.Orders)
                .ThenInclude(x => x.Items)
            .SingleOrDefaultAsync(
                x => x.RestaurantTable.Code == tableCode
                    && x.RestaurantTable.BranchId == branchId
                    && !x.IsPaid,
                cancellationToken);

        if (session is null)
        {
            return null;
        }

        var items = session.Orders
            .OrderBy(x => x.CreatedAtUtc)
            .SelectMany(x => x.Items)
            .OrderBy(x => x.Id)
            .Select(ToDto)
            .ToList();

        return new BillResponse(
            session.RestaurantTable.Code,
            session.SessionCode,
            session.IsPaid,
            session.Orders.Sum(x => x.Total),
            items);
    }

    public async Task<(OrderResponse? Result, string? Error)> CreateOrderAsync(
        string tableCode,
        CreateOrderRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.Items is null || request.Items.Count == 0)
        {
            return (null, "Đơn hàng phải có ít nhất một món");
        }

        var requestedItems = request.Items
            .GroupBy(x => x.MenuItemId)
            .Select(x => new { MenuItemId = x.Key, Quantity = x.Sum(y => y.Quantity) })
            .ToList();

        if (requestedItems.Any(x => x.MenuItemId <= 0 || x.Quantity <= 0))
        {
            return (null, "Món ăn và số lượng không hợp lệ");
        }

        var table = await db.RestaurantTables
            .SingleOrDefaultAsync(x => x.Code == tableCode && x.IsActive, cancellationToken);

        if (table is null)
        {
            return (null, "Không tìm thấy bàn hoặc bàn đang không hoạt động");
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var menuItems = await db.DailyMenuItems
            .Include(x => x.MenuItem)
            .Where(x => x.BranchId == table.BranchId
                && x.ServiceDate == today
                && requestedItems.Select(item => item.MenuItemId).Contains(x.MenuItemId))
            .ToDictionaryAsync(x => x.MenuItemId, cancellationToken);

        foreach (var requested in requestedItems)
        {
            if (!menuItems.TryGetValue(requested.MenuItemId, out var menuItem)
                || !menuItem.IsAvailable
                || !menuItem.MenuItem.IsActive)
            {
                return (null, $"Món có mã {requested.MenuItemId} hiện không phục vụ");
            }

            if (menuItem.QuantityAvailable < requested.Quantity)
            {
                return (null, $"Món {menuItem.MenuItem.Name} không đủ số lượng");
            }
        }

        var session = await db.DiningSessions
            .Include(x => x.Orders)
            .SingleOrDefaultAsync(x => x.RestaurantTableId == table.Id && !x.IsPaid, cancellationToken);

        if (session is null)
        {
            session = new DiningSession
            {
                RestaurantTableId = table.Id,
                SessionCode = $"{table.Code}-{Guid.NewGuid():N}"[..15],
                OpenedAtUtc = DateTime.UtcNow
            };
            db.DiningSessions.Add(session);
        }

        var order = new Order
        {
            DiningSession = session,
            CreatedAtUtc = DateTime.UtcNow,
            Status = OrderStatus.Submitted
        };

        foreach (var requested in requestedItems)
        {
            var menuItem = menuItems[requested.MenuItemId];
            menuItem.QuantityAvailable -= requested.Quantity;

            order.Items.Add(new OrderItem
            {
                MenuItemId = menuItem.MenuItemId,
                ItemNameSnapshot = menuItem.MenuItem.Name,
                UnitPrice = menuItem.Price,
                Quantity = requested.Quantity,
                Status = OrderItemStatus.Submitted
            });
        }

        order.Total = order.Items.Sum(x => x.UnitPrice * x.Quantity);
        db.Orders.Add(order);
        await db.SaveChangesAsync(cancellationToken);

        return (ToDto(order), null);
    }

    public static OrderResponse ToDto(Order order) => new(
        order.Id,
        order.CreatedAtUtc,
        order.Status,
        order.Total,
        order.Items
            .OrderBy(x => x.Id)
            .Select(ToDto)
            .ToList());

    public static OrderItemResponse ToDto(OrderItem item) => new(
        item.Id,
        item.MenuItemId,
        item.ItemNameSnapshot,
        item.UnitPrice,
        item.Quantity,
        item.Status);
}
