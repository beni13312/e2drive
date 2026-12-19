import type {ReactNode} from "react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import DownloadIcon from "../assets/icons/download.svg?react";
import RestoreIcon from "../assets/icons/restore_from_trash.svg?react";
import MoveCopyIcon from "../assets/icons/move_copy.svg?react";

interface Props{
    type: "general" | "trash"
    checkedItems: string[]
}
function SelectedItemsMenu({type, checkedItems}:Props){

    let Content: ReactNode = null;

    if(type === "general"){
        Content = (
            <div className="flex gap-2">
                <div className="p-2">{checkedItems.length} selected</div>
                <button className="p-2 bg-app-bg rounded-lg cursor-pointer hover:bg-app-hover flex gap-2"><MoveCopyIcon className="fill-app-text"/> Move or copy</button>
                <button className="p-2 bg-app-bg rounded-lg cursor-pointer hover:bg-app-hover flex gap-2"><DownloadIcon className="fill-app-text" /> Download</button>
                <button className="p-2 bg-app-bg rounded-lg cursor-pointer hover:bg-app-hover flex gap-2"><DeleteIcon className="fill-app-text"/> Move to trash</button>
            </div>
        );
    } else if (type === "trash"){
        Content = (
            <div className="flex gap-2">
                <div className="p-2">{checkedItems.length} selected</div>
                <button className="p-2 bg-app-bg rounded-lg cursor-pointer hover:bg-app-hover flex gap-2"><RestoreIcon className="fill-app-text"/> Restore</button>
                <button className="p-2 bg-app-bg rounded-lg cursor-pointer hover:bg-app-hover flex gap-2"><DeleteIcon className="fill-red-400" /> Delete</button>
            </div>
        );
    }
    return (
        <div className="selected-items-menu flex flex-row">
            {Content}
        </div>
    );
}

export default SelectedItemsMenu;