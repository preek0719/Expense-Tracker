using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Database;

public class Transactions
{
    [Key]
    public int Id { get; set; }

    public DateOnly date { get; set; }

    public float transactionAmount { get; set; }

    public TransactionType? transactionType { get; set; }

    public int transactionTypeId { get; set; }

    public string? UserId { get; set; }
    public User? User { get; set; }


}