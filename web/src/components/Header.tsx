import {getProfileName} from "../api/profile.ts";
import Logo from "../assets/logo/logo.svg?react";
import SettingsIcon from "../assets/icons/settings.svg?react";
import InformationIcon from "../assets/icons/info.svg?react"
import LogOutIcon from "../assets/icons/logout.svg?react";
import SearchIcon from "../assets/icons/search.svg?react";
import {handleLogOut} from "../core/coreFunctions.ts";
import React, {useEffect, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";

interface Props{
    onLogOut: () => void
}

function Header({onLogOut}:Props){
    const navigate = useNavigate();
    const [profileName, setProfileName] = useState("");
    const [isProfileDropDown, setProfileDropDown] = useState(false);
    const profileDropDownRef = useRef<HTMLLIElement>(null);

    const handleProfileName = async ()=>{
        const result = await getProfileName();
        if (result.name){
            setProfileName(result.name);
        }
    }
    useEffect(() => {
        const profile = async ()=>{
            await handleProfileName();
        }
        profile();
    }, []);

    const handleProfileDropDown = (e:React.MouseEvent) => {
        e.stopPropagation();
        !isProfileDropDown ? setProfileDropDown(true) : setProfileDropDown(false);
    };
    // Make dropdown close when interaction happening outside
    useEffect(() => {
        const outOfProfileDropDown = (e:MouseEvent)=> {
            if(profileDropDownRef.current && !profileDropDownRef.current.contains(e.target as Node)){
                setProfileDropDown(false);
            }
        }
        document.addEventListener("mousedown", outOfProfileDropDown);
        return () => {
            document.removeEventListener("mousedown", outOfProfileDropDown);
        }
    }, []);




    return (
        <header className="header shrink-0 shadow-[0_4px_8px_rgba(0,0,0,0.15)]" >
            <ul className="list-none ml-5 mr-5 flex">
                <li className="logo flex w-15">
                    <Logo className="size-15"/>
                </li>
                <li className="searchbar flex ml-auto items-center">
                    <div className="gap-2 flex flex-row border-2 items-center rounded-lg border-app-border focus-within:border-app-border-focus w-90 h-10">
                        <SearchIcon className="fill-app-text size-7 ml-2"/>
                        <input className="h-full w-full flex focus:outline-none" placeholder="Search"/>
                    </div>
                </li>
                <li ref={profileDropDownRef} className="profile flex ml-auto items-center relative">
                    <div onClick={(e)=> handleProfileDropDown(e)} className="profile-name hover:bg-app-hover rounded-lg p-2 cursor-pointer">
                        {profileName}
                    </div>
                    {
                        isProfileDropDown && (
                            <div className="profile-drop-down w-50 z-1 rounded-lg top-16 right-0 absolute bg-app-bg shadow-[4px_4px_8px_rgba(0,0,0,0.15)]">
                                <ul>
                                    <li className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><SettingsIcon className="fill-app-text"/> Settings</li>
                                    <li className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><InformationIcon className="fill-app-text"/> Information</li>
                                    <li onClick={() => handleLogOut(onLogOut, navigate)} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><LogOutIcon className="fill-app-text"/> Log out</li>
                                </ul>
                            </div>
                        )
                    }
                </li>
            </ul>
        </header>
    );
}

export default Header;