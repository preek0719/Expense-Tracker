import {NavLink} from "react-router-dom";
import { JSX, useContext } from "react";
import { LoginContext} from "../../components/LoginManager/LoginContext";
import "./Header.scss"

export function Header(): JSX.Element {

     const {isLoggedIn, logOut} = useContext(LoginContext);

     if (isLoggedIn === true) {
        return (
             <header className="header">  
                <NavLink className="home-link" to="/budget">Budget</NavLink>  
                <NavLink className="graph-link" to="/summary">Summary</NavLink>      
                <NavLink className="Log-Out" to="/" onClick={() => {logOut()}}>Log-Out</NavLink>      
            </header>
        )
         }
     else {
        return (
            <header className="header">           
                <NavLink className="home-link" to="/">Expense Tracker</NavLink>  
                {/* <NavLink className="Log-In" to="/">Log-In</NavLink>     */}
            </header>
         )
    }
}