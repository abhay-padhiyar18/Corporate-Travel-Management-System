using System.ComponentModel.DataAnnotations.Schema;

namespace TravelManagementAPI.Models
{
    public class Itinerary
    {
        public int Id { get; set; }

        public DateTime? Date { get; set; }

        public string Mode { get; set; } = string.Empty;

        public string Source { get; set; } = string.Empty;

        public string Destination { get; set; } = string.Empty;

        public string Activity { get; set; } = string.Empty;

        public string? HotelName { get; set; } 

        public DateTime? CheckIn { get; set; }

        public DateTime? CheckOut { get; set; }

        // Foreign key
        public int? TravelRequestId { get; set; }

        // Navigation property
        public TravelRequest? TravelRequest { get; set; }

        //[ForeignKey(nameof(EmployeeId))]
        //public User Employee { get; set; }

        //[ForeignKey(nameof(ManagerId))]
        //public User Manager { get; set; }

        //[ForeignKey(nameof(FinanceId))]
        //public User Finance { get; set; }
    }

}