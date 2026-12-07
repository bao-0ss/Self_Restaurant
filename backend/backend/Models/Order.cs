namespace backend.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int DiningSessionId { get; set; }
        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
        public OrderStatus Status { get; set; } = OrderStatus.Submitted;
        public decimal Total { get; set; }
        public DiningSession DiningSession { get; set; } = null!;
        public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();

        public Order()
        {
        }

        public Order(int id, int diningSessionId, DateTime createdAtUtc, OrderStatus status, decimal total)
        {
            Id = id;
            DiningSessionId = diningSessionId;
            CreatedAtUtc = createdAtUtc;
            Status = status;
            Total = total;
        }
    }
}
