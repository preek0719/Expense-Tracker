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
    public async Task<ActionResult<BudgetResponse>> GetBudget(DateOnly? onDate)
    {   
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized("User not found");
        }

        var query = _context.Summary.Where(t => t.UserId == userId);
        
       
         if (onDate.HasValue)
        {
            query = query.Where(t => t.budgetUpdatedDate <= onDate.Value);
        }

        var budget = await query.OrderByDescending(s => s.budgetUpdatedDate).Select(s => new BudgetResponse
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

        var affectedSummary =  await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate == transactionsRequest.date)
                    .FirstOrDefaultAsync();

        if (affectedSummary != null)
        {

            affectedSummary.expense = totalTransactionAmount;
            affectedSummary.balance = affectedSummary.budget - affectedSummary.expense;
            affectedSummary.expenseUpdatedDate = transactionsRequest.date;
            _context.Summary.Update(affectedSummary);
            await _context.SaveChangesAsync();
            
            var futureSummaries = 
            await _context.Summary
                .Where(s => s.UserId == userId && s.budgetUpdatedDate > transactionsRequest.date)
                .ToListAsync()
           ;

            if (futureSummaries.Count != 0) {
                foreach (var summary in futureSummaries)
                    {   
                        totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= summary.budgetUpdatedDate).Select(t =>
                                        t.transactionAmount
                                    ).SumAsync();
                               
                        summary.expense = totalTransactionAmount;
                        summary.balance = summary.budget - summary.expense;
                        if (summary.expenseUpdatedDate == null)
                        {
                        summary.expenseUpdatedDate = transactionsRequest.date;   
                        }
                        
                        _context.Summary.Update(summary);
                    }    
                    await _context.SaveChangesAsync();               
                }    
           }
        else
        {

            var closestBefore =
                    await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate < transactionsRequest.date)
                    .OrderBy(s => s.budgetUpdatedDate)
                    .FirstOrDefaultAsync();

            var closestAfter = closestBefore == null ?
                    await _context.Summary.Where(s => s.UserId == userId && s.expenseUpdatedDate > transactionsRequest.date)
                    .OrderBy(s => s.budgetUpdatedDate)
                    .FirstOrDefaultAsync()
                     : null;

            var closestSummary = closestBefore ?? closestAfter;

            if (closestSummary != null)
            {

                totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= transactionsRequest.date).Select(t =>
                t.transactionAmount
              ).SumAsync();

                var newSummary = new Summary();

                newSummary!.UserId = userId;
                newSummary.expense = totalTransactionAmount;
                newSummary.budget = closestSummary.budget;
                newSummary.balance = closestSummary.budget - totalTransactionAmount;
                newSummary.expenseUpdatedDate = transactionsRequest.date;
                newSummary.budgetUpdatedDate = transactionsRequest.date;

                _context.Summary.Add(newSummary);
                await _context.SaveChangesAsync();


            var futureSummaries = 
            await _context.Summary
                .Where(s => s.UserId == userId && s.budgetUpdatedDate > transactionsRequest.date)
                .ToListAsync()
           ;

            if (futureSummaries.Count != 0) {
                foreach (var summary in futureSummaries)
                    {   
                        totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= summary.budgetUpdatedDate).Select(t =>
                                        t.transactionAmount
                                    ).SumAsync();
                        summary.expense = totalTransactionAmount;
                        summary.balance = summary.budget - summary.expense;
                        if (summary.expenseUpdatedDate == null)
                        {
                        summary.expenseUpdatedDate = transactionsRequest.date;   
                        }
                        _context.Summary.Update(summary);
                    }    
                    await _context.SaveChangesAsync();               
                }  
            }

            else
            {
                return NotFound("No reference summary found to base the new record on.");
            }

        }

       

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
                await _context.SaveChangesAsync();
            }
        else
            {
                return BadRequest(new { message = "Transaction not found" });
            }

        var totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= transaction.date).Select(t =>
                t.transactionAmount
            ).SumAsync();    

        var affectedSummary = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate == transaction.date)
                    .FirstOrDefaultAsync();

        if (affectedSummary != null)
        {
            affectedSummary.expense = totalTransactionAmount;
            affectedSummary.balance = affectedSummary.budget - affectedSummary.expense;
            affectedSummary.expenseUpdatedDate = transaction.date;
            _context.Summary.Update(affectedSummary);
            await _context.SaveChangesAsync();
        }
        
        var futureSummaries = 
            await _context.Summary
                .Where(s => s.UserId == userId && s.budgetUpdatedDate > transaction.date)
                .ToListAsync()
           ;

        if (futureSummaries.Count != 0) {
            foreach (var summary in futureSummaries)
                {   
                    totalTransactionAmount = await _context.Transactions.Where(t => t.UserId == userId && t.date <= summary.budgetUpdatedDate).Select(t =>
                                        t.transactionAmount
                                    ).SumAsync();
                    summary.expense = totalTransactionAmount;
                    summary.balance = summary.budget - summary.expense;     
                    _context.Summary.Update(summary);
                   }    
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

        var oldSummary = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate == budgetRequest.date)
                        .FirstOrDefaultAsync();

        var previousSummaries = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate < budgetRequest.date)
                        .OrderByDescending(s => s.budgetUpdatedDate)
                        .FirstOrDefaultAsync();         

        var newSummary = new Summary();

        if (oldSummary == null && previousSummaries == null)
        {
            newSummary.UserId = userId;
            newSummary.budgetUpdatedDate = budgetRequest.date;
            newSummary.budget = budgetRequest.budget;
            newSummary.balance = budgetRequest.budget;
            newSummary.expenseUpdatedDate = null;
            _context.Summary.Add(newSummary);
            _context.SaveChanges();

            //update future summaries
            var futureSummaries = await _context.Summary
                .Where(s => s.UserId == userId && s.budgetUpdatedDate > budgetRequest.date)
                .ToListAsync();

            if (futureSummaries.Count != 0)
            {
                
                foreach (var summary in futureSummaries)
                {
                    summary.budget += budgetRequest.budget;
                    summary.balance = summary.budget - summary.expense;
                    _context.Summary.Update(summary);
                    
                }
                await _context.SaveChangesAsync();
            }
        }
            
            if (oldSummary == null && previousSummaries != null)
            {
           
                newSummary.UserId = userId;
                newSummary.budgetUpdatedDate = budgetRequest.date;
                newSummary.budget = previousSummaries.budget + budgetRequest.budget;
                newSummary.expense = previousSummaries.expense;
               newSummary.balance = newSummary.budget - newSummary.expense;           
                newSummary.expenseUpdatedDate = null;
                _context.Summary.Add(newSummary);
                _context.SaveChanges();

                //update future summaries
                var futureSummaries = await _context.Summary
                   .Where(s => s.UserId == userId && s.budgetUpdatedDate > budgetRequest.date)
                   .ToListAsync();

                if (futureSummaries.Count != 0)
                {
                    
                    foreach (var summary in futureSummaries)
                    {
                        summary.budget += budgetRequest.budget;
                        summary.balance = summary.budget - summary.expense;
                        _context.Summary.Update(summary);
                        Console.WriteLine(summary.budget);
                    }
                    await _context.SaveChangesAsync();
                }


            }
            else
            {
                
            var existingSummary = oldSummary;
            if (existingSummary != null)
            {
                existingSummary.budgetUpdatedDate = budgetRequest.date;
                existingSummary.budget += budgetRequest.budget;
                existingSummary.balance = existingSummary.budget - existingSummary.expense;
                _context.Summary.Update(existingSummary);
                _context.SaveChanges();

                var futureSummaries = await _context.Summary
                   .Where(s => s.UserId == userId && s.budgetUpdatedDate > budgetRequest.date)
                   .ToListAsync();

                if (futureSummaries.Count != 0)
                {

                    foreach (var summary in futureSummaries)
                    {
                        summary.budget += budgetRequest.budget;
                        summary.balance = summary.budget - summary.expense;
                        _context.Summary.Update(summary);
                    }
                    await _context.SaveChangesAsync();
                }
            }
            }
        await _context.SaveChangesAsync();

        return Ok(new { message = "Budget has been updated and propogated successfully" });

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


        var existingSummary = await _context.Summary.Where(s => s.UserId == userId && s.budgetUpdatedDate == budgetRequest.date)
                        .FirstOrDefaultAsync();                   
        
           
        if (existingSummary != null)
        {
            existingSummary.budgetUpdatedDate = budgetRequest.date;
            existingSummary.budget -= budgetRequest.budget;
            existingSummary.balance = existingSummary.budget - existingSummary.expense;

            _context.Summary.Update(existingSummary);
            _context.SaveChanges();

             var futureSummaries = await _context.Summary
                .Where(s => s.UserId == userId && s.budgetUpdatedDate > budgetRequest.date)
                .ToListAsync();

            foreach (var summary in futureSummaries)
            {
                summary.budget -= budgetRequest.budget;            
                summary.balance = summary.budget - summary.expense;
                _context.Summary.Update(summary);

            }    
            await _context.SaveChangesAsync();

            return Ok(new { message = "Budget has been adjusted successfully" });
        }
        else
        {
             return BadRequest(new { message = "Add your budget before removing" });
        }
    }

}