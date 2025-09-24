import {LoginContext} from "../../components/LoginManager/LoginContext";
import { JSX, useState } from "react";


interface LoginProviderProps {
    children: React.ReactNode;
}


export function LoginManager(props: LoginProviderProps): JSX.Element {

    // const [,setLoggedIn] = useState(false);

    
const [isLoggedIn, setLoggedIn] = useState(() => {
  const stored = localStorage.getItem("isLoggedIn");
  return stored ? JSON.parse(stored) : false;
});

   
    function login() {
        localStorage.setItem("isLoggedIn", "true");
        setLoggedIn(true);
       
    }

    function logOut() {
        localStorage.setItem("isLoggedIn", "false");
        setLoggedIn(false);       
        localStorage.removeItem("isLoggedIn");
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