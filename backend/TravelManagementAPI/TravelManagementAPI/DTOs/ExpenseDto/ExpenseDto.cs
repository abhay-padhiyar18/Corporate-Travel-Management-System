namespace TravelManagementAPI.DTOs.ExpenseDto
{
    public class ExpenseDto
    {
        public decimal Amount { get; set; }


        public IFormFile BillFile { get; set; }
	}
}
