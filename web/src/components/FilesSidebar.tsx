import StorageIcon from "../assets/icons/storage.svg?react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";

function FilesSidebar(){
    const navigate = useNavigate();
    const [placeSelected, setPlaceSelected] = useState("storage");

    useEffect(()=>{
        const getPlace = ()=>{
            if (location.pathname.includes("/storage")){
                setPlaceSelected("storage");
            }else if (location.pathname === "/trash"){
                setPlaceSelected("trash");
            }
        }
        getPlace()
    },[location.pathname])

    const handleOnClick = (place:string)=>{
            navigate('/' + place);
    };


    return (
        <div className="files-sidebar flex flex-col float-left w-60 p-5 gap-2">
            <button onClick={()=> handleOnClick("storage")} className={`files-sidebar-storage hover:bg-app-hover p-2 cursor-pointer rounded-lg flex gap-3 
            ${placeSelected === "storage" && "bg-app-hover"}`}><StorageIcon className="fill-app-text"/> Storage</button>

            <button onClick={()=> handleOnClick("trash")}  className={`files-sidebar-trash hover:bg-app-hover p-2 cursor-pointer rounded-lg flex gap-3 
            ${placeSelected === "trash" && "bg-app-hover"}`}><DeleteIcon className="fill-app-text"/> Trash</button>
            <div className="storage-metrics-container p-2 mt-5">
                <h1>Available Storage:</h1>
                <div className="storage-metrics flex flex-col">
                    <div className="storage-metrics-graph"></div>
                    <div className="storage-metrics-stats">n GB/n GB</div>
                </div>
            </div>
        </div>
    );
}

export default FilesSidebar;