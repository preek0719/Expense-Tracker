using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Request;

public class BudgetRequest
{
    
    public DateOnly date { get; set; }
    public float budget { get; set; }



}