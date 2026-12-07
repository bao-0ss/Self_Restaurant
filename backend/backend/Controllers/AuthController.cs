using backend.Data;
using backend.Dtos;
using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController(AppDbContext db, IJwtTokenService tokens) : ControllerBase
{
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var user = await db.AppUsers
            .AsNoTracking()
            .SingleOrDefaultAsync(
                x => x.Username == request.Username && x.IsActive,
                cancellationToken);

        if (user is null)
        {
            return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng" });
        }

        var result = new PasswordHasher<AppUser>()
            .VerifyHashedPassword(user, user.PasswordHash, request.Password);

        if (result == PasswordVerificationResult.Failed)
        {
            return Unauthorized(new { message = "Tên đăng nhập hoặc mật khẩu không đúng" });
        }

        return Ok(new LoginResponse(
            tokens.Create(user),
            user.Username,
            user.DisplayName,
            user.Role,
            user.BranchId));
    }
}

