using ExpenseTracker.Database;
using ExpenseTracker.Models;
using ExpenseTracker.Models.Database;

namespace ExpenseTracker.Helpers;

public static class TransactionTypeSeeder
{

    public static async Task CreateTransactionTypes(IServiceProvider serviceProvider)
    {
        var context = serviceProvider.GetRequiredService<ExpenseTrackerDbContext>();

        if (!context.Set<TransactionType>().Any())
        {
            List<TransactionType> transactionTypes = [
                new TransactionType {Id=1, transactionType="groceries"},
                new TransactionType {Id=2, transactionType="entertainment"},
                new TransactionType {Id=3, transactionType="dine-out"},
                new TransactionType {Id=4, transactionType="utilities"},
                new TransactionType {Id=5, transactionType="rent"},
                new TransactionType {Id=6, transactionType="shopping"},
                new TransactionType {Id=7, transactionType="holiday"},
                new TransactionType {Id=8, transactionType="transportation"}
            ];
            await context.Set<TransactionType>().AddRangeAsync(transactionTypes);
        }
        await context.SaveChangesAsync();
    }
}