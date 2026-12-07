namespace backend.Dtos
{

    using backend.Models;

    public record LoginRequest(string Username, string Password);
    public record LoginResponse(string Token, string Username, string DisplayName, UserRole Role, int BranchId);
    public record BranchResponse(int Id, string Code, string Name, string Address);
    public record MenuResponse(int Id, string Name, string Description, string Category, string? ImageUrl, decimal Price, int QuantityAvailable, bool IsAvailable);
    public record OrderLineRequest(int MenuItemId, int Quantity);
    public record CreateOrderRequest(List<OrderLineRequest> Items);
    public record OrderItemResponse(int Id, int MenuItemId, string Name, decimal UnitPrice, int Quantity, OrderItemStatus Status);
    public record OrderResponse(int Id, DateTime CreatedAtUtc, OrderStatus Status, decimal Total, List<OrderItemResponse> Items);
    public record KioskStateResponse(string TableCode, string SessionCode, bool IsPaid, decimal CurrentTotal, List<OrderResponse> Orders);
    public record UpdateMenuRequest(int QuantityAvailable, bool IsAvailable);
    public record UpdateStatusRequest(OrderItemStatus Status);
    public record BillResponse(string TableCode, string SessionCode, bool IsPaid, decimal Total, List<OrderItemResponse> Items);
    public record PaymentRequest(string TableCode, decimal ReceivedAmount, PaymentMethod Method = PaymentMethod.Cash, string? LoyaltyCardNumber = null);
    public record PaymentResponse(decimal Amount, decimal ReceivedAmount, decimal ChangeAmount, int LoyaltyPointsAdded, DateTime PaidAtUtc);
    public record DailyReportResponse(DateOnly Date, decimal Revenue, int Orders, int ItemsSold, List<ItemSalesResponse> TopItems);
    public record ItemSalesResponse(string ItemName, int Quantity, decimal Revenue);
    public record TableStatusResponse(string Code, int Seats, bool IsOccupied, string? SessionCode, DateTime? OpenedAtUtc, int OrderCount, int PendingItems, decimal CurrentTotal);
    public record DailyRevenueResponse(DateOnly Date, decimal Revenue, int Orders);
    public record MonthlyReportResponse(int Year, int Month, decimal Revenue, int Orders, List<DailyRevenueResponse> Days);
    public record LoyaltyResponse(string CardNumber, string CustomerName, int Points, bool IsActive);
}
