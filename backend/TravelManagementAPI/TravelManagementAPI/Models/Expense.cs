namespace TravelManagementAPI.Models
{
    public class Expense
    {
       
            public int Id { get; set; }

            public int TravelRequestId { get; set; }

            public string? Type { get; set; }

            public decimal Amount { get; set; }

            public DateTime Date { get; set; }
            public string? Notes { get; set; }

            public string? BillPath { get; set; }

            public string? FileName { get; set; }

            public long? FileSize { get; set; }


            public TravelRequest? TravelRequest { get; set; }
        
    }

}
