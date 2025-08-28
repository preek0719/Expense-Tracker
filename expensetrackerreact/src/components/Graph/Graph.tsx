import React, { JSX, useContext, useState, useEffect } from "react";
import {getBudget, getAllTransactionTypes, TransactionTypes, addTransaction, getTransaction, getAllTransactions} from "../../api/ApiClient";
import { ClipLoader } from 'react-spinners';
import { PieChart } from '@mui/x-charts/PieChart';
import "./Graph.scss"

export function Graph(): JSX.Element {

    const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
    const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);
    const [graphDisplay, setGraphDisplay] = useState(false);    
    const [pieData, setPieData] = useState<{id: number, value: number, label: string}[]>([]);
    const [budget, setBudget] = useState<string>('');
    const [expense, setExpense] = useState<string>('');
    const [balance, setBalance] = useState<string>('');

      useEffect(() => {                            
                          getBudget(fromDate, toDate)
                           .then((response) => 
                     {
                         setBudget(response.budget.toString());
                         setExpense(response.expense.toString());
                         setBalance(response.balance.toString())});
                  }, [graphDisplay]);  
    
    const setGraphValues = async (e: React.FormEvent) => {
        e.preventDefault();
        //  setLoading(true); 
         await getAllTransactions(fromDate, toDate)
          .then((response) => {
            
            const transactionSum  = response.reduce((acc, curValue) => acc + curValue.transactionAmount, 0);
          
            const types = [...new Set(response.map(t => t.transactionType))];
            const expenseWithTransaction : {[key :string] : number}[] = [];
            types.forEach(
                type => {
                    const sum = response.filter(e => e.transactionType === type)
                                .reduce((acc, e) => acc +e.transactionAmount, 0);   
                                expenseWithTransaction.push({[type]: (sum / transactionSum)*100 })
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
        setGraphDisplay(true);
        })        
           .catch((err) => console.log(err));
        }


return (

    <div id="date-picker">
        <label>From-Date</label>
        <input type="date" className="from-date" value={fromDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setFromDate(e.target.value)} />
        <label>To-Date</label>
        <input type="date" className="to-date" value={toDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setToDate(e.target.value)} />
        <button type="submit" onClick={setGraphValues}>Generate</button>
        {graphDisplay && ( <PieChart
         series={[{ data: pieData }]}
          width={200}
         height={200}
        />)}
        {graphDisplay && Number(budget) < Number(expense) && (<p>Your budget is {budget} and your expenses are {expense}. You have exceeded your budget by {balance}</p>)}
        {graphDisplay && Number(budget) > Number(expense) && (<p>Your budget is {budget} and your expenses are {expense}. You are within your budget</p>)}
    </div>
)

}