using backend.Data;
using backend.Dtos;
using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/kitchen")]
[Authorize(Roles = "Kitchen,Manager")]
public sealed class KitchenController(AppDbContext db) : ControllerBase
{
    [HttpGet("orders")]
    public async Task<ActionResult<List<OrderResponse>>> Orders(CancellationToken cancellationToken)
    {
        var orders = await db.Orders
            .Include(x => x.Items)
            .Include(x => x.DiningSession)
                .ThenInclude(x => x.RestaurantTable)
            .Where(x => x.DiningSession.RestaurantTable.BranchId == GetBranchId()
                && x.Status != OrderStatus.Served
                && x.Status != OrderStatus.Cancelled)
            .OrderBy(x => x.CreatedAtUtc)
            .ToListAsync(cancellationToken);

        return Ok(orders.Select(RestaurantService.ToDto).ToList());
    }

    [HttpPatch("order-items/{id:int}/status")]
    public async Task<ActionResult<OrderItemResponse>> UpdateItem(
        int id,
        [FromBody] UpdateStatusRequest request,
        CancellationToken cancellationToken)
    {
        var item = await db.OrderItems
            .Include(x => x.Order)
                .ThenInclude(x => x.DiningSession)
                    .ThenInclude(x => x.RestaurantTable)
            .SingleOrDefaultAsync(
                x => x.Id == id
                    && x.Order.DiningSession.RestaurantTable.BranchId == GetBranchId(),
                cancellationToken);

        if (item is null)
        {
            return NotFound(new { message = "Không tìm thấy món trong đơn" });
        }

        item.Status = request.Status;
        var orderItems = await db.OrderItems
            .Where(x => x.OrderId == item.OrderId)
            .ToListAsync(cancellationToken);

        item.Order.Status = GetOrderStatus(orderItems);
        await db.SaveChangesAsync(cancellationToken);

        return Ok(RestaurantService.ToDto(item));
    }

    /* CHƯA SỬ DỤNG: Màn hình menu hôm nay hiện chỉ đọc API public branches/menu/today.
     * Bật lại hai action này khi frontend có thao tác quản lý menu thật.
     *
     * [HttpGet("menu-today")]
     * public async Task<ActionResult<List<MenuResponse>>> MenuToday(CancellationToken cancellationToken)
     * {
     *     return Ok(await restaurant.GetMenuAsync(
     *         GetBranchId(),
     *         DateOnly.FromDateTime(DateTime.UtcNow),
     *         cancellationToken));
     * }
     *
     * [HttpPatch("menu-today/{menuItemId:int}")]
     * public async Task<IActionResult> UpdateMenu(
     *     int menuItemId,
     *     [FromBody] UpdateMenuRequest request,
     *     CancellationToken cancellationToken)
     * {
     *     if (request.QuantityAvailable < 0)
     *     {
     *         return BadRequest(new { message = "Số lượng không được âm" });
     *     }
     *
     *     var item = await db.DailyMenuItems.SingleOrDefaultAsync(
     *         x => x.MenuItemId == menuItemId
     *             && x.BranchId == GetBranchId()
     *             && x.ServiceDate == DateOnly.FromDateTime(DateTime.UtcNow),
     *         cancellationToken);
     *
     *     if (item is null)
     *     {
     *         return NotFound(new { message = "Không tìm thấy món trong menu hôm nay" });
     *     }
     *
     *     item.QuantityAvailable = request.QuantityAvailable;
     *     item.IsAvailable = request.IsAvailable && request.QuantityAvailable > 0;
     *     await db.SaveChangesAsync(cancellationToken);
     *     return NoContent();
     * }
     */

    private int GetBranchId() =>
        int.TryParse(User.FindFirst("branchId")?.Value, out var branchId) ? branchId : 0;

    private static OrderStatus GetOrderStatus(List<OrderItem> items)
    {
        if (items.Count > 0 && items.All(x => x.Status == OrderItemStatus.Served))
        {
            return OrderStatus.Served;
        }

        if (items.Count > 0 && items.All(x => x.Status == OrderItemStatus.Cancelled))
        {
            return OrderStatus.Cancelled;
        }

        if (items.Any(x => x.Status == OrderItemStatus.Ready))
        {
            return OrderStatus.Ready;
        }

        if (items.Any(x => x.Status == OrderItemStatus.Preparing))
        {
            return OrderStatus.Preparing;
        }

        return OrderStatus.Submitted;
    }
}
