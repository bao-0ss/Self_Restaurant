namespace backend.Models
{
    public class LoyaltyTransaction
    {
        public int Id { get; set; }
        public int LoyaltyCardId { get; set; }
        public int? PaymentId { get; set; }
        public int Points { get; set; }
        public string Description { get; set; } = "";
        public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
        public LoyaltyCard LoyaltyCard { get; set; } = null!;

        public LoyaltyTransaction()
        {
        }

        public LoyaltyTransaction(int id, int loyaltyCardId, int? paymentId, int points, string description, DateTime createdAtUtc)
        {
            Id = id;
            LoyaltyCardId = loyaltyCardId;
            PaymentId = paymentId;
            Points = points;
            Description = description;
            CreatedAtUtc = createdAtUtc;
        }
    }
}
