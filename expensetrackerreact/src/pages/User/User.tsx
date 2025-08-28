import { JSX} from "react";
import {Login } from "../../components/AccountManagement/Login";
import {RegisterUser} from "../../components/AccountManagement/RegisterUser"

export function User() : JSX.Element {

       return (
            <>
            <Login />
            <RegisterUser />
            </>           
    );    
}