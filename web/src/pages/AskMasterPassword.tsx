import React, {useState} from "react";
import {checkEncryptionPassword, getEmail} from "../api/storage.ts";
import generateKeys from "../core/crypto/generateKeys.ts";

interface Props {
    setEncryptionKey: (encryptionKey:Uint8Array) => void
}

function AskMasterPassword({setEncryptionKey}:Props){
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
                <form onSubmit={handleSubmit}>
                    <div className="space-y-2">
                        <div className="password-title flex content-center font-bold text-2xl">Enter Password:</div>
                        <input autoFocus onChange={(e)=> setPassword(e.target.value)} className="encryption-password flex border-2 border-app-border px-4 focus:outline-none focus:border-app-border-focus rounded-lg h-12 w-full" type="password"/>
                        <input className="password-enter flex cursor-pointer hover:bg-accent-hover bg-accent text-white text-lg font-bold rounded-lg h-10 w-full" type="submit" title="Enter"/>
                        <div className={`error-box bg-red-400 w-full h-20 p-4 rounded-lg flex items-center ${errorMsg ? "visible" : "invisible"}`}>
                            <div className="error-message text-white font-bold">{errorMsg}</div>
                        </div>
                    </div>
                </form>
        </div>
        </div>
    );
}

export default AskMasterPassword;