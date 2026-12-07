/* CHƯA SỬ DỤNG: Frontend hiện không gọi GET /api/loyalty/{cardNumber}.
 * Luồng tích điểm đang được xử lý trực tiếp trong CashierController.Pay.
 * Giữ lại dưới dạng comment để có thể bật lại khi bổ sung màn hình tra cứu thẻ.
 *
 * using backend.Data;
 * using backend.Dtos;
 * using Microsoft.AspNetCore.Authorization;
 * using Microsoft.AspNetCore.Mvc;
 * using Microsoft.EntityFrameworkCore;
 *
 * namespace backend.Controllers;
 *
 * [ApiController, Route("api/loyalty")]
 * public sealed class LoyaltyController(AppDbContext db) : ControllerBase
 * {
 *     [HttpGet("{cardNumber}")]
 *     [AllowAnonymous]
 *     public async Task<ActionResult<LoyaltyResponse>> Get(string cardNumber, CancellationToken ct)
 *     {
 *         var card = await db.LoyaltyCards.AsNoTracking().SingleOrDefaultAsync(x => x.CardNumber == cardNumber && x.IsActive, ct);
 *         return card is null ? NotFound(new { message = "Không tìm thấy thẻ thành viên" }) : Ok(new LoyaltyResponse(card.CardNumber, card.CustomerName, card.Points, card.IsActive));
 *     }
 * }
 */
