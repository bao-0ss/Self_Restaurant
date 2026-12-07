namespace backend.Models
{
    public enum UserRole { Kitchen, Cashier, Manager }
    public enum OrderStatus { Submitted, Preparing, Ready, Served, Cancelled }
    public enum OrderItemStatus { Submitted, Preparing, Ready, Served, Cancelled }
    public enum PaymentMethod { Cash, Card }

    public static class EnumExtensions
    {
        public static bool IsStaff(this UserRole role) => role is UserRole.Kitchen or UserRole.Cashier or UserRole.Manager;
    }
}
