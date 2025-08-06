using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Request;

public class TransactionsRequest
{
    
    public DateOnly date { get; set; }

    public float transactionAmount { get; set; }

    public int transactionTypeId { get; set; }


}