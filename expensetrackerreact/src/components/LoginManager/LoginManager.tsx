import {LoginContext} from "../../components/LoginManager/LoginContext";
import { JSX, useState } from "react";


interface LoginProviderProps {
    children: React.ReactNode;
}


export function LoginManager(props: LoginProviderProps): JSX.Element {

    const [,setLoggedIn] = useState(false);
   
    function login() {
        sessionStorage.setItem("isLoggedIn", "true");
        setLoggedIn(true);
       
    }

    function logOut() {
        sessionStorage.setItem("isLoggedIn", "false");
        setLoggedIn(false);       
        sessionStorage.clear();
    }

    function generateContext() {
        const loggedInStatus = sessionStorage.getItem("isLoggedIn");
        return {
            isLoggedIn: loggedInStatus ? JSON.parse(loggedInStatus!) : false,
            login: login,
            logOut: logOut
        };
       
    }

    return (
        <LoginContext.Provider value={generateContext()}>
            {props.children}
        </LoginContext.Provider>
    );
    


}