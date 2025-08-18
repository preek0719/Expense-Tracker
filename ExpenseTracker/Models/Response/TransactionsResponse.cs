using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Response;

public class TransactionsResponse
{
    public int Id { get; set; }
    public DateOnly transactionDate { get; set; }

    public float transactionAmount { get; set; }
    public string? transactionType { get; set; }


}