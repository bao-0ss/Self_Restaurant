namespace backend.Models
{
    public class DiningSession
    {
        public int Id { get; set; }
        public int RestaurantTableId { get; set; }
        public string SessionCode { get; set; } = "";
        public bool IsPaid { get; set; }
        public DateTime OpenedAtUtc { get; set; } = DateTime.UtcNow;
        public DateTime? ClosedAtUtc { get; set; }
        public RestaurantTable RestaurantTable { get; set; } = null!;
        public ICollection<Order> Orders { get; set; } = new List<Order>();
        public ICollection<Payment> Payments { get; set; } = new List<Payment>();

        public DiningSession()
        {
        }

        public DiningSession(int id, int restaurantTableId, string sessionCode, bool isPaid, DateTime openedAtUtc, DateTime? closedAtUtc)
        {
            Id = id;
            RestaurantTableId = restaurantTableId;
            SessionCode = sessionCode;
            IsPaid = isPaid;
            OpenedAtUtc = openedAtUtc;
            ClosedAtUtc = closedAtUtc;
        }
    }
}
