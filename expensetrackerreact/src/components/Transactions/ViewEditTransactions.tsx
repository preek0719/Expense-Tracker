import React, { JSX, useContext, useState, useEffect } from "react";
import { ClipLoader } from 'react-spinners';
import {BudgetContext} from "../Budget/BudgetContext";
import {getBudget, getAllTransactionTypes, TransactionTypes, addTransaction, getAllTransactions, removeTransaction, TransactionResponse} from "../../api/ApiClient"

export function ViewEditTransactions(): JSX.Element {

    const [transactions, setTransactions] = useState<TransactionResponse[]>();
    const [loading, setLoading] = useState(false);
    const budgetContextManager = useContext(BudgetContext);
   
    useEffect(() => {
        getAllTransactions()
            .then((response) => {
                setTransactions(response);    
                })
                .catch((err) => console.log(err));
        }, []);

     const removeTransactionfromUser = async (id: number) => {
            setLoading(true); 
            await removeTransaction(id) 
            .then(() => {
                budgetContextManager?.fetchBudget();
                setLoading(false);  
                getAllTransactions()
                .then((response) => {setTransactions(response)});            
            })      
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
    else if (transactions?.length === 0) {
        return (
        <p>No transactions to display!</p>
        )
    }
    else {    
    return (
        <table id='transactions-table'>
            <tbody>
                <tr>
                    <th>No.</th>
                    <th>Transaction Date</th>
                    <th>Transaction Amount</th>
                    <th>Expense Type</th>
                    <th>Action</th>
                </tr>
                {transactions?.map((t, index) => (
                    <tr key={t.id}>                      
                    <td>{index+1}</td>    
                    <td>{t.transactionDate}</td>
                    <td>{t.transactionAmount}</td>
                    <td>{t.transactionType}</td>
                    <td><button onClick={() => removeTransactionfromUser(t.id)} >Remove expense</button></td>
                </tr>
                ))}                
            </tbody>
        </table>
    )
    }

}