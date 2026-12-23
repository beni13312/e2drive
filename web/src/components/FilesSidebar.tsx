import StorageIcon from "../assets/icons/storage.svg?react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import {useLocation, useNavigate} from "react-router-dom";

interface Props{
    storageQuota: number
}


function FilesSidebar({storageQuota}:Props){
    const navigate = useNavigate();
    const location = useLocation();

    const isStoragePlace = location.pathname.startsWith("/storage");
    const isTrashPlace = location.pathname.startsWith("/trash");


    const handleOnClick = (place:string)=>{
            navigate('/' + place);
    };


    return (
        <div className="files-sidebar flex flex-col float-left w-60 p-5 gap-2">
            <button onClick={()=> handleOnClick("storage")} className={`files-sidebar-storage hover:bg-app-hover p-2 outline-none cursor-pointer rounded-lg flex gap-3 
            ${isStoragePlace && "bg-app-hover"}`}><StorageIcon className={`${isStoragePlace ? "fill-accent" : "fill-app-text"}`}/> Storage</button>

            <button onClick={()=> handleOnClick("trash")}  className={`files-sidebar-trash hover:bg-app-hover p-2 outline-none cursor-pointer rounded-lg flex gap-3 
            ${isTrashPlace && "bg-app-hover"}`}><DeleteIcon className={`${isTrashPlace ? "fill-accent" : "fill-app-text"}`}/> Trash</button>
            <div className="storage-metrics-container p-2 mt-5">
                <div className="storage-metrics flex flex-col gap-2">
                    <div className="storage-metrics-graph w-full h-2 bg-app-card rounded-lg overflow-hidden">
                        <div className="h-full bg-accent rounded-lg" style={{width:"10%"}}></div>
                    </div>
                    <div className="storage-metrics-stats">n GB/{storageQuota} GB used</div>
                </div>
            </div>
        </div>
    );
}

export default FilesSidebar;