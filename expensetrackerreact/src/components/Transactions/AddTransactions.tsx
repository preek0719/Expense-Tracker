import React, { JSX, useContext, useState, useEffect } from "react";
import { ClipLoader } from 'react-spinners';
import {getBudget, getAllTransactionTypes, TransactionTypes, addTransaction} from "../../api/ApiClient";
import {BudgetContext} from "../Budget/BudgetContext";
import {ViewEditTransactions} from "./ViewEditTransactions"
import "./AddTransactions.scss"

export function AddTransactions(): JSX.Element {

    type Expense = {
        id: number,
        date: string,
        amount: string,
        expenseType: TransactionTypes[];
    }

    // const [budget, setBudget] = useState<string>('');
    // const [expense, setExpense] = useState<string>('');
    // const [balance, setBalance] = useState<string>('');
    const budgetContextManager = useContext(BudgetContext);
    const [showTable, setShowTable] = useState(false);
    const [expenseTypes, setExpenseTypes] = useState<TransactionTypes[]>([]);
    const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
    const [transactionAmount, setTransactionAmount] = useState<string>('');
    const [transactionType, setTransactionType] = useState<string>('');
    const [rows, setRows] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(false);
    const hasNumber = /^(0|[1-9][0-9]*)$/;

    // const fetchBudget = async () => {      
    //         await getBudget()
    //         .then((response) => 
    //             {
    //                 setBudget(response.budget.toString());
    //                 setExpense(response.expense.toString());
    //                 setBalance(response.balance.toString());
    //             })  
    //         .catch((err) => console.log(err));        
    //     };    
   
    useEffect(() => {
        getAllTransactionTypes()
            .then((response) => {setExpenseTypes(response)})
            .catch((err) => console.log(err));
    }, []);

    const addRows = (() =>
        {
            const newRows = {id: rows.length, date: transactionDate, amount: transactionAmount, expenseType: expenseTypes};
            setRows([...rows, newRows]);
        }) 
    
    const removeRows = ((id: number) =>
        {
            setRows(rows.filter((row) => row.id != id ));
        }) 

    const addTransactionToUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); 
        const transaction = {date: new Date(transactionDate).toISOString().split('T')[0], transactionAmount: Number(transactionAmount), transactionType: transactionType}
        await addTransaction(transaction)
            .then(() =>
                {
                budgetContextManager?.fetchBudget();
                setLoading(false);
                setTransactionAmount('');
                setTransactionType('Select your expense type');
                }
            )
            .catch((err) => console.log(err));
    }

    const LoadingSpinner = () => {
         return (
             <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
             <ClipLoader color="#242525ff" size={100} />
             </div>
             );
        };      

 
    if (loading === true) {
        return (
            LoadingSpinner()
        )
    }
    else {
    return (
        <div id="manage-expense">
            <h2>Manage your expenses</h2>
            <button onClick={(e) => {e.preventDefault(); setShowTable(true)}} disabled={showTable}>View your transactions</button>
            <button onClick={(e) => {e.preventDefault(); setShowTable(false)}} disabled={!showTable}>Hide</button>
            <button type="submit" onClick={addRows}>Add an expense</button>
            <form className="expense">
                {rows.map((row) => (                   
                    <div key={row.id}>
                    <label>Date:&nbsp;
                        <input type="date" className="transaction-date" value={transactionDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setTransactionDate(e.target.value)} />
                    </label>
                    <label>Amount:&nbsp;
                        <input type="number" className="transaction-amount" value={transactionAmount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTransactionAmount(e.target.value)} />
                    </label>
                    <label>Expense-Type:&nbsp;
                        <select className="transaction-type" value={transactionType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTransactionType(e.target.value)}>
                            <option value="">Select your expense type</option>
                            {row.expenseType.map((e) => (
                                <option value={e.transactionType} key={e.id}>{e.transactionType}</option>
                            ))}
                        </select>
                    </label>
                    <button type="submit" onClick={addTransactionToUser}>Add</button>
                    <button type="submit" onClick={() => removeRows(row.id)}>Remove</button><br></br>                                      
                    
                </div>
            ))}         
            </form>
            {showTable && <ViewEditTransactions />}
        </div> 
    )
    }

}