import { JSX, useContext, useState } from "react";
import {useForm} from "react-hook-form";
import {logIn} from "../../api/ApiClient"
import { LoginContext} from "../../components/LoginManager/LoginContext";
import { useNavigate } from "react-router-dom";
import "./Login.scss"

export function Login() : JSX.Element {

    const loginContext = useContext(LoginContext);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const {register, handleSubmit, formState: {errors}} = useForm({
        defaultValues : {
            email: "",
            password: "",
        },
    });

    const submit = async (data: {email: string, password: string}) => {
        try {
        await logIn(data.email, data.password);
        loginContext.login();
        navigate("/budget");
        setError("");
        }
        catch (e: any) {
            setError(e.message);
        }      
      
    }

    return (
        <div className="login-form-container">            
            <form id="login-form" onSubmit={handleSubmit(submit)}>
            <h2>Sign-In</h2>
            <label>Email</label>
            <input {...register("email", {required: "Email is required"})} type="email"></input>            
            {errors.email && (<span className="error-login">{errors.email.message}</span> )}
            <label>Password</label>
            <input {...register("password", {required: "Password is required"})} type="password"></input>
            {errors.password && (<span className="error-login">{errors.password.message}</span>)}
            {error && (<span className="error-login">{error}</span>)}
            <button className="submit" type="submit">Submit</button>
            </form>
            
        </div>
    );

    
}