import React, {useEffect, useRef, useState} from "react";
import {listTrash, delete_item, restoreFromTrash} from "../api/storage.ts";
import E2ee from "../core/crypto/e2ee.ts";
import FilesTable from "./FilesTable.tsx";
import {ContextMenu, type ContextMenuType} from "./ContextMenu.tsx";

interface Props{
    encryptionKey:Uint8Array;
    onReady: ()=>void;
}

interface FileItem{
    id: string;
    type: string;
    encryptedName: string;
    size: string;
    modDate: string;
}

interface DecryptedFileItem extends Omit<FileItem, "encryptedName">{
    name: string,
}

interface ContextMenu {
    visible: boolean,
    x: number,
    y: number,
    type: ContextMenuType,
    id?: string,
}


function FilesTrash({encryptionKey, onReady}:Props){

    const [contextMenu, setContextMenu] = useState<ContextMenu>({
        visible: false,
        x: 0,
        y: 0,
        type: "trashGeneral"
    });
    const [items, setItems] = useState<DecryptedFileItem[]>([]);
    const [refreshTrigger, setRefreshTrigger] = useState(false);
    const [msg, setMsg] = useState<string>("");
    const [checkedItems, setCheckedItems] = useState<string[]>([]);

    const contextMenuRef = useRef<HTMLDivElement>(null);

    useEffect(()=>{

        setMsg("");
        const getFilesList = async ()=>{

            const result:{items: FileItem[], info?:string, error?:string} = await listTrash();
            if (result.items){
                let items:DecryptedFileItem[] = [];

                const e2ee = await E2ee.new(encryptionKey);
                const decoder = new TextDecoder("utf-8");

                for (const i of result.items){
                    const decryptedData = await e2ee.decrypt(Uint8Array.from(atob(i.encryptedName), c => c.charCodeAt(0)));
                    items.push(
                        {
                            id: i.id,
                            type: i.type,
                            name: decoder.decode(decryptedData),
                            size: i.size,
                            modDate: i.modDate

                        }
                    );
                }

                if(result.info){
                    setMsg(result.info);
                }else{
                    setItems(items);
                }

            }else if(result.error){
                setMsg(result.error);
            }

            console.log("Items: ");
            console.log(result.items);
        }

        getFilesList();


        if (onReady) onReady();
    },[refreshTrigger]);

    const handleCheckedAllItems = (e: React.ChangeEvent<HTMLInputElement>)=>{
        e.target.checked ? setCheckedItems(items.map(item=> item.id)) : setCheckedItems([]);
    };

    const handleCheckItem = (id:string)=>{
        setCheckedItems((prev)=> prev.includes(id) ? prev.filter((item => item !== id)) : [...prev, id]);
    };

    const handleContextMenu = (e:React.MouseEvent, type:ContextMenuType, id?:string)=>{
        e.preventDefault();
        e.stopPropagation()

        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            type: type,
            id: id
        });
    };

    const handleContextMenuClose = () =>{
        setContextMenu({
            visible: false,
            x: 0,
            y: 0,
            type: "trashGeneral"
        });
    }

    // Make context menu close when interaction happening outside
    useEffect(() => {
        const outOfContextMenu = (e:MouseEvent)=> {
            const target = e.target as HTMLButtonElement;
            if(!target.closest(".new-button") &&  contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)){
                handleContextMenuClose();
            }
        }
        document.addEventListener("mousedown", outOfContextMenu);
        return () => {
            document.removeEventListener("mousedown", outOfContextMenu);
        }
    }, []);


    const handleRestoreFromTrash = async (id:string | undefined)=>{
        if(!id) return;
        const result = await restoreFromTrash(id);
        if(result.restoreFromTrash){
            console.log("Item restored from trash");
        }
        setRefreshTrigger(!refreshTrigger);
    }


    const handleDelete = async (id:string | undefined)=>{
        if(!id) return;
        const result = await delete_item(id);
        if(result.delete){
            console.log("Deleted item");
        }
        setRefreshTrigger(!refreshTrigger);
    }




    return (
        <div className="files-trash h-full flex flex-row m-5 border border-app-border rounded-lg bg-app-card">
            <div className="w-full flex-1 min-h-0 pr-5 pl-5 pb-5 flex flex-col overflow-auto">
            {
                contextMenu.visible && <ContextMenu
                    ref={contextMenuRef}
                    onEvent={()=> handleContextMenuClose()}
                    posX={contextMenu.x} posY={contextMenu.y}
                    type={contextMenu.type}
                    handleRestoreFromTrash={()=> handleRestoreFromTrash(contextMenu.id)}
                    handleDelete={()=> handleDelete(contextMenu.id)}
                />
            }
                <div className="storage-path-container flex w-full sticky top-0 h-20 shrink-0 bg-app-card items-center">
                    <div className="storage-path flex text-2xl text-app-text items-center">
                        <h1>Trash</h1>
                    </div>
                </div>
            {
                (msg.length !== 0) ? (<div className="msg text-2xl ml-5 mt-5 flex flex-1 items-center justify-center"
                                           onContextMenu={(e) => handleContextMenu(e, "general")}>
                    <h1>{msg}</h1>
                </div>):(
            <div onContextMenu={(e) => handleContextMenu(e, "trashGeneral")} className="files-table-container flex-1">
            <FilesTable
                items={items}
                checkedItems={checkedItems}
                handleCheckedAllItems={handleCheckedAllItems}
                handleCheckItem={handleCheckItem}
                type={"trash"}
                handleContextMenu={handleContextMenu} />
            </div>
            )
        }
            </div>
        </div>
    );
}

export default FilesTrash;