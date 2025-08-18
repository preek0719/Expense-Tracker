import React, { JSX, useContext, useState, useEffect } from "react";
import { ClipLoader } from 'react-spinners';
import {getBudget, getAllTransactionTypes, TransactionTypes, addTransaction, getAllTransactions, TransactionResponse} from "../../api/ApiClient"

export function ViewEditTransactions(): JSX.Element {

    const [transactions, setTransactions] = useState<TransactionResponse[]>();
   
    useEffect(() => {
        getAllTransactions()
            .then((response) => {
                setTransactions(response);    
                })
                .catch((err) => console.log(err));
        }, []);

    return (
        <table id='transactions-table'>
            <tbody>
                <tr>
                    <th>Transaction Date</th>
                    <th>Transaction Amount</th>
                    <th>Expense Type</th>
                </tr>
                {transactions?.map((t) => (
                    <tr key={t.id}>
                    <td>{t.transactionDate}</td>
                    <td>{t.transactionAmount}</td>
                    <td>{t.transactionType}</td>
                </tr>
                ))}                
            </tbody>
        </table>
    )


}