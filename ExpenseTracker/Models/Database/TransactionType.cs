using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Database;

public class TransactionType
{
    [Key]
    public int Id { get; set; }

    public string? transactionType { get; set; }

}