import React, {createContext, useContext} from 'react';

export interface LoginContextType  {
    isLoggedIn: boolean;
    login: () => void ;
    logOut: () => void
}

export const LoginContext = createContext<LoginContextType>({
     isLoggedIn: false,
     login: () => {},
     logOut: () => {}
})