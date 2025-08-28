import {NavLink} from "react-router-dom";
import { JSX, useContext } from "react";
import { LoginContext} from "../../components/LoginManager/LoginContext";
import "./Header.scss"

export function Header(): JSX.Element {

     const {isLoggedIn, logOut} = useContext(LoginContext);

     if (isLoggedIn === true) {
        return (
             <header className="header">  
                <NavLink className="home-link" to="/summary">Home</NavLink>  
                <NavLink className="graph-link" to="/graph">Graph</NavLink>      
                <NavLink className="Log-Out" to="/" onClick={() => {logOut()}}>Log-Out</NavLink>      
            </header>
        )
         }
     else {
        return (
            <header className="header">           
                <NavLink className="home-link" to="/">Home</NavLink>  
                {/* <NavLink className="Log-In" to="/">Log-In</NavLink>     */}
            </header>
         )
    }
}