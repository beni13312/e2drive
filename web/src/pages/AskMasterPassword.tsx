import React, {useState} from "react";
import {checkEncryptionPassword, getEmail} from "../api/storage.ts";
import generateKeys from "../core/crypto/generateKeys.ts";
import LogOutIcon from "../assets/icons/logout.svg?react";
import {handleLogOut} from "../core/coreFunctions.ts";
import {useNavigate} from "react-router-dom";

interface Props {
    setEncryptionKey: (encryptionKey:Uint8Array) => void,
    onLogOut: ()=>void
}

function AskMasterPassword({setEncryptionKey, onLogOut}:Props){
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = async (e:React.SubmitEvent<HTMLFormElement>)=>{
        e.preventDefault();

        const emailResult = await getEmail();
        const encoder = new TextEncoder();
        const salt = encoder.encode(emailResult.email);

        const keys = await generateKeys.generate(password, salt);
        const authKeyBase64 = btoa(String.fromCharCode(...keys.authKey));
        const authKeyCheckResult = await checkEncryptionPassword(authKeyBase64);

        if(authKeyCheckResult.encryptionPassword){
            setEncryptionKey(keys.fileKey);
        } else if (authKeyCheckResult.error){
            setErrorMsg(authKeyCheckResult.error);
        }
    }
    return (
        <div className="password min-h-screen flex items-center justify-center">
            <div className="password-container max-w-sm w-full">
                <button onClick={() => handleLogOut(onLogOut, navigate)} className="log-out mb-5 flex gap-3 cursor-pointer hover:bg-app-hover rounded-lg p-2"><LogOutIcon className="fill-app-text"/> Log out</button>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-2 border border-app-border rounded-lg p-5 bg-app-card">
                        <h1 className="password-title flex content-center font-bold text-2xl">Enter password</h1>
                        <input autoFocus onChange={(e)=> setPassword(e.target.value)} className="encryption-password flex border-2 border-app-border px-4 focus:outline-none focus:border-app-border-focus rounded-lg h-12 w-full" type="password"/>
                        <div className={`error-box w-full h-9 flex items-center ${errorMsg ? "visible" : "invisible"}`}>
                            <div className="error-message text-red-400 font-bold">{errorMsg}</div>
                        </div>
                        <button className="password-enter flex cursor-pointer hover:bg-accent-hover bg-accent items-center justify-center outline-none text-on-accent text-lg font-bold rounded-lg h-10 w-full" type="submit">Unlock</button>
                    </div>
                </form>
        </div>
        </div>
    );
}

export default AskMasterPassword;