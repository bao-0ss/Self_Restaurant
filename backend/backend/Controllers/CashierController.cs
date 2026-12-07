using backend.Data;
using backend.Dtos;
using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/cashier")]
[Authorize(Roles = "Cashier,Manager")]
public sealed class CashierController(AppDbContext db, RestaurantService restaurant) : ControllerBase
{
    [HttpGet("tables")]
    public async Task<ActionResult<List<TableStatusResponse>>> Tables(CancellationToken cancellationToken)
    {
        var branchId = GetBranchId();
        var tables = await db.RestaurantTables
            .AsNoTracking()
            .Where(x => x.BranchId == branchId && x.IsActive)
            .OrderBy(x => x.Code)
            .ToListAsync(cancellationToken);

        var sessions = await db.DiningSessions
            .AsNoTracking()
            .Include(x => x.Orders)
                .ThenInclude(x => x.Items)
            .Where(x => x.RestaurantTable.BranchId == branchId && !x.IsPaid)
            .ToListAsync(cancellationToken);

        var result = tables.Select(table =>
        {
            var session = sessions.FirstOrDefault(x => x.RestaurantTableId == table.Id);
            if (session is null)
            {
                return new TableStatusResponse(table.Code, table.Seats, false, null, null, 0, 0, 0m);
            }

            var pendingItems = session.Orders
                .SelectMany(x => x.Items)
                .Where(x => x.Status is not (OrderItemStatus.Served or OrderItemStatus.Cancelled))
                .Sum(x => x.Quantity);

            return new TableStatusResponse(
                table.Code,
                table.Seats,
                true,
                session.SessionCode,
                session.OpenedAtUtc,
                session.Orders.Count,
                pendingItems,
                session.Orders.Sum(x => x.Total));
        }).ToList();

        return Ok(result);
    }

    [HttpGet("tables/{tableCode}/bill")]
    public async Task<ActionResult<BillResponse>> Bill(
        string tableCode,
        CancellationToken cancellationToken)
    {
        var bill = await restaurant.GetBillAsync(
            tableCode,
            GetBranchId(),
            cancellationToken);

        return bill is null ? NotFound(new { message = "Không có phiên bàn cần thanh toán" }) : Ok(bill);
    }

    [HttpPost("payments")]
    public async Task<ActionResult<PaymentResponse>> Pay(
        [FromBody] PaymentRequest request,
        CancellationToken cancellationToken)
    {
        if (request.ReceivedAmount < 0)
        {
            return BadRequest(new { message = "Số tiền nhận không hợp lệ" });
        }

        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        var session = await db.DiningSessions
            .Include(x => x.RestaurantTable)
            .Include(x => x.Orders)
                .ThenInclude(x => x.Items)
            .SingleOrDefaultAsync(
                x => x.RestaurantTable.Code == request.TableCode
                    && x.RestaurantTable.BranchId == GetBranchId()
                    && !x.IsPaid,
                cancellationToken);

        if (session is null)
        {
            return NotFound(new { message = "Không có phiên bàn cần thanh toán" });
        }

        var amount = session.Orders.Sum(x => x.Total);
        if (request.ReceivedAmount < amount)
        {
            return BadRequest(new { message = "Tiền nhận chưa đủ", amount });
        }

        var payment = new Payment
        {
            DiningSessionId = session.Id,
            Amount = amount,
            ReceivedAmount = request.ReceivedAmount,
            ChangeAmount = request.ReceivedAmount - amount,
            Method = request.Method,
            PaidAtUtc = DateTime.UtcNow
        };

        db.Payments.Add(payment);
        session.IsPaid = true;
        session.ClosedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(cancellationToken);

        var points = 0;
        if (!string.IsNullOrWhiteSpace(request.LoyaltyCardNumber))
        {
            var card = await db.LoyaltyCards
                .SingleOrDefaultAsync(
                    x => x.CardNumber == request.LoyaltyCardNumber && x.IsActive,
                    cancellationToken);

            if (card is not null)
            {
                points = (int)Math.Floor(amount / 10000m);
                card.Points += points;
                db.LoyaltyTransactions.Add(new LoyaltyTransaction
                {
                    LoyaltyCardId = card.Id,
                    PaymentId = payment.Id,
                    Points = points,
                    Description = $"Tích điểm hóa đơn bàn {request.TableCode}",
                    CreatedAtUtc = DateTime.UtcNow
                });
                await db.SaveChangesAsync(cancellationToken);
            }
        }

        await transaction.CommitAsync(cancellationToken);
        return Ok(new PaymentResponse(
            amount,
            payment.ReceivedAmount,
            payment.ChangeAmount,
            points,
            payment.PaidAtUtc));
    }

    private int GetBranchId() =>
        int.TryParse(User.FindFirst("branchId")?.Value, out var branchId) ? branchId : 0;
}
