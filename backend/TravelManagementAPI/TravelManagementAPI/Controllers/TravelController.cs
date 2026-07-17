using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using TravelManagementAPI.Data;
using TravelManagementAPI.DTOs.Travel;
using TravelManagementAPI.Models;
using System.Security.Claims;



namespace TravelManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]

     public class TravelController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TravelController(ApplicationDbContext context)
        {
            _context = context;
        }

        //Get All
        [Authorize(Roles = "Employee,Manager,Finance")]
        [HttpGet]
        public IActionResult GetAll()
        {
            var role =
                User.FindFirst(ClaimTypes.Role)?.Value;

            var userIdClaim =
                User.FindFirst("UserId")?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
            {
                return Unauthorized(
                    "UserId missing in token"
                );
            }

            var userId =
                Convert.ToInt32(userIdClaim);

            var query = _context.TravelRequests
                .Include(x => x.Expenses)
                .Include(x => x.Itineraries)
                .AsQueryable();

            if (role == "Employee")
            {
                query = query.Where(x => x.EmployeeId == userId);
            }

            var requests = query.ToList();
            return Ok(requests);
        }
        //getByid
        [Authorize(Roles = "Employee,Manager,Finance")]
        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var request = _context.TravelRequests
                .Include(x => x.Expenses)
                .Include(x => x.Itineraries)
                .FirstOrDefault(x => x.Id == id);

            if (request == null)
            {
                return NotFound();
            }

            return Ok(request);
        }

        //Create
        [Authorize(Roles = "Employee,Manager")]
        [HttpPost]
        public async Task<IActionResult> Create(
        CreateTravelRequestDto dto)
        {
            var userId =
                User.FindFirst("UserId")?.Value;

            var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value ??
                dto.CreatorRole;

            //string startingStatus = (userRole == "Manager") ? "PENDING_FINANCE" : "PENDING_MANAGER";

            string startingStatus;

            if (dto.Status?.ToUpper() == "DRAFT")
            {
                startingStatus = "DRAFT";
            }
            else
            {
                startingStatus = (userRole == "Manager")
                ? "PENDING_FINANCE"
                : "PENDING_MANAGER";
            }

            var request = new TravelRequest
            {

                EmployeeId = Convert.ToInt32(userId),

                EmployeeName = dto.EmployeeName,

                CreatorRole = dto.CreatorRole = userRole,

                Source = dto.Source,

                Destination = dto.Destination,

                StartDate = dto.StartDate,

                EndDate = dto.EndDate,

                Purpose = dto.Purpose,

                EstimatedBudget = dto.EstimatedBudget,

                Status = startingStatus,

                //UserId= Convert.ToInt32(userId)
            };

            _context.TravelRequests.Add(request);

            await _context.SaveChangesAsync();

            return Ok(request);
        }

        //Update
        [Authorize(Roles = "Employee,Manager")]
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(
    int id,
    CreateTravelRequestDto dto)
        {
            var request = _context.TravelRequests
                .FirstOrDefault(x => x.Id == id);

            if (request == null)
            {
                return NotFound();
            }

            request.EmployeeId = dto.EmployeeId;
            request.EmployeeName = dto.EmployeeName;
            request.CreatorRole = dto.CreatorRole;
            request.Source = dto.Source;
            request.Destination = dto.Destination;
            request.StartDate = dto.StartDate;
            request.EndDate = dto.EndDate;
            request.Purpose = dto.Purpose;
            request.EstimatedBudget = dto.EstimatedBudget;
            request.Status = dto.Status;

            await _context.SaveChangesAsync();

            return Ok(request);
        }

        //Delete
        [Authorize(Roles = "Employee,Manager")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var request = _context.TravelRequests
                .FirstOrDefault(x => x.Id == id);

            if (request == null)
            {
                return NotFound();
            }

            _context.TravelRequests.Remove(request);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Deleted Successfully"
            });
        }

        //Manager Module
        [Authorize(Roles = "Manager")]
        [HttpGet("manager/pending")]
        public IActionResult GetPendingManagerRequests()
        {
            var pendingRequests = _context.TravelRequests
                .Where(x => x.Status == "Pending" && x.CreatorRole == "Employee")
                .OrderByDescending(x => x.CreatedAt)
                .ToList();
            return Ok(pendingRequests);
        }


        [Authorize(Roles = "Manager,Finance")]
        [HttpPut("{id}/approve")]
        public async Task<IActionResult> Approve(int id, [FromBody] string comment)
        {
            var request = await _context.TravelRequests.FindAsync(id);
            if (request == null) return NotFound();

            var userIdClaim = User.FindFirst("UserId")?.Value;
            int? userId = null;
            if (!string.IsNullOrEmpty(userIdClaim))
            {
                userId = Convert.ToInt32(userIdClaim);
            }

            // Check if it's the Manager approving (Existing)
            if (request.Status == "PENDING_MANAGER")
            {
                request.ManagerComment = comment;
                request.ManagerId = userId;
                request.Status = "PENDING_FINANCE";
            }
            // Check if it's Finance approving the initial trip (Existing)
            else if (request.Status == "PENDING_FINANCE")
            {
                request.FinanceComment = comment;
                request.FinanceId = userId;
                request.Status = "APPROVED";
            }
            // NEW CODE: Check if it's Finance approving REIMBURSEMENT
            else if (request.Status == "REIMBURSEMENT_PENDING")
            {
                request.FinanceComment = comment;
                request.FinanceId = userId;
                request.Status = "REIMBURSED";
            }

            await _context.SaveChangesAsync();
            return Ok();
        }

        [Authorize(Roles = "Employee")]
        [HttpPost("submit-reimbursement/{id}")]
        public async Task<IActionResult> SubmitReimbursement(int id)
        {
       var request =
       await _context.TravelRequests
       .FindAsync(id);

            if (request == null)
                return NotFound();

            request.Status =
            "REIMBURSEMENT_PENDING";

            await _context.SaveChangesAsync();

            return Ok("Successfully Sends to Finance");
        }
    


        [Authorize(Roles = "Manager,Finance")]
        [HttpPut("{id}/reject")]
        public async Task<IActionResult> RejectRequest(int id, [FromBody] string comment)
        {
            var request = _context.TravelRequests.FirstOrDefault(x => x.Id == id);
            if (request == null) return NotFound();

            var userIdClaim = User.FindFirst("UserId")?.Value;
            int? userId = null;
            if (!string.IsNullOrEmpty(userIdClaim))
            {
                userId = Convert.ToInt32(userIdClaim);
            }

            if (request.Status == "PENDING_MANAGER")
            {
                request.Status = "REJECTED";
                request.ManagerComment = comment;
                request.ManagerId = userId;
            }
            else if (request.Status == "PENDING_FINANCE")
            {
                request.Status = "REJECTED";
                request.FinanceComment = comment;
                request.FinanceId = userId;
            }
            else if (request.Status == "REIMBURSEMENT_PENDING")
            {
                request.Status = "REIMBURSEMENT_REJECTED";
                request.FinanceComment = comment;
                request.FinanceId = userId;
            }

            await _context.SaveChangesAsync();
            return Ok(new { message = "Rejected" });
        }



    }

}
