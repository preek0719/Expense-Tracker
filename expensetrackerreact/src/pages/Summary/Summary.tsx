import React, { JSX, useContext, useState, useEffect } from "react";
import {Budget} from "../../components/Budget/Budget";
import {BudgetContext, BudgetManager} from "../../components/Budget/BudgetContext";
import {AddTransactions} from "../../components/Transactions/AddTransactions";
import { LoginContext} from "../../components/LoginManager/LoginContext";
import "./Summary.scss"

export function Summary(): JSX.Element {

    const budgetContextManager = useContext(BudgetContext);

   const {isLoggedIn} = useContext(LoginContext);
    useEffect(() => {   
            if (budgetContextManager) {
      //   setBudgetDisplay(true); 
        budgetContextManager.fetchBudget();
    }}, []);

      if (isLoggedIn === false) {   
         return (          
            <div id="summary">  
               <h2><a href="/">Log in</a> to manage your expenses</h2>   
            </div>                         
         )  
         }
      else {
        

         return (
            <BudgetManager>
             <><Budget /><AddTransactions /></>
             </BudgetManager>
       )
   }
}