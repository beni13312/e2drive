import {logout} from "../api/auth.ts";
import type {NavigateFunction} from "react-router-dom";
import {getProfile} from "../api/profile.ts";

export async function handleLogOut(onLogOut:()=>void, navigate:NavigateFunction){
    await logout();
    onLogOut();
    navigate("/", {replace: true});

}

export interface ProfileData{
    name: string;
    quota: number;
    isAdmin: boolean;
    error?: string;
}

export async function getProfileData(): Promise<ProfileData>{
    const result = await getProfile();
    return result.profile;
}