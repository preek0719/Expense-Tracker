import React, {createContext, JSX, useEffect, useState} from 'react';
import {getBudget} from "../../api/ApiClient"

export interface BudgetContextType  {
    budget: string;
    expense: string;
    balance: string;
    setBudget: (value: string) => void;
    setExpense: (value: string) => void;
    setBalance: (value: string) => void;
    fetchBudget : () => void
}

export const BudgetContext = createContext<BudgetContextType | null>(null);

export function BudgetManager({children}: {children: React.ReactNode}) : JSX.Element {

         const [budget, setBudget] = useState<string>('');
         const [expense, setExpense] = useState<string>('');
         const [balance, setBalance] = useState<string>('');
     //     const [budgetDisplay, setBudgetDisplay] = useState(false);

         const fetchBudget = async () => {      
                 await getBudget()
                 .then((response) => 
                     {
                         setBudget(response.budget.toString());
                         setExpense(response.expense.toString());
                         setBalance(response.balance.toString());
                     })  
                 .catch((err) => console.log(err));        
             };  

          useEffect(() => {   
               //    setBudgetDisplay(true); 
                  fetchBudget();
          }, []);   


          return (
                  <BudgetContext.Provider value={{budget, expense, balance, setBudget, setBalance, setExpense, fetchBudget }}>
                      {children}
                  </BudgetContext.Provider>
              );
}

