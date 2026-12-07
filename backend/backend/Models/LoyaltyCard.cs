namespace backend.Models
{
    public class LoyaltyCard
    {
        public int Id { get; set; }
        public string CardNumber { get; set; } = "";
        public string CustomerName { get; set; } = "";
        public int Points { get; set; }
        public bool IsActive { get; set; } = true;
        public ICollection<LoyaltyTransaction> Transactions { get; set; } = new List<LoyaltyTransaction>();

        public LoyaltyCard()
        {
        }

        public LoyaltyCard(int id, string cardNumber, string customerName, int points, bool isActive)
        {
            Id = id;
            CardNumber = cardNumber;
            CustomerName = customerName;
            Points = points;
            IsActive = isActive;
        }
    }
}
