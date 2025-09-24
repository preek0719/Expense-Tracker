import React, { JSX, useContext} from "react";
import {Budget} from "../../components/Budget/Budget";
import { BudgetManager} from "../../components/Budget/BudgetContext";
import {AddTransactions} from "../../components/Transactions/AddTransactions";
import { LoginContext} from "../../components/LoginManager/LoginContext";
import "./Summary.scss"

export function Summary(): JSX.Element {

   const {isLoggedIn} = useContext(LoginContext);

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
             <><Budget />
             <hr className="section-divider" />
             <AddTransactions /></>
             </BudgetManager>
       )
   }
}