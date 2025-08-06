using Microsoft.EntityFrameworkCore;
using ExpenseTracker.Models.Database;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;


namespace ExpenseTracker.Database;

public class ExpenseTrackerDbContext : IdentityDbContext<User>
{
    public DbSet<Transactions> Transactions { get; set; }
    public DbSet<Summary> Summary { get; set; }    
    public DbSet<TransactionType> TransactionTypes { get; set; }
    

    
public ExpenseTrackerDbContext(DbContextOptions<ExpenseTrackerDbContext> options)
                            : base(options)
    {
    }
}
