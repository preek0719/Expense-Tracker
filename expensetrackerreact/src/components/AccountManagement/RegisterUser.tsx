import { JSX, useContext, useState } from "react";
import {useForm} from "react-hook-form";
import {createUser, logIn} from "../../api/ApiClient"
import { LoginContext} from "../../components/LoginManager/LoginContext";
import { useNavigate } from "react-router-dom";
import "./RegisterUser.scss"

export function RegisterUser() : JSX.Element {

    const loginContext = useContext(LoginContext);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const {register, handleSubmit, formState: {errors}} = useForm({
        defaultValues : {
            email: "",
            password: "",
            userName: "",
        },
    });
        
        const submit = async (data: {userName: string, email: string, password: string}) => {
            try {
            await createUser(data);
            loginContext.login();
            await logIn(data.email, data.password);
            navigate("/budget");            
            setError("");
            }
            catch (e: any) {
                setError(e.message);
            }      
        
        }

    return (
        <div className="register-form-container">            
            <form id="register-form" onSubmit={handleSubmit(submit)}>
            <h2>Sign-Up</h2>
            <label>Username</label>
            <input {...register("userName", {required: "Username is required",
                pattern: { value: /^[a-zA-Z0-9_]{4,16}$/,
                           message: "Username must be 4-16 characters and contain only letters, numbers, or underscores"}
            })} type="text"></input>
            {errors.userName && (<span className="error-register">{errors.userName.message}</span> )}
            <label>Email</label>
            <input {...register("email", {required: "Email is required"})} type="email"></input>
            {errors.email && (<span className="error-register">{errors.email.message}</span> )}
            <label>Password</label>
            <input {...register("password", {required: "Password is required",
                pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{6,}$/,
                           message: "Password should be mininium 6 characters and should include 1 uppercase, 1 lowercase, 1 non-alphanumeric and 1 number"}
                })} type="password"></input>
            {errors.password && (<span className="error-register">{errors.password.message}</span>)}
             {error && (<span className="error-register">{error}</span>)}
            <button className="submit" type="submit">Submit</button>
            </form>           
        </div>
    );

    
}