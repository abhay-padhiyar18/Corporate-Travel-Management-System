namespace TravelManagementAPI.DTOs.Travel;

public class CreateTravelRequestDto
{
    public int EmployeeId { get; set; }

    public string EmployeeName { get; set; }
        = string.Empty;

    public string CreatorRole { get; set; }
        = string.Empty;

    public string Source { get; set; }
        = string.Empty;

    public string Destination { get; set; }
        = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public string Purpose { get; set; }
        = string.Empty;

    public decimal EstimatedBudget { get; set; }

    //public string Status { get; set; }
    //= "DRAFT";

    public string Status { get; set; }
        = "PENDING_MANAGER";
}