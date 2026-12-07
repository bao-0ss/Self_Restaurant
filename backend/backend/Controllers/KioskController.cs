using backend.Dtos;
using backend.Services;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers;

[ApiController]
[Route("api/kiosk")]
public sealed class KioskController(RestaurantService restaurant) : ControllerBase
{
    [HttpGet("{tableCode}/state")]
    public async Task<ActionResult<KioskStateResponse>> State(
        string tableCode,
        CancellationToken cancellationToken)
    {
        var state = await restaurant.GetStateAsync(tableCode, cancellationToken);
        return state is null
            ? NotFound(new { message = "Không tìm thấy bàn hoặc phiên đang hoạt động" })
            : Ok(state);
    }

    [HttpPost("{tableCode}/orders")]
    public async Task<ActionResult<OrderResponse>> CreateOrder(
        string tableCode,
        [FromBody] CreateOrderRequest request,
        CancellationToken cancellationToken)
    {
        var (result, error) = await restaurant.CreateOrderAsync(
            tableCode,
            request,
            cancellationToken);

        if (result is null)
        {
            return BadRequest(new { message = error });
        }

        return Created($"/api/kiosk/{tableCode}/orders/{result.Id}", result);
    }

    [HttpGet("{tableCode}/orders/current")]
    public async Task<ActionResult<List<OrderResponse>>> CurrentOrders(
        string tableCode,
        CancellationToken cancellationToken)
    {
        var state = await restaurant.GetStateAsync(tableCode, cancellationToken);
        return state is null ? NotFound() : Ok(state.Orders);
    }
}

