using System.ComponentModel.DataAnnotations.Schema;

namespace TravelManagementAPI.Models;

public class TravelRequest
{
    public int Id { get; set; }

    public string Source { get; set; } = string.Empty;

    public string Destination { get; set; } = string.Empty;


    // Employee who creates request
    public int EmployeeId { get; set; }

    [ForeignKey(nameof(EmployeeId))]
    public User Employee { get; set; }


    // Manager approved
    public int? ManagerId { get; set; }

    [ForeignKey(nameof(ManagerId))]
    public User Manager { get; set; }


    // Finance approved
    public int? FinanceId { get; set; }

    [ForeignKey(nameof(FinanceId))]
    public User Finance { get; set; }

    public string EmployeeName { get; set; } = string.Empty;

    public string CreatorRole { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public string Purpose { get; set; } = string.Empty;

    public decimal EstimatedBudget { get; set; }

    public string Status { get; set; } = "DRAFT";

    public string? ManagerComment { get; set; }

    public string? FinanceComment { get; set; }

    public DateTime CreatedAt { get; set; }
        = DateTime.Now;

    public ICollection<Itinerary> Itineraries { get; set; }
        = new List<Itinerary>();

    public ICollection<Expense> Expenses { get; set; }
        = new List<Expense>();
}