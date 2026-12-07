using backend.Models;

namespace backend.Services;

public interface IJwtTokenService
{
    string Create(AppUser user);
}
