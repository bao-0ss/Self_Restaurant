namespace backend.Models
{
    public class AppUser
    {
        public int Id { get; set; }
        public int BranchId { get; set; }
        public string Username { get; set; } = "";
        public string DisplayName { get; set; } = "";

        public string PasswordHash { get; set; } = "";
        public UserRole Role { get; set; }
        public bool IsActive { get; set; } = true;
        public Branch Branch { get; set; } = null!;

        public AppUser(int id, int branchId, string username, string displayName, string passwordHash, UserRole role, bool isActive, Branch branch)
        {
            Id = id;
            BranchId = branchId;
            Username = username;
            DisplayName = displayName;
            PasswordHash = passwordHash;
            Role = role;
            IsActive = isActive;
            Branch = branch;
        }

        public AppUser()
        {
        }


    }
}
