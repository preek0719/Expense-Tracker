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

    const budgetContextManager = useContext(BudgetContext);
    const [showTable, setShowTable] = useState(false);
    const [expenseTypes, setExpenseTypes] = useState<TransactionTypes[]>([]);
    const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
    const [transactionAmount, setTransactionAmount] = useState<string>('');
    const [transactionType, setTransactionType] = useState<string>('');
    const [rows, setRows] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState<{ date?: string; amount?: string; type?: string }>({});
    const hasNumber = /^(0|[1-9][0-9]*)$/;

  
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
        const newErrors: { date?: string; amount?: string; type?: string } = {};
        if (!transactionDate) {
            newErrors.date = "Date is required";
        }
        if (!transactionAmount) {
            newErrors.amount = "Amount is required";
        }
        if (!transactionType || transactionType == "Select your expense type") {
            newErrors.type = "Expense Type is required";
        }

                
        if (Object.keys(newErrors).length > 0) {
                setErrors(newErrors);
                return; // Stop submission if there are errors
            }

        setErrors({}); // Clear previous errors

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
            <div id="groupbuttton">
            <button onClick={(e) => {e.preventDefault(); setShowTable(true)}} disabled={showTable}>View your transactions</button>
            <button onClick={(e) => {e.preventDefault(); setShowTable(false)}} disabled={!showTable}>Hide</button>
            <button type="submit" onClick={addRows}>Add an expense</button>
            </div>
            <form className="expense">
                {rows.map((row) => (                   
                    <div key={row.id} className="transaction-row">
                    <label>Date:&nbsp;
                        <input type="date" className="transaction-date" value={transactionDate} required onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setTransactionDate(e.target.value)} />                            
                    </label>
                    {errors.date && <span className="error-transaction">{errors.date}</span>}
                    <label>Amount:&nbsp;
                        <input type="number" className="transaction-amount" required value={transactionAmount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTransactionAmount(e.target.value)} />                            
                    </label>
                   {errors.amount && <span className="error-transaction">{errors.amount}</span>}
                    <label>Expense-Type:&nbsp; </label>
                        <select className="transaction-type" value={transactionType} required onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTransactionType(e.target.value)}>
                            <option value="">Select your expense type</option>
                            {row.expenseType.map((e) => (
                                <option value={e.transactionType} key={e.id}>{e.transactionType}</option>
                            ))}                            
                        </select>                         
                   
                     {errors.type && <span className="error-transaction">{errors.type}</span>}
                     <div id="transactions-add-remove-button">
                    <button type="submit" onClick={addTransactionToUser}>Add Expense</button>
                    <button type="submit" onClick={() => removeRows(row.id)}>Remove Row</button><br></br>   
                    </div> 
                    
                     
                   
                    
                </div>
            ))}         
            </form>
            {showTable && <ViewEditTransactions />}
        </div> 
    )
    }

}