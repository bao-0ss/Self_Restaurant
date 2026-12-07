namespace backend.Models
{
    public class Payment
    {
        public int Id { get; set; }
        public int DiningSessionId { get; set; }
        public decimal Amount { get; set; }
        public decimal ReceivedAmount { get; set; }
        public decimal ChangeAmount { get; set; }
        public PaymentMethod Method { get; set; }
        public DateTime PaidAtUtc { get; set; } = DateTime.UtcNow;
        public string? Note { get; set; }
        public DiningSession DiningSession { get; set; } = null!;

        public Payment()
        {
        }

        public Payment(int id, int diningSessionId, decimal amount, decimal receivedAmount, decimal changeAmount, PaymentMethod method, DateTime paidAtUtc, string? note)
        {
            Id = id;
            DiningSessionId = diningSessionId;
            Amount = amount;
            ReceivedAmount = receivedAmount;
            ChangeAmount = changeAmount;
            Method = method;
            PaidAtUtc = paidAtUtc;
            Note = note;
        }
    }
}
