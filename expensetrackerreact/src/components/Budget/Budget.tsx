import React, { JSX, useContext, useState } from "react";
import { ClipLoader } from 'react-spinners';
import {addBudget, removeBudget} from "../../api/ApiClient"
import {BudgetContext} from "./BudgetContext";
import "./Budget.scss"

export function Budget(): JSX.Element {
   
    const budgetContextManager = useContext(BudgetContext);
    const [inputBudget, setInputBudget] = useState<string>('');  
    const [budgetDate, setBudgetDate] = useState(new Date().toISOString().split('T')[0]); 
    const [disabled, setDisabled] = useState(true);
    const [loading, setLoading] = useState(false);
    const hasNumber = /^(0|[1-9][0-9]*)$/;
    

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInputBudget(value);
        setDisabled(!hasNumber.test(value));
    }

    const addToBudget = async (e: React.FormEvent) => {
        e.preventDefault(); 
        setLoading(true);           
        try {
            await addBudget({ date: budgetDate, budget: Number(inputBudget) });
            await budgetContextManager?.fetchBudget();
            budgetContextManager?.setBudgetDisplay(true);
            setInputBudget('');
            setDisabled(true);
            } catch (err) {
            console.error("Add to budget failed:", err);
            } finally {
            setLoading(false);
        }
              
    }

    const removeFromBudget = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true); 
        
        try {
            await removeBudget({ date: budgetDate, budget: Number(inputBudget) });
            await budgetContextManager?.fetchBudget();
            budgetContextManager?.setBudgetDisplay(true);
            setInputBudget('');
            setDisabled(true);
        } catch (err) {
            console.error("Remove from budget failed:", err);
        } finally {
            setLoading(false);
        }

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
            <LoadingSpinner />
        )
    }
    else if (Number(budgetContextManager?.budget) === 0) {
         return (
             <div id="manage-budget">
                <h2>Manage your budget</h2>
                <input id="budget" type="number"  value={inputBudget} onChange={handleChange}></input>
                <input type="date" disabled={disabled} className="budget-date" value={budgetDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setBudgetDate(e.target.value)} />
                 <div id="budget-button-group">   
                <button type="submit" disabled={disabled} onClick={addToBudget}>Add to Budget</button>
                <button type="submit" disabled={disabled} onClick={removeFromBudget}>Remove from Budget</button>    
                </div>           
            </div>
    )        
    }
    else {
    return (
    <div id="manage-budget">
        <h2>Manage your budget</h2>
        <input id="budget" type="number"  value={inputBudget} onChange={handleChange}></input>
        <input type="date" disabled={disabled} className="budget-date" value={budgetDate} onChange={(e: React.ChangeEvent<HTMLInputElement>)  => setBudgetDate(e.target.value)} />
         <div id="budget-button-group">    
        <button type="submit" disabled={disabled} onClick={addToBudget}>Add to Budget</button>
        <button type="submit" disabled={disabled} onClick={removeFromBudget}>Remove from Budget</button>
        </div>
        <table id='summary-table'>
            <tbody>
            <tr>
                <th>Budget</th>
                <th>Expense</th>
                <th>Balance</th>
            </tr>
            <tr>
                <td>{budgetContextManager?.budgetDisplay && <p>{budgetContextManager?.budget}</p>}</td>
                <td>{budgetContextManager?.budgetDisplay && <p>{budgetContextManager?.expense}</p>}</td>
                <td>{budgetContextManager?.budgetDisplay && <p>{budgetContextManager?.balance}</p>}</td>
            </tr>   
            </tbody>
        </table>         
    </div>

    )
    }

}