using Microsoft.AspNetCore.Mvc;
using TravelManagementAPI.Data;
using TravelManagementAPI.DTOs.Auth;
using TravelManagementAPI.Models;
using TravelManagementAPI.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace TravelManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController(
        ApplicationDbContext context,
        TokenService tokenService) : ControllerBase
    {
        private readonly IConfiguration _configuration;

        public readonly ApplicationDbContext _context = context;
        private readonly TokenService _tokenService = tokenService;


        // LOGIN
        [HttpPost("login")]
        public IActionResult Login(LoginDto dto)
        {
            var user = _context.Users.FirstOrDefault(x =>
                x.Email == dto.Email &&
                x.Password == dto.Password);

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid credentials"
                });
            }
            var token = tokenService.GenerateToken(user);

            return Ok(new
            {
                token,
                id = user.Id,
                name = user.FullName,
                email = user.Email,
                role = user.Role,
                department = user.Department,
                phoneNumber = user.PhoneNumber,
                address = user.Address
            });

                //token = tokenString

           
        }


        // REGISTER
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            // Check email already exists
            var existingUser = _context.Users
                .FirstOrDefault(x => x.Email == dto.Email);

            if (existingUser != null)
            {
                return BadRequest(new
                {
                    message = "Email already exists"
                });
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Password = dto.Password,
                Role = dto.Role,
                Department = dto.Department,
                PhoneNumber = dto.PhoneNumber,
                Address = dto.Address,
                IsActive = dto.IsActive,
                Status = dto.IsActive ? "Active" : "Inactive"
            };

            _context.Users.Add(user);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User Registered Successfully"
            });
        }

        [HttpGet("users")]
        public IActionResult GetUsers()
        {
         var users = _context.Users
        .Select(x => new
        {
         x.Id,
         name = x.FullName,
         fullName = x.FullName,
         x.Email,
         x.Role,
         status = x.Status,
         x.Department,
         x.PhoneNumber,
         x.Address,
         x.CreatedAt
        })
        .ToList();
       return Ok(users);
        }

        [HttpPut("users/{id}")]
        public async Task<IActionResult>UpdateUser(
            int id,
            RegisterDto dto)
        {
            var user = _context.Users
                .FirstOrDefault(x => x.Id == id);

                if(user == null)
            {
                return NotFound();

            }
            user.FullName = dto.FullName;
            user.Email = dto.Email;
            user.Role = dto.Role;
            user.Department = dto.Department;
            user.PhoneNumber = dto.PhoneNumber;
            user.Address = dto.Address;
            user.IsActive = dto.IsActive;
            user.Status = dto.IsActive
                ? "Active"
                : "Inactive";

            if (!string.IsNullOrEmpty(dto.Password))
            {
                user.Password = dto.Password;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User Updated"
            });

        }

        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = _context.Users
                .FirstOrDefault(x => x.Id == id);

            if (user == null)
            {
                return NotFound();
            }

            // 1. Nullify references in TravelRequests where the user is Manager or Finance
            var approvedOrManagedRequests = _context.TravelRequests
                .Where(r => r.ManagerId == id || r.FinanceId == id)
                .ToList();

            foreach (var req in approvedOrManagedRequests)
            {
                if (req.ManagerId == id) req.ManagerId = null;
                if (req.FinanceId == id) req.FinanceId = null;
            }

            // 2. Find and delete all TravelRequests where the user is the Employee
            var employeeRequests = _context.TravelRequests
                .Where(r => r.EmployeeId == id)
                .ToList();

            foreach (var req in employeeRequests)
            {
                // Delete related itineraries first
                var itineraries = _context.Itineraries.Where(i => i.TravelRequestId == req.Id);
                _context.Itineraries.RemoveRange(itineraries);

                // Delete related expenses
                var expenses = _context.Expenses.Where(e => e.TravelRequestId == req.Id);
                _context.Expenses.RemoveRange(expenses);

                _context.TravelRequests.Remove(req);
            }

            // 3. Remove the user
            _context.Users.Remove(user);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "User Deleted"
            });
        }
    }
}

