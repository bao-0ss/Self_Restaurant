namespace backend.Models
{
    public class OrderItem
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public int MenuItemId { get; set; }
        public string ItemNameSnapshot { get; set; } = "";
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
        public OrderItemStatus Status { get; set; } = OrderItemStatus.Submitted;
        public Order Order { get; set; } = null!;

        public OrderItem()
        {
        }

        public OrderItem(int id, int orderId, int menuItemId, string itemNameSnapshot, decimal unitPrice, int quantity, OrderItemStatus status)
        {
            Id = id;
            OrderId = orderId;
            MenuItemId = menuItemId;
            ItemNameSnapshot = itemNameSnapshot;
            UnitPrice = unitPrice;
            Quantity = quantity;
            Status = status;
        }
    }
}
