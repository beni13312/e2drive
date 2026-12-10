import React, {useEffect, useRef, useState} from "react";
import {listFiles, listTrash} from "../api/storage.ts";
import E2ee from "../core/crypto/e2ee.ts";
import FilesTable from "./ui/FilesTable.tsx";
import ContextMenu from "./ContextMenu.tsx";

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


function FilesTrash({encryptionKey, onReady}:Props){

    const [contextMenu, setContextMenu] = useState({
        visible: false,
        x: 0,
        y: 0,
        type: ""
    });
    const [items, setItems] = useState<DecryptedFileItem[]>([]);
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
    },[]);

    const handleCheckedAllItems = (e: React.ChangeEvent<HTMLInputElement>)=>{
        e.target.checked ? setCheckedItems(items.map(item=> item.id)) : setCheckedItems([]);
    };

    const handleCheckItem = (id:string)=>{
        setCheckedItems((prev)=> prev.includes(id) ? prev.filter((item => item !== id)) : [...prev, id]);
    };

    const handleContextMenu = (e:React.MouseEvent, type:string)=>{
        e.preventDefault();
        e.stopPropagation()

        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            type: type,
        });
    };

    const handleContextMenuClose = () =>{
        setContextMenu({
            visible: false,
            x: 0,
            y: 0,
            type: ""
        });
    }




    return (
        <div className="files-trash h-full flex flex-row m-5 border border-app-border rounded-lg bg-app-card">
            {
                contextMenu.visible && <ContextMenu
                    ref={contextMenuRef}
                    eventState={()=> handleContextMenuClose()}
                    posX={contextMenu.x} posY={contextMenu.y} type={contextMenu.type}/>
            }
            {
            (msg.length !== 0) ? (<div className="errorMsg text-2xl ml-5 mt-5 flex-1"
                                       onContextMenu={(e) => handleContextMenu(e, "general")}>{msg}</div>):(
            <div onContextMenu={(e) => handleContextMenu(e, "general")} className="files-table-container flex-1">
            <FilesTable
                items={items}
                checkedItems={checkedItems}
                handleCheckedAllItems={handleCheckedAllItems}
                handleCheckItem={handleCheckItem}
                handleContextMenu={handleContextMenu} />
            </div>
            )
        }
        </div>
    );
}

export default FilesTrash;