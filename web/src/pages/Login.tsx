import {login} from "../api/auth.ts";
import React, {useState, type Dispatch, type SetStateAction} from "react";
import {useNavigate} from "react-router-dom";
import Logo from "../assets/logo/logo.svg?react";
import generateKeys from "../core/crypto/generateKeys.ts";

interface Props{
    onLogin: () => void,
    setEncryptionPassword: Dispatch<SetStateAction<Uint8Array>>
}

function Login({onLogin, setEncryptionPassword}:Props){
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        const encoder = new TextEncoder();
        const salt = encoder.encode(email);
        
        // Set E2EE encryption key
        const keys = await generateKeys.generate(password, salt);
        setEncryptionPassword(keys.fileKey);

        const authKeyBase64 = btoa(String.fromCharCode(...keys.authKey));
        try {
            const result = await login(email, authKeyBase64);
            if (result.login){
                onLogin();
                navigate("/storage");
            }else if (result.error){
                setErrorMsg(result.error);
            }
        }catch (error){
            setErrorMsg("Something went wrong, pleas try again later");
        }
    }

    return (
        <div className="login min-h-screen flex justify-center">
            <div className="login-container max-w-sm">
                <div className="rounded-lg bg-app-card m-5 p-5 w-full border border-app-border">
                    <div className="logo flex flex-col w-full pb-10 top-1">
                        <Logo className="flex ml-auto mr-auto size-40 translate-y-2"/>
                        <div className="flex justify-center text-6xl text-logo-text"><strong>E2</strong>Drive</div>
                    </div>
                    <h1 className="mb-1 text-app-text font-bold text-lg">Log in to E2Drive</h1>
                    <form onSubmit={(e) => handleSubmit(e)}>
                        <div className="space-y-2">
                                <input className="login-email border-2 border-app-border px-4 focus:outline-none focus:border-app-border-focus rounded-lg h-12 w-full"
                                       value={email} onChange={(e)=>
                                setEmail(e.target.value.toLowerCase())} type="email" placeholder="E-mail"/>
                                <input className="login-password border-2 border-app-border px-4 focus:outline-none focus:border-app-border-focus rounded-lg h-12 w-full"
                                       value={password} onChange={(e)=>
                                setPassword(e.target.value)} type="password" placeholder="Password"/>
                            <div className={`error-box w-full h-9 flex items-center ${errorMsg ? "visible" : "invisible"}`}>
                                <div className="error-message text-red-400 font-bold">{errorMsg}</div>
                            </div>
                                <button className="login-submit cursor-pointer hover:bg-accent-hover bg-accent outline-none text-on-accent text-lg font-bold rounded-lg h-10 w-full"
                                       type="submit">Log in</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}
export default Login;