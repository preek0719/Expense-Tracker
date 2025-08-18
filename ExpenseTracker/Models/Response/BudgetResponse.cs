using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Response;

public class BudgetResponse
{
    public int Id { get; set; }
    public DateOnly date { get; set; }

    public float budget { get; set; }
    public float expense {get; set;}
    public float balance {get; set;}


}