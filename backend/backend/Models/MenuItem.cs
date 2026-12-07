namespace backend.Models
{
    public class MenuItem
    {
        public int Id { get; set; }
        public int BranchId { get; set; }
        public string Name { get; set; } = "";
        public string Description { get; set; } = "";
        public string Category { get; set; } = "";
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; } = true;
        public Branch Branch { get; set; } = null!;
        public ICollection<DailyMenuItem> DailyMenus { get; set; } = new List<DailyMenuItem>();

        public MenuItem()
        {
        }

        public MenuItem(int id, int branchId, string name, string description, string category, string? imageUrl, bool isActive)
        {
            Id = id;
            BranchId = branchId;
            Name = name;
            Description = description;
            Category = category;
            ImageUrl = imageUrl;
            IsActive = isActive;
        }
    }
}
