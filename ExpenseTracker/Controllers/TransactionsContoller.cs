using Microsoft.AspNetCore.Mvc;
using ExpenseTracker.Database;
using ExpenseTracker.Models.Response;
using Microsoft.EntityFrameworkCore;
using ExpenseTracker.Models.Database;
using ExpenseTracker.Models.Request;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace ExpenseTracker.Controllers;


[ApiController]
[Route("/transactions")]
public class TransactionsController : ControllerBase
{

    private readonly ExpenseTrackerDbContext _context;

    public TransactionsController(ExpenseTrackerDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<TransactionsResponse>>> GetAllTransactions()
    {
        try
        {
            var transactions = await _context.Transactions.Select(t => new TransactionsResponse
            {
                Id = t.Id,
                transactionDate = t.date,
                transactionAmount = t.transactionAmount,
                transactionType = _context.TransactionTypes.Where(type => type.Id == t.transactionTypeId)                                  
                                    .Select(type => type.transactionType).FirstOrDefault()
            }).ToListAsync();

            return Ok(transactions);
        }
        catch (Exception e)
        {
            return StatusCode(500, e.Message);
        }
    }

    [HttpGet("transactionType")]
    public async Task<ActionResult<List<TransactionsResponse>>> GetAllTransactionTypes()
    {
        try
        {
            var transactions = await _context.TransactionTypes.ToListAsync();

            return Ok(transactions);
        }
        catch (Exception e)
        {
            return StatusCode(500, e.Message);
        }
    }

    [HttpGet("transaction")]
    [Authorize]
    public async Task<ActionResult> GetTransaction()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }
        var transaction = await _context.Transactions.Where(t => t.UserId == userId).ToListAsync();

        return Ok(transaction);

    }

    [HttpGet("budget")]
    [Authorize]
    public async Task<ActionResult<BudgetResponse>> GetBudget()
    {   
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }
        var budget = await _context.Summary.Where(s => s.UserId == userId).Select(s => new BudgetResponse
        {
            Id = s.Id,
            date = s.updatedDate,
            budget = s.budget,
            expense = s.expense,
            balance = s.balance
        }).FirstOrDefaultAsync();

        return Ok(budget);

    }

    [HttpPost("addTransaction")]
    [Authorize]
    public async Task<ActionResult> AddTransaction([FromBody] TransactionsRequest transactionsRequest)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var transaction = new Transactions
        {
            UserId = userId,
            date = transactionsRequest.date,
            transactionAmount = transactionsRequest.transactionAmount,            
            transactionTypeId = _context.TransactionTypes.Where(t => t.transactionType == transactionsRequest.transactionType)
                                .Select(t => t.Id).FirstOrDefault()

        };

        _context.Transactions.Add(transaction);
        _context.SaveChanges();

        var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId).Select(t =>
            t.transactionAmount
        ).SumAsync();

        // var summary = _context.Summary.FirstOrDefault();

        var summary = await _context.Summary.Where(s => s.UserId == userId).FirstOrDefaultAsync();

        summary.UserId = userId;
        summary.expense = totalTransactionAmount;
        summary.balance = summary.budget - totalTransactionAmount;
        summary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
        _context.SaveChanges();

        return Ok(new { message = "Transaction has been created successfully" });

    }

    [HttpDelete("{id}")]
    [Authorize]
    public async Task<ActionResult> DeleteTransaction(int id)
    {

        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var transaction = await _context.Transactions.FirstOrDefaultAsync(t => t.Id == id);
        if (transaction != null)
        {
            _context.Transactions.Remove(transaction);
            _context.SaveChanges();
        }
 

        var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId).Select(t =>
            t.transactionAmount
        ).SumAsync();

        var summary = await _context.Summary.Where(s => s.UserId == userId).FirstOrDefaultAsync();

        summary.UserId = userId;
        summary.expense = totalTransactionAmount;
        summary.balance = summary.budget - totalTransactionAmount;
        summary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
        _context.SaveChanges();

        return Ok(new { message = "Transaction has been removed successfully" });

    }

    [HttpPost("addBudget")]
    [Authorize]
    public async Task<ActionResult> AddBudget([FromBody] BudgetRequest budgetRequest)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId).FirstOrDefaultAsync();
        if (oldSummary == null)
        {
            var newSummary = new Summary();
            newSummary.UserId = userId;
            newSummary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budget = budgetRequest.budget;
            newSummary.balance = budgetRequest.budget;

            _context.Summary.Add(newSummary);
            _context.SaveChanges();
        }
        else
        {
            oldSummary.UserId = userId;
            oldSummary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            oldSummary.budget = oldSummary.budget + budgetRequest.budget;
            oldSummary.balance = oldSummary.budget - oldSummary.expense;

            _context.SaveChanges();
        }

        return Ok(new { message = "Budget has been updated successfully" });

    }
    
    [HttpPost("removeBudget")]
     [Authorize]
    public async Task<ActionResult> RemoveBudget([FromBody] BudgetRequest budgetRequest)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId).FirstOrDefaultAsync();
        if (oldSummary == null)
        {
            var newSummary = new Summary();
            newSummary.UserId = userId;
            newSummary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budget = budgetRequest.budget;
            newSummary.balance = budgetRequest.budget;

             _context.Summary.Add(newSummary);
            _context.SaveChanges();
        }
        else
        {
            oldSummary.UserId = userId;
            oldSummary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            oldSummary.budget = oldSummary.budget - budgetRequest.budget;
            oldSummary.balance = oldSummary.budget - oldSummary.expense;

            _context.SaveChanges();
        }

        return Ok(new { message = "Budget has been adjusted successfully" });

    }

}