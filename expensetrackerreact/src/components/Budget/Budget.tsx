import React, { JSX, useContext, useState, useEffect } from "react";
import { ClipLoader } from 'react-spinners';
import {addBudget, removeBudget, getBudget} from "../../api/ApiClient"
import {BudgetContext} from "./BudgetContext";
import "./Budget.scss"

export function Budget(): JSX.Element {
   
    // const [budget, setBudget] = useState<string>('');
    // const [expense, setExpense] = useState<string>('');
    // const [balance, setBalance] = useState<string>('');
    const budgetContextManager = useContext(BudgetContext);
    const [inputBudget, setInputBudget] = useState<string>('');
    const [budgetDisplay, setBudgetDisplay] = useState(false);
    const [disabled, setDisabled] = useState(true);
    const [loading, setLoading] = useState(false);
    const hasNumber = /^(0|[1-9][0-9]*)$/;
    

    // const fetchBudget = async () => {      
    //     await getBudget()
    //     .then((response) => 
    //         {
               
    //             // setBudget(response.budget.toString());
    //             // setExpense(response.expense.toString());
    //             // setBalance(response.balance.toString());
    //         })  
    //     .catch((err) => console.log(err));        
    // };    

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputBudget(e.target.value);
        if (hasNumber.test(e.target.value)) {
            setDisabled(false);            
        }
        if (e.target.value == '') {
            setDisabled(true);
        }
    }

    const addToBudget = async (e: React.FormEvent) => {
        e.preventDefault(); 
        setLoading(true);       
        await addBudget({budget: Number(inputBudget)})
            .then(() => {budgetContextManager?.fetchBudget()})
            .then(() => {
                setInputBudget('');
                setBudgetDisplay(true);
                setDisabled(false);
                setLoading(false);
            })
            .catch((err) => {console.log(err)})              
    }

    const removeFromBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); 
        await removeBudget({budget: Number(inputBudget)})
            .then(() => {budgetContextManager?.fetchBudget()})
            .then(() => {
                setInputBudget('');
                setBudgetDisplay(true);
                setLoading(false); 
            })
            .catch((err) => {console.log(err)}) 
    }    

   
    // useEffect(() => {   
    //     setBudgetDisplay(true); 
    //     fetchBudget();
    // }, []);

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
    <div id="manage-budget">
        <h2>Manage your budget</h2>
        <input type="number"  value={inputBudget} onChange={handleChange}></input>
        <button type="submit" disabled={disabled} onClick={addToBudget}>Add to Budget</button>
        <button type="submit" disabled={disabled} onClick={removeFromBudget}>Remove from Budget</button>
        <table id='summary-table'>
            <tbody>
            <tr>
                <th>Budget</th>
                <th>Expense</th>
                <th>Balance</th>
            </tr>
            <tr>
                <td>{budgetDisplay && <p>{budgetContextManager?.balance}</p>}</td>
                <td>{budgetDisplay && <p>{budgetContextManager?.expense}</p>}</td>
                <td>{budgetDisplay && <p>{budgetContextManager?.balance}</p>}</td>
                {/* <td>{budgetDisplay && <p>{budget}</p>}</td>
                <td>{budgetDisplay && <p>{expense}</p>}</td>
                <td>{budgetDisplay && <p>{balance}</p>}</td> */}
            </tr>   
            </tbody>
        </table>         
    </div>

    )
    }

}