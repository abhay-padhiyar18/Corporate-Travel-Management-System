using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TravelManagementAPI.Data;
using TravelManagementAPI.Models;

[Route("api/[controller]")]
[ApiController]
public class ExpenseController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ExpenseController(ApplicationDbContext context)
    {
        _context = context;
    }

    // GET Expense by Travel Request
    [HttpGet("request/{requestId}")]
    public async Task<IActionResult> GetExpensesByRequestId(int requestId)
    {
        var expenses = await _context.Expenses
            .Where(e => e.TravelRequestId == requestId)
            .ToListAsync();

        return Ok(expenses);
    }


    // ADD Expense + Upload Bill
    [HttpPost("add")]
    public async Task<IActionResult> AddExpense(
 [FromForm] Expense expense,
 IFormFile? billFile)
    {
        if (billFile != null)
        {
            var folderPath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                "Uploads",
                "Bills"
            );

            if (!Directory.Exists(folderPath))
            {
                Directory.CreateDirectory(folderPath);
            }

            var uniqueFileName =
                Guid.NewGuid().ToString() +
                Path.GetExtension(
                  billFile.FileName
                );

            var filePath =
                Path.Combine(
                  folderPath,
                  uniqueFileName
                );

            using (var stream =
                  new FileStream(
                     filePath,
                     FileMode.Create))
            {
                await billFile.CopyToAsync(stream);
            }

            expense.BillPath =
                $"/Uploads/Bills/{uniqueFileName}";

            expense.FileName =
                billFile.FileName;

            expense.FileSize =
                billFile.Length;
        }

        _context.Expenses.Add(expense);

        await _context.SaveChangesAsync();

        return Ok(expense);
    }

    // UPDATE Expense
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateExpense(
        int id,
        Expense updatedExpense)
    {
        var expense =
            await _context.Expenses.FindAsync(id);

        if (expense == null)
            return NotFound();

        expense.Type = updatedExpense.Type;
        expense.Amount = updatedExpense.Amount;
        expense.Date = updatedExpense.Date;
        expense.Notes = updatedExpense.Notes;

        await _context.SaveChangesAsync();

        return Ok(expense);
    }


    // DELETE Expense
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteExpense(int id)
    {
        var expense =
            await _context.Expenses.FindAsync(id);

        if (expense == null)
            return NotFound();

        // delete file from folder
        if (!string.IsNullOrEmpty(expense.BillPath))
        {
            var filePath = Path.Combine(
                Directory.GetCurrentDirectory(),
                "wwwroot",
                expense.BillPath
            );

            if (System.IO.File.Exists(filePath))
            {
                System.IO.File.Delete(filePath);
            }
        }

        _context.Expenses.Remove(expense);

        await _context.SaveChangesAsync();

        return Ok("Deleted Successfully");
    }

    // DOWNLOAD Bill file
    [HttpGet("download/{id}")]
    public async Task<IActionResult> DownloadBill(int id)
    {
        var expense = await _context.Expenses.FindAsync(id);
        if (expense == null || string.IsNullOrEmpty(expense.BillPath))
        {
            return NotFound("Bill file not found.");
        }

        var relativePath = expense.BillPath.StartsWith("/") ? expense.BillPath.Substring(1) : expense.BillPath;
        var filePath = Path.Combine(
            Directory.GetCurrentDirectory(),
            "wwwroot",
            relativePath
        );

        if (!System.IO.File.Exists(filePath))
        {
            return NotFound("Bill file not found on server.");
        }

        var bytes = await System.IO.File.ReadAllBytesAsync(filePath);
        var contentType = "application/octet-stream";
        var fileName = expense.FileName ?? Path.GetFileName(filePath);
        
        return File(bytes, contentType, fileName);
    }
}