import Checkbox from "./ui/Checkbox.tsx";
import React, {type ChangeEvent} from "react";
import FileIcon from "../assets/icons/draft.svg?react";
import FolderIcon from "../assets/icons/folder.svg?react";
import type {ContextMenuType} from "./ContextMenu.tsx";
import SelectedItemsMenu from "./SelectedItemsMenu.tsx";

interface DecryptedFileItem{
    id: string;
    type: string;
    name: string;
    size: string;
    modDate: string;
}

interface Props{
    items:DecryptedFileItem[];
    checkedItems:string[];
    handleCheckedAllItems: (e: ChangeEvent<HTMLInputElement>)=> void;
    handleCheckItem: (id:string)=>void;
    handleContextMenu: (e:React.MouseEvent, type:ContextMenuType, id:string)=> void;
    type: "general" | "trash";
    handleItemClick?: (e:React.MouseEvent, id:string, type:string)=> void;
}

function FilesTable({items, checkedItems, handleCheckedAllItems, handleCheckItem, handleContextMenu, type, handleItemClick}:Props){
    return (
        <>
            <div className="files-table-selection h-10">
                {checkedItems.length !== 0 && <SelectedItemsMenu type={type} checkedItems={checkedItems}/>}
            </div>
            <table className="files-table table-auto border-collapse border-spacing-x-8">
                <colgroup>
                    <col className="w-auto"/>
                    <col className="w-auto"/>
                    <col className="w-full"/>
                    <col className="w-auto"/>
                    <col className="w-auto"/>
                </colgroup>
                <thead>
                <tr>
                    <th className="text-left sticky top-20 shadow-[inset_0_-1px_0_0_var(--color-app-border)] bg-app-card py-4 px-4">
                        <Checkbox checked={items.length === checkedItems.length} onChange={(e)=> handleCheckedAllItems(e)}/>
                    </th>
                    <th className="text-left sticky top-20 shadow-[inset_0_-1px_0_0_var(--color-app-border)] bg-app-card py-4"></th>
                    <th className="text-left sticky top-20 shadow-[inset_0_-1px_0_0_var(--color-app-border)] bg-app-card py-4">
                        <div className="hover:bg-app-hover rounded-lg cursor-pointer py-1 px-4">Name</div>
                    </th>
                    <th className="text-left sticky top-20 shadow-[inset_0_-1px_0_0_var(--color-app-border)] bg-app-card py-4">
                        <div className="hover:bg-app-hover rounded-lg cursor-pointer py-1 px-4">Size</div>
                    </th>
                    <th className="text-left sticky top-20 shadow-[inset_0_-1px_0_0_var(--color-app-border)] bg-app-card py-4">
                        <div className="hover:bg-app-hover rounded-lg cursor-pointer py-1 px-4">Date</div>
                    </th>
                </tr>
                </thead>
                <tbody>
                {
                    items.map((item) => (
                        <tr onContextMenu={(e)=> handleContextMenu(e, type === "general" ? (item.type === "file" ? "file" : "folder") : "trashOnItem", item.id)}
                            onClick={(e) => handleItemClick && handleItemClick(e, item.id, item.type)} key={`${item.type}-${item.id}`} id={item.id} className="hover:bg-app-hover cursor-pointer">
                            <td className="py-1 border-b border-app-border px-4">
                                <Checkbox checked={checkedItems.includes(item.id)} onChange={() => handleCheckItem(item.id)}/>
                            </td>
                            <td className="py-4 border-b border-app-border pl-4">
                                {
                                    item.type === "file" ? <FileIcon className="w-7 h-7 fill-file-icon"/> : <FolderIcon className="w-7 h-7 fill-folder-icon"/>
                                }
                            </td>
                            <td className="py-1 border-b border-app-border px-4">{item.name}</td>
                            <td className="py-1 border-b border-app-border px-4 whitespace-nowrap">{item.size} B</td>
                            <td className="py-1 border-b border-app-border px-4">{String(item.modDate).slice(0, 10).replaceAll('-', '.')}</td>
                        </tr>
                    ))
                }


                </tbody>
            </table>
        </>
    );
}

export default FilesTable;