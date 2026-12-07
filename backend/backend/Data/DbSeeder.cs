namespace backend.Data;

using backend.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        await db.Database.EnsureCreatedAsync(cancellationToken);

        if (!await db.Branches.AnyAsync(cancellationToken))
        {
            await SeedInitialDataAsync(db, cancellationToken);
        }

        await EnsureTodayMenuAsync(db, cancellationToken);
    }

    private static async Task SeedInitialDataAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        var branch = new Branch { Code = "MAIN", Name = "Self Restaurant - Cơ sở chính", Address = "Hà Nội" };
        db.Branches.Add(branch);
        await db.SaveChangesAsync(cancellationToken);

        db.RestaurantTables.AddRange(Enumerable.Range(1, 6).Select(i => new RestaurantTable { BranchId = branch.Id, Code = $"A{i:00}", Seats = i <= 2 ? 2 : 4 }));
        db.MenuItems.AddRange(
            new MenuItem { BranchId = branch.Id, Name = "Phở bò", Description = "Phở bò truyền thống", Category = "Món chính" },
            new MenuItem { BranchId = branch.Id, Name = "Cơm tấm sườn", Description = "Cơm tấm sườn nướng", Category = "Món chính" },
            new MenuItem { BranchId = branch.Id, Name = "Bún chả", Description = "Bún chả Hà Nội", Category = "Món chính" },
            new MenuItem { BranchId = branch.Id, Name = "Trà đào", Description = "Trà đào cam sả", Category = "Đồ uống" },
            new MenuItem { BranchId = branch.Id, Name = "Cà phê sữa", Description = "Cà phê sữa đá", Category = "Đồ uống" });

        var hasher = new PasswordHasher<AppUser>();
        var users = new[]
        {
            new AppUser { BranchId = branch.Id, Username = "kitchen", DisplayName = "Bếp demo", Role = UserRole.Kitchen },
            new AppUser { BranchId = branch.Id, Username = "cashier", DisplayName = "Thu ngân demo", Role = UserRole.Cashier },
            new AppUser { BranchId = branch.Id, Username = "manager", DisplayName = "Quản lý demo", Role = UserRole.Manager }
        };
        foreach (var user in users) user.PasswordHash = hasher.HashPassword(user, "Demo123!");
        db.AppUsers.AddRange(users);
        db.LoyaltyCards.Add(new LoyaltyCard { CardNumber = "MEMBER001", CustomerName = "Khách hàng demo", Points = 0 });
        await db.SaveChangesAsync(cancellationToken);
    }

    /// <summary>
    /// Demo: nếu hôm nay chưa có menu thì tạo từ các món đang hoạt động,
    /// để kiosk không bị trống khi chạy lại vào ngày khác.
    /// Giá lấy theo lần gần nhất món đó được bán, nếu chưa có thì dùng giá mặc định.
    /// </summary>
    private static async Task EnsureTodayMenuAsync(AppDbContext db, CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (await db.DailyMenuItems.AnyAsync(x => x.ServiceDate == today, cancellationToken)) return;

        var menuItems = await db.MenuItems
            .Where(x => x.IsActive)
            .OrderBy(x => x.Id)
            .ToListAsync(cancellationToken);

        var lastPrices = await db.DailyMenuItems
            .GroupBy(x => x.MenuItemId)
            .Select(g => new { MenuItemId = g.Key, Price = g.OrderByDescending(x => x.ServiceDate).Select(x => x.Price).First() })
            .ToDictionaryAsync(x => x.MenuItemId, x => x.Price, cancellationToken);

        db.DailyMenuItems.AddRange(menuItems.Select((item, index) => new DailyMenuItem
        {
            BranchId = item.BranchId,
            MenuItemId = item.Id,
            ServiceDate = today,
            Price = lastPrices.TryGetValue(item.Id, out var price)
                ? price
                : index < 3 ? 45000m + index * 5000m : 25000m + index * 5000m,
            QuantityAvailable = 100
        }));
        await db.SaveChangesAsync(cancellationToken);
    }
}
