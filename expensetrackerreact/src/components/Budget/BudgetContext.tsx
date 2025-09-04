import React, {createContext, JSX, useEffect, useState} from 'react';
import {getBudget} from "../../api/ApiClient"

export interface BudgetContextType  {
    budget: string;
    expense: string;
    balance: string;
    budgetDisplay: boolean;
    setBudget: (value: string) => void;
    setExpense: (value: string) => void;
    setBalance: (value: string) => void;
    setBudgetDisplay: (value: boolean) => void;
    fetchBudget : () => void
}

export const BudgetContext = createContext<BudgetContextType | null>(null);

export function BudgetManager({children}: {children: React.ReactNode}) : JSX.Element {

         const [budget, setBudget] = useState<string>('');
         const [expense, setExpense] = useState<string>('');
         const [balance, setBalance] = useState<string>('');
         const [budgetDisplay, setBudgetDisplay] = useState(false);

         const fetchBudget = async () => {   
                 
        try {
           const response = await getBudget();
           setBudget(response.budget.toString());
           setExpense(response.expense.toString());
           setBalance(response.balance.toString());
          } catch (err) {
         console.error("Failed to fetch budget:", err);
         }        
         };  

        useEffect(() => {              
             const initializeBudget = async () => {
            await fetchBudget();
            setBudgetDisplay(true);
             };
              initializeBudget();
        }, []);   


          return (
                  <BudgetContext.Provider value={{budget, expense, balance, budgetDisplay, setBudget, setBalance, setExpense, setBudgetDisplay, fetchBudget }}>
                      {children}
                  </BudgetContext.Provider>
              );
}

