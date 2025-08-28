using System.ComponentModel.DataAnnotations;

namespace ExpenseTracker.Models.Database;

public class Summary
{
    [Key]
    public int Id { get; set; }

    public DateOnly? budgetUpdatedDate { get; set; }
    public DateOnly? expenseUpdatedDate { get; set; }
    public float budget { get; set; }

    public float expense { get; set; }

    public float balance { get; set; }

    public string? UserId { get; set; }
    public User? User { get; set; }


}