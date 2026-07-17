namespace TravelManagementAPI.DTOs.Itinerary
{
    public class ItineraryCreateDTO
    {
        public DateTime Date { get; set; }

        public string? Time { get; set; } //

        public string Activity { get; set; } = string.Empty;

        public string Mode { get; set; } = string.Empty;

        public string Source { get; set; } = string.Empty;

        public string Destination { get; set; } = string.Empty;

        public string ? HotelName { get; set; } = string.Empty;

        public DateTime? CheckIn { get; set; }

        public DateTime? CheckOut { get; set; }

        public int TravelRequestId { get; set; }
    }
}