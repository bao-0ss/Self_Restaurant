namespace backend.Models
{
    public class RestaurantTable
    {
        public int Id { get; set; }
        public int BranchId { get; set; }
        public string Code { get; set; } = "";
        public int Seats { get; set; } = 4;
        public bool IsActive { get; set; } = true;
        public Branch Branch { get; set; } = null!;
        public ICollection<DiningSession> DiningSessions { get; set; } = new List<DiningSession>();

        public RestaurantTable()
        {
        }

        public RestaurantTable(int id, int branchId, string code, int seats, bool isActive)
        {
            Id = id;
            BranchId = branchId;
            Code = code;
            Seats = seats;
            IsActive = isActive;
        }
    }
}

