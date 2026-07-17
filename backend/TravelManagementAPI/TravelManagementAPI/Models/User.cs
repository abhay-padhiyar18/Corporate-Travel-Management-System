namespace TravelManagementAPI.Models
{
    public class User
    {
        internal bool IsActive;

        public int Id { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public string Department { get; set; } = string.Empty;


        public string PhoneNumber { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;

        public string Role { get; set; } = "Employee";

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public string Status { get; internal set; } = string.Empty;


    }

}