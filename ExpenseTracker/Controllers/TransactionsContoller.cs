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
    public async Task<ActionResult<List<TransactionsResponse>>> GetAllTransactions(DateOnly? fromDate, DateOnly? toDate)
    {
        try
        {  
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
             if (userId == null)
             {
            return Unauthorized("User not found");
             }  
           var transactions = await _context.Transactions.Where(t =>
           (!fromDate.HasValue || t.date >= fromDate.Value)&&  
           (!toDate.HasValue || t.date <= toDate.Value)&&(t.UserId == userId))    
            .Select(t => new TransactionsResponse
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

    [HttpGet("budget")]
    [Authorize]
    public async Task<ActionResult<BudgetResponse>> GetBudget(DateOnly? fromDate, DateOnly? toDate)
    {   
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var query = _context.Summary.Where(t => t.UserId == userId);
        
        if (fromDate.HasValue)
        {
            query = query.Where(t => t.budgetUpdatedDate >= fromDate.Value);
        }
         if (toDate.HasValue)
        {
            query = query.Where(t => t.budgetUpdatedDate <= toDate.Value);
        }

        var budget = await query.OrderByDescending(s => s.budgetUpdatedDate).ThenByDescending(s => s.Id).Select(s => new BudgetResponse
        {
            Id = s.Id,
            date = (DateOnly)s.budgetUpdatedDate!,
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

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate <= transactionsRequest.date).OrderByDescending(s => s.Id).FirstOrDefaultAsync();
               
        if (oldSummary != null)
        {
            var transaction = new Transactions
            {
                UserId = userId,
                date = transactionsRequest.date,
                transactionAmount = transactionsRequest.transactionAmount,
                transactionTypeId = _context.TransactionTypes.Where(t => t.transactionType == transactionsRequest.transactionType)
                                    .Select(t => t.Id).FirstOrDefault()

            };

            _context.Transactions.Add(transaction);
            await _context.SaveChangesAsync();

            var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= transactionsRequest.date).Select(t =>
                t.transactionAmount
            ).SumAsync();
        
            var newSummary = new Summary();

            newSummary!.UserId = userId;
            newSummary.expense = totalTransactionAmount;
            newSummary.budget = oldSummary.budget;
            newSummary.balance = oldSummary.budget - totalTransactionAmount;
            newSummary.expenseUpdatedDate = transactionsRequest.date;
            newSummary.budgetUpdatedDate = transactionsRequest.date;

            _context.Summary.Add(newSummary);
            await _context.SaveChangesAsync();

            var latestSummary = await _context.Summary.Where(s => s.UserId == userId)
                            .OrderByDescending(s => s.budgetUpdatedDate).ThenByDescending(s => s.Id)
                            .FirstOrDefaultAsync();
            var updatedTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= latestSummary.budgetUpdatedDate).Select(t =>
                t.transactionAmount
            ).SumAsync();                

            if (latestSummary != null)
            {
                latestSummary.expense = updatedTransactionAmount;
                latestSummary.balance = latestSummary.budget - updatedTransactionAmount;
                latestSummary.expenseUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);

                _context.Summary.Update(latestSummary);
                await _context.SaveChangesAsync();
            }

            return Ok(new { message = "Transaction has been created successfully" });
        }
        else
        {
            return BadRequest(new { message = "Add your budget before adding expenses" });
        }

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

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate <= transaction!.date).OrderByDescending(s => s.Id).FirstOrDefaultAsync();

     
           if (transaction != null)
            {
                _context.Transactions.Remove(transaction);
                await _context.SaveChangesAsync();
            }
            else
            {
                return BadRequest(new { message = "Transaction not found" });
            }


            var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= transaction.date).Select(t =>
                t.transactionAmount
            ).SumAsync();


            var newSummary = new Summary();

            newSummary!.UserId = userId;
            newSummary.expense = totalTransactionAmount;
            newSummary.budget = oldSummary!.budget;
            newSummary.balance = oldSummary.budget - totalTransactionAmount;
            newSummary.expenseUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budgetUpdatedDate = oldSummary.budgetUpdatedDate;

            _context.Summary.Add(newSummary);
            await _context.SaveChangesAsync();

            var latestSummary = await _context.Summary.Where(s => s.UserId == userId)
                            .OrderByDescending(s => s.budgetUpdatedDate).ThenByDescending(s => s.Id)
                            .FirstOrDefaultAsync();
            var updatedTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= latestSummary.budgetUpdatedDate).Select(t =>
                t.transactionAmount
            ).SumAsync();                

            if (latestSummary != null)
            {
                latestSummary.expense = updatedTransactionAmount;
                latestSummary.balance = latestSummary.budget - updatedTransactionAmount;
                latestSummary.expenseUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);

                _context.Summary.Update(latestSummary);
                await _context.SaveChangesAsync();
            }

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

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId).OrderByDescending(s => s.Id).ToListAsync();
        var newSummary = new Summary();
      
        if (oldSummary.Count == 0)
        {
            newSummary.UserId = userId;
            newSummary.budgetUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budget = budgetRequest.budget;
            newSummary.balance = budgetRequest.budget;
            newSummary.expenseUpdatedDate = null;
            _context.Summary.Add(newSummary);
            _context.SaveChanges();
        }
        else
        {
            newSummary.UserId = userId;
            newSummary.budgetUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budget = oldSummary.FirstOrDefault()!.budget + budgetRequest.budget;
            newSummary.balance = oldSummary.FirstOrDefault()!.budget + budgetRequest.budget - oldSummary.ElementAt(0).expense;
            newSummary.expenseUpdatedDate = oldSummary.FirstOrDefault()!.expenseUpdatedDate.HasValue ? oldSummary.ElementAt(0).expenseUpdatedDate : null;
            _context.Summary.Add(newSummary);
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

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId).OrderByDescending(s => s.Id).ToListAsync();
        var newSummary = new Summary();
    
        if (oldSummary.Count != 0)
        {
            newSummary.UserId = userId;
            newSummary.budgetUpdatedDate = DateOnly.FromDateTime(DateTime.UtcNow);
            newSummary.budget = oldSummary.FirstOrDefault()!.budget - budgetRequest.budget;
            newSummary.balance = oldSummary.FirstOrDefault()!.budget - budgetRequest.budget - oldSummary.FirstOrDefault()!.expense;
            newSummary.expenseUpdatedDate = oldSummary.FirstOrDefault()!.expenseUpdatedDate.HasValue ? oldSummary.FirstOrDefault()!.expenseUpdatedDate : null;
            _context.Summary.Add(newSummary);
            _context.SaveChanges();

            return Ok(new { message = "Budget has been adjusted successfully" });
        }
        else
        {
             return BadRequest(new { message = "Add your budget before removing" });
        }
    }

}