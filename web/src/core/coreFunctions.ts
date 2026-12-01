import {logout} from "../api/auth.ts";
import type {NavigateFunction} from "react-router-dom";

export async function handleLogOut(onLogOut:()=>void, navigate:NavigateFunction){
    await logout();
    onLogOut();
    navigate("/", {replace: true});

};