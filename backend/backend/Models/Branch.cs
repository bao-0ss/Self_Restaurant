namespace backend.Models
{
    public class Branch
    {
        public int Id { get; set; }
        public string Code { get; set; } = "";
        public string Name { get; set; } = "";
        public string Address { get; set; } = "";
        public bool IsActive { get; set; } = true;
        public ICollection<RestaurantTable> Tables { get; set; } = new List<RestaurantTable>();
        public ICollection<MenuItem> MenuItems { get; set; } = new List<MenuItem>();
        public ICollection<DailyMenuItem> DailyMenuItems { get; set; } = new List<DailyMenuItem>();

        public Branch()
        {
        }

        public Branch(int id, string code, string name, string address, bool isActive, ICollection<RestaurantTable> tables, ICollection<MenuItem> menuItems, ICollection<DailyMenuItem> dailyMenuItems)
        {
            Id = id;
            Code = code;
            Name = name;
            Address = address;
            IsActive = isActive;
            Tables = tables;
            MenuItems = menuItems;
            DailyMenuItems = dailyMenuItems;
        }

    }
}
