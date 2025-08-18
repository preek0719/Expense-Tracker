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
            password: ""
        },
    });

    const submit = async (data: {email: string, password: string}) => {
        try {
        const result = await logIn(data.email, data.password);
        loginContext.login();
        navigate("/summary");
        }
        catch (e: any) {
            setError(e.message);
        }
        setError("");
      
    }

    return (
        <div>
            
            <form id="login-form" onSubmit={handleSubmit(submit)}>
            <h2>Log-In</h2>
            <input {...register("email", {required: "Email is required"})} type="email"></input>
            {errors.email && (<span className="error">{errors.email.message}</span> )}
            <input {...register("password", {required: "Password is required"})} type="password"></input>
            {errors.password && (<span className="error">{errors.password.message}</span>)}
            <button className="submit" type="submit">Submit</button>
            </form>
            {error && (<span className="error">{error}</span>)}
        </div>
    );

    
}