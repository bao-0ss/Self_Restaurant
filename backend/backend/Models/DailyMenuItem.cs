namespace backend.Models
{
    public class DailyMenuItem
    {
        public int Id { get; set; }
        public int BranchId { get; set; }
        public int MenuItemId { get; set; }
        public DateOnly ServiceDate { get; set; }
        public decimal Price { get; set; }
        public int QuantityAvailable { get; set; }
        public bool IsAvailable { get; set; } = true;
        public Branch Branch { get; set; } = null!;
        public MenuItem MenuItem { get; set; } = null!;

        public DailyMenuItem()
        {
        }

        public DailyMenuItem(int id, int branchId, int menuItemId, DateOnly serviceDate, decimal price, int quantityAvailable, bool isAvailable)
        {
            Id = id;
            BranchId = branchId;
            MenuItemId = menuItemId;
            ServiceDate = serviceDate;
            Price = price;
            QuantityAvailable = quantityAvailable;
            IsAvailable = isAvailable;
        }
    }
}
