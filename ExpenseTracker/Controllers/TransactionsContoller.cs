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
            var transactions = await _context.Transactions.ToListAsync();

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

    [HttpGet("transaction/{id}")]
    [Authorize]
    public async Task<ActionResult> GetTransaction(string id)
    {
        var transaction = await _context.Transactions.Where(t => t.UserId == id).ToListAsync();

        return Ok(transaction);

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
            transactionTypeId = transactionsRequest.transactionTypeId,

        };

        _context.Transactions.Add(transaction);
        _context.SaveChanges();

        var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId).Select(t =>
            t.transactionAmount
        ).SumAsync();

        // var summary = _context.Summary.FirstOrDefault();

        var summary = _context.Summary.Where(s => s.UserId == userId).FirstOrDefault();

        summary.UserId = userId;
        summary.expense = totalTransactionAmount;
        summary.balance = summary.budget - totalTransactionAmount;
        summary.updatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
        _context.SaveChanges();

        return Ok(new { message = "Transaction has been created successfully" });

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

        // var oldSummary = _context.Summary.FirstOrDefault();

        var oldSummary = _context.Summary.Where(s => s.UserId == userId).FirstOrDefault();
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
            oldSummary.budget = budgetRequest.budget;
            oldSummary.balance = budgetRequest.budget - oldSummary.expense;

            _context.SaveChanges();
        }

        return Ok(new { message = "Budget has been updated successfully" });

    }

}