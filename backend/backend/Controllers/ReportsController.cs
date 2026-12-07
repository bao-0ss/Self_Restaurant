using backend.Data;
using backend.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize(Roles = "Cashier,Manager")]
public sealed class ReportsController(AppDbContext db) : ControllerBase
{
    [HttpGet("daily")]
    public async Task<ActionResult<DailyReportResponse>> Daily(
        [FromQuery] DateOnly? date,
        [FromQuery] int? branchId,
        CancellationToken cancellationToken)
    {
        var currentBranchId = GetBranchId();
        var requestedBranchId = User.IsInRole("Manager") && branchId.HasValue
            ? branchId.Value
            : currentBranchId;

        if (requestedBranchId <= 0)
        {
            return Forbid();
        }

        var target = date ?? DateOnly.FromDateTime(DateTime.UtcNow);
        var start = target.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var end = start.AddDays(1);

        var payments = await db.Payments
            .Include(x => x.DiningSession)
                .ThenInclude(x => x.RestaurantTable)
            .Where(x => x.DiningSession.RestaurantTable.BranchId == requestedBranchId
                && x.PaidAtUtc >= start
                && x.PaidAtUtc < end)
            .ToListAsync(cancellationToken);

        var items = await db.OrderItems
            .Include(x => x.Order)
                .ThenInclude(x => x.DiningSession)
                    .ThenInclude(x => x.RestaurantTable)
            .Where(x => x.Order.DiningSession.RestaurantTable.BranchId == requestedBranchId
                && x.Order.DiningSession.IsPaid
                && x.Order.CreatedAtUtc >= start
                && x.Order.CreatedAtUtc < end)
            .ToListAsync(cancellationToken);

        var topItems = items
            .GroupBy(x => x.ItemNameSnapshot)
            .Select(group => new ItemSalesResponse(
                group.Key,
                group.Sum(x => x.Quantity),
                group.Sum(x => x.Quantity * x.UnitPrice)))
            .OrderByDescending(x => x.Quantity)
            .Take(10)
            .ToList();

        return Ok(new DailyReportResponse(
            target,
            payments.Sum(x => x.Amount),
            payments.Count,
            items.Sum(x => x.Quantity),
            topItems));
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<MonthlyReportResponse>> Monthly(
        [FromQuery] string? month,
        [FromQuery] int? branchId,
        CancellationToken cancellationToken)
    {
        var currentBranchId = GetBranchId();
        var requestedBranchId = User.IsInRole("Manager") && branchId.HasValue
            ? branchId.Value
            : currentBranchId;

        if (requestedBranchId <= 0)
        {
            return Forbid();
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var first = new DateOnly(today.Year, today.Month, 1);
        if (!string.IsNullOrWhiteSpace(month))
        {
            if (!DateOnly.TryParseExact($"{month}-01", "yyyy-MM-dd", out first))
            {
                return BadRequest(new { message = "Tháng không hợp lệ, dùng định dạng YYYY-MM" });
            }
        }

        var start = first.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
        var end = start.AddMonths(1);

        var payments = await db.Payments
            .AsNoTracking()
            .Where(x => x.DiningSession.RestaurantTable.BranchId == requestedBranchId
                && x.PaidAtUtc >= start
                && x.PaidAtUtc < end)
            .Select(x => new { x.PaidAtUtc, x.Amount })
            .ToListAsync(cancellationToken);

        var byDay = payments
            .GroupBy(x => DateOnly.FromDateTime(x.PaidAtUtc))
            .ToDictionary(x => x.Key, x => (Revenue: x.Sum(y => y.Amount), Orders: x.Count()));

        var days = Enumerable.Range(0, DateTime.DaysInMonth(first.Year, first.Month))
            .Select(offset =>
            {
                var date = first.AddDays(offset);
                return byDay.TryGetValue(date, out var value)
                    ? new DailyRevenueResponse(date, value.Revenue, value.Orders)
                    : new DailyRevenueResponse(date, 0m, 0);
            })
            .ToList();

        return Ok(new MonthlyReportResponse(
            first.Year,
            first.Month,
            payments.Sum(x => x.Amount),
            payments.Count,
            days));
    }

    private int GetBranchId() =>
        int.TryParse(User.FindFirst("branchId")?.Value, out var branchId) ? branchId : 0;
}
