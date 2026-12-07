using backend.Data;
using backend.Dtos;
using backend.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/branches")]
public sealed class BranchesController(AppDbContext db, RestaurantService restaurant) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<BranchResponse>>> Get(
        CancellationToken cancellationToken)
    {
        var branches = await db.Branches
            .AsNoTracking()
            .Where(x => x.IsActive)
            .OrderBy(x => x.Name)
            .Select(x => new BranchResponse(x.Id, x.Code, x.Name, x.Address))
            .ToListAsync(cancellationToken);

        return Ok(branches);
    }

    [HttpGet("{branchId:int}/menu/today")]
    public async Task<ActionResult<List<MenuResponse>>> Menu(
        int branchId,
        CancellationToken cancellationToken)
    {
        if (!await db.Branches.AnyAsync(
                x => x.Id == branchId && x.IsActive,
                cancellationToken))
        {
            return NotFound(new { message = "Không tìm thấy cơ sở" });
        }

        return Ok(await restaurant.GetMenuAsync(
            branchId,
            DateOnly.FromDateTime(DateTime.UtcNow),
            cancellationToken));
    }
}
