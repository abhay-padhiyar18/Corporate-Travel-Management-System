using Microsoft.EntityFrameworkCore;
using TravelManagementAPI.Models;
//using TravelManagementAPI.Models;


namespace TravelManagementAPI.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext (
            DbContextOptions<ApplicationDbContext> options 
            ) : base(options) {}

        public DbSet<User> Users => Set<User>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<TravelRequest>()
                .HasOne(t => t.Employee)
                .WithMany()
                .HasForeignKey(t => t.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TravelRequest>()
                .HasOne(t => t.Manager)
                .WithMany()
                .HasForeignKey(t => t.ManagerId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<TravelRequest>()
                .HasOne(t => t.Finance)
                .WithMany()
                .HasForeignKey(t => t.FinanceId)
                .OnDelete(DeleteBehavior.Restrict);


            modelBuilder.Entity<Expense>()
                .Property(x => x.Amount)
                .HasPrecision(18, 2);

            modelBuilder.Entity<TravelRequest>()
                .Property(x => x.EstimatedBudget)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Itinerary>()
                .HasOne(x => x.TravelRequest)
                .WithMany(x => x.Itineraries)
                .HasForeignKey(x => x.TravelRequestId)
                .OnDelete(DeleteBehavior.Restrict);

            base.OnModelCreating(modelBuilder);
        }

        public DbSet<TravelRequest> TravelRequests => Set<TravelRequest>();


 //       protected override void OnModelCreating(
 //ModelBuilder modelBuilder)
 //       {
 //       }

        public DbSet<Itinerary> Itineraries { get; set; }

        public DbSet<Expense> Expenses { get; set; }

    }
}
