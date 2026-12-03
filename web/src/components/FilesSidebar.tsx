import StorageIcon from "../assets/icons/storage.svg?react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import {useState} from "react";

function FilesSidebar(){
    const [placeSelected, setPlaceSelected] = useState("storage");


    return (
        <div className="files-sidebar flex flex-col float-left w-60 p-5 border-r-2 border-app-border gap-2">
            <div className={`files-sidebar-storage hover:bg-app-hover p-2 cursor-pointer rounded-lg flex gap-3 
            ${placeSelected === "storage" && "bg-app-hover"}`}><StorageIcon className="fill-app-text"/> Storage</div>

            <div className={`files-sidebar-trash hover:bg-app-hover p-2 cursor-pointer rounded-lg flex gap-3 
            ${placeSelected === "trash" && "bg-app-hover"}`}><DeleteIcon className="fill-app-text"/> Trash</div>
            <div className="storage-metrics-container p-2 mt-5">
                <h1>Available Storage:</h1>
                <div className="storage-metrics flex flex-col">
                    <div className="storage-metrics-graph"></div>
                    <div className="storage-metrics-stats">n GB/n Gb</div>
                </div>
            </div>
        </div>
    );
}

export default FilesSidebar;