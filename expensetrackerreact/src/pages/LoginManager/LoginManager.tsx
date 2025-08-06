import { jsxs } from "react/jsx-runtime";
import {LoginContext} from "./LoginContext";
import { JSX, ReactNode, useState } from "react";


interface LoginProviderProps {
    children: React.ReactNode;
}


export function LoginManager(props: LoginProviderProps): JSX.Element {

    const [,setLoggedIn] = useState(false);

    function login() {
        localStorage.setItem("isLoggedIn", "true");
        setLoggedIn(true);
    }

    function logOut() {
        localStorage.setItem("isLoggedIn", "false");
        setLoggedIn(false);
    }

    function generateContext() {
        const loggedInStatus = localStorage.getItem("isLoggedIn");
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