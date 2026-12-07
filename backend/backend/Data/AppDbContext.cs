using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> option): base(option) {

        }
        public DbSet<Models.AppUser> AppUsers { get; set; }

        public DbSet<Models.Branch> Branches { get; set; }

        public DbSet<Models.DailyMenuItem> DailyMenuItems { get; set; }

        public DbSet<Models.DiningSession> DiningSessions { get; set; }

        public DbSet<Models.LoyaltyCard> LoyaltyCards { get; set; }

        public DbSet<Models.LoyaltyTransaction> LoyaltyTransactions { get; set; }

        public DbSet<Models.MenuItem> MenuItems { get; set; }

        public DbSet<Models.Order> Orders { get; set; }

        public DbSet<Models.OrderItem> OrderItems { get; set; }

        public DbSet<Models.Payment> Payments { get; set; }

        public DbSet<Models.RestaurantTable> RestaurantTables { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Models.DailyMenuItem>()
                .Property(x => x.Price)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Models.Order>()
                .Property(x => x.Total)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Models.OrderItem>()
                .Property(x => x.UnitPrice)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Models.Payment>()
                .Property(x => x.Amount)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Models.Payment>()
                .Property(x => x.ReceivedAmount)
                .HasPrecision(18, 2);
            modelBuilder.Entity<Models.Payment>()
                .Property(x => x.ChangeAmount)
                .HasPrecision(18, 2);
        }
    }
}
