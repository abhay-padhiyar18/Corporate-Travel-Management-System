namespace TravelManagementAPI.DTOs.Auth
{
    public class RegisterDto
    {
        //internal bool IsActive;

        public string FullName { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public string Department { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;

        public string Role {  get; set; } = "Employee";

        public bool IsActive { get; set; }
    }
}
