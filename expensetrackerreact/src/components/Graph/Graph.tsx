import React, { JSX, useState, useContext } from "react";
import {getBudget, getAllTransactions} from "../../api/ApiClient";
import { PieChart } from '@mui/x-charts/PieChart';
import { LoginContext} from "../../components/LoginManager/LoginContext";
import "./Graph.scss"

export function Graph(): JSX.Element {

    const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
    const [graphDisplay, setGraphDisplay] = useState(false);    
    const [pieData, setPieData] = useState<{id: number, value: number, label: string}[]>([]);
    const [budget, setBudget] = useState<string>('');
    const [expense, setExpense] = useState<string>('');
    const [balance, setBalance] = useState<string>('');

    const setGraphValues = async (e: React.FormEvent) => {
        e.preventDefault();
        //  setLoading(true); 
       
         await getAllTransactions(fromDate, toDate)
          .then(async (response) => {
            
            // const transactionSum  = response.reduce((acc, curValue) => acc + curValue.transactionAmount, 0);
          
            const types = [...new Set(response.map(t => t.transactionType))];
            const expenseWithTransaction : {[key :string] : number}[] = [];
            types.forEach(
                type => {
                    const sum = response.filter(e => e.transactionType === type)
                                .reduce((acc, e) => acc +e.transactionAmount, 0);   
                                expenseWithTransaction.push({[type]: sum })
        });
       
            
        let data: { id: number, value: number, label: string }[] = [];
        expenseWithTransaction.forEach(te => {
        const entries = Object.entries(te).map(([label, value], index) => ({
        id: data.length + index, 
        value,
        label,
         }));
         data.push(...entries);
        });
        setPieData(data);
        console.log(pieData)
        
        const budgetResponse = await getBudget(toDate);
            setBudget(budgetResponse.budget.toString());
            setExpense(budgetResponse.expense.toString());
            setBalance(budgetResponse.balance.toString());
        
        setGraphDisplay(true);
        
        
        })        
           .catch((err) => console.log(err));
        }

         const {isLoggedIn} = useContext(LoginContext);
        
              if (isLoggedIn === false) {   
                 return (          
                    <div id="graph-page">  
                       <h2><a href="/">Log in</a> to view your summary</h2>   
                    </div>                         
                 )  
                 }

else {
return (
<div className="graph-page">
    <div id="date-picker">
        <label>From-Date</label>
        <input type="date" className="from-date" value={fromDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setFromDate(e.target.value)} />
        <label>To-Date</label>
        <input type="date" className="to-date" value={toDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setToDate(e.target.value)} />
        <div className="button-wrapper">
        <button  id="generate-graph" type="submit" onClick={setGraphValues}>Generate</button>
        </div>
    </div>
        {graphDisplay && ( <div className="graph-container"> <PieChart
         series={[{ data: pieData }]}
          width={300}
         height={300}
        /></div>)}
        {pieData.length > 0  && graphDisplay && Number(budget) < Number(expense) && (<p>Your budget is {budget} and your expenses are {expense}. You have exceeded your budget by {-balance}</p>)}
        {pieData.length > 0 && graphDisplay && Number(budget) > Number(expense) && (<p>Your budget is {budget} and your expenses are {expense}. You are within your budget</p>)}
</div>
)
}

}