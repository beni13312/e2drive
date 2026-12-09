import {BrowserRouter, Routes, Route, Navigate} from "react-router-dom"
import {useEffect, useState} from "react";
import Login from "./pages/Login.tsx";
import PersonalFiles from "./pages/PersonalFiles.tsx";
import AskMasterPassword from "./pages/AskMasterPassword.tsx";
import {validateSession} from "./api/validate.ts";


function App() {
    // Prevents opening the default context menu across the app
    useEffect(() => {
        const preventDefaultContextMenu = (e: MouseEvent) => {
            e.preventDefault();
        };

        document.addEventListener("contextmenu", preventDefaultContextMenu);

        return () => {
            document.removeEventListener("contextmenu", preventDefaultContextMenu);
        };
    }, []);

    return (
    <div className="app">
        <BrowserRouter>
            <AppRoutes/>
        </BrowserRouter>
    </div>
  )
}

function AppRoutes(){
    const [isCheckingSession, setIsCheckingSession] = useState(true);
    const [isSessionValid, setIsSessionValid] = useState<boolean>(false);

    // Keep encryption key in memory which will be cleared after the site refreshed
    const [encryptionKey, setEncryptionKey] = useState<Uint8Array>(new Uint8Array());
    console.log("E2EE encryption key set: " + (encryptionKey.length > 0))

    useEffect(() => {
        const checkSession = async ()=>{
            setIsSessionValid(await validateSession());
            setIsCheckingSession(false);
        };
        checkSession();

    }, []);

    return (
        <Routes>
            <Route path="/" element={
                isCheckingSession ? (
                        <div></div>
                ) :
                (isSessionValid) ? <Navigate to="/storage" replace /> : <Navigate to="/login" replace />
            } />

            <Route path="/login" element={
                 isCheckingSession ? (
                         <div></div>
                     ) :
                     (isSessionValid) ? <Navigate to="/storage" replace /> : <Login onLogin={() => setIsSessionValid(true)} setEncryptionPassword={setEncryptionKey} />
             }/>
            <Route path="/storage/*" element={
                isCheckingSession ? (
                    <div></div>
                ) :
                (isSessionValid) ?
                    (encryptionKey.length === 0 ? <AskMasterPassword setEncryptionKey={setEncryptionKey} onLogOut={() => setIsSessionValid(false)}/> :
                    <PersonalFiles onLogOut={() => setIsSessionValid(false)} encryptionKey={encryptionKey}/>) : <Navigate to="/" />
            } />
            <Route path="/trash" element={
             isCheckingSession ? (
                     <div></div>
                 ) :
                 (isSessionValid) ?
                     (encryptionKey.length === 0 ? <AskMasterPassword setEncryptionKey={setEncryptionKey} onLogOut={() => setIsSessionValid(false)}/> :
                         <PersonalFiles onLogOut={() => setIsSessionValid(false)} encryptionKey={encryptionKey}/>) : <Navigate to="/" />
            }/>
        </Routes>
    );
}

export default App
