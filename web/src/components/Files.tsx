import React, {useEffect, useRef, useState} from "react";
import {useNavigate, useLocation} from "react-router-dom";
import {downloadFiles, listFiles, moveToTrash} from "../api/storage.ts";
import AddIcon from "../assets/icons/add.svg?react";
import {ContextMenu, type ContextMenuType} from "./ContextMenu.tsx";
import CreateFolder from "./CreateFolder.tsx";
import E2ee from "../core/crypto/e2ee.ts";
import FilesTable from "./FilesTable.tsx";
import {uploadMetaData, uploadChunk, createFolder} from "../api/storage.ts";

interface Props {
    encryptionKey:Uint8Array;
    onReady: () => void;
}

interface FilePath{
    id: string;
    encryptedName:string;
}

interface FileItem{
    id: string;
    type: string;
    encryptedName: string;
    size: string;
    modDate: string;
}

interface DecryptedFilePath extends Omit<FilePath, "encryptedName">{
    name:string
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

function Files({encryptionKey, onReady}:Props) {
    const location = useLocation();
    const navigate = useNavigate();

    const [contextMenu, setContextMenu] = useState<ContextMenu>({
        visible: false,
        x: 0,
        y: 0,
        type: "general"
    });
    const [path, setPath] = useState<DecryptedFilePath[]>([
        {id:"storage-root", name: "Storage"} // the root placeholder
    ]);
    const [items, setItems] = useState<DecryptedFileItem[]>([]);
    const [refreshTrigger, setRefreshTrigger] = useState(false);
    const [msg, setMsg] = useState<string>("");
    const [isNewFolder, setIsNewFolder] = useState(false);
    const [checkedItems, setCheckedItems] = useState<string[]>([]);

    const contextMenuRef = useRef<HTMLDivElement>(null);

    // Get file and folder metadata
    useEffect(()  => {
        // Reset the msg useState
        setMsg("");
        const getFilesList = async ()=>{
            const urlPath = location.pathname.replace("/storage", "");
            console.log("Pathname: " + urlPath);

            const result:{path: FilePath[], items: FileItem[], info?:string, error?:string} = await listFiles(urlPath);
            if (result.path && result.items){
                let path: DecryptedFilePath[] = [];
                let items:DecryptedFileItem[] = [];

                const e2ee = await E2ee.new(encryptionKey);
                const decoder = new TextDecoder("utf-8");

                for (const i of result.path){
                    const decryptedData = await e2ee.decrypt(Uint8Array.from(atob(i.encryptedName), c => c.charCodeAt(0)));
                    path.push({id: i.id, name: decoder.decode(decryptedData)});
                }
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

                setPath([
                    {id:"storage-root", name: "Storage"},
                    ...path
                ]);
                if(result.info){
                    setMsg(result.info);
                }else{
                    setItems(items);
                }

            }else if(result.error){
                setMsg(result.error);
            }
            console.log("Path: ");
            console.log(result.path);
            console.log("Items: ");
            console.log(result.items);
        }

        getFilesList();
        
         if (onReady) onReady();
    }, [location.pathname, refreshTrigger]);


    // update page title
    useEffect(()=>{
        const currentPath = path[path.length -1];

        document.title = currentPath ? `E2Drive - ${currentPath.name}` : "E2Drive - Storage"
    }, [path]);


    const handlePathClick = (_e: React.MouseEvent, id:string) =>{
        console.log("clicked path: " + id);

        if (id === "storage-root"){
            navigate("/storage");
        }else{
            console.log("ID: " + id);
            navigate(`/storage/${id}`);
        }
    };

    const handleItemClick = (_e:React.MouseEvent, id:string, type:string)=> {
      console.log("clicked: " + id + ' ' + type);

      if (type === "folder"){
          // Navigate only if the pathname does not include the path already
          setCheckedItems([]);
          if (location.pathname != location.pathname + id){
              console.log("ID: " + id);
              navigate(`/storage/${id}`);
          }
      }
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
        console.log("ContextMenu, clicked id: " + id);
    };

    const handleContextMenuClose = () =>{
        setContextMenu({
            visible: false,
            x: 0,
            y: 0,
            type: "general"
        });
    }


    const handleNewClick = (e:React.MouseEvent)=>{
        e.stopPropagation();

        const rect = e.currentTarget.getBoundingClientRect();
        !contextMenu.visible ?
            setContextMenu({
            visible: true,
            x: rect.left,
            y: rect.bottom + 8,
            type: "general"
        }):
        handleContextMenuClose()

    };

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


    const handleCheckedAllItems = (e: React.ChangeEvent<HTMLInputElement>)=>{
        e.target.checked ? setCheckedItems(items.map(item=> item.id)) : setCheckedItems([]);
    };

    const handleCheckItem = (id:string)=>{
        setCheckedItems((prev)=> prev.includes(id) ? prev.filter((item => item !== id)) : [...prev, id]);
    };


    const handleUpload = async (upload: FileList | null)=>{
        if (!upload) return;

        const e2ee = await E2ee.new(encryptionKey);
        if (upload?.[0].webkitRelativePath){
            console.log("folder");
        }

        const urlPathId = location.pathname.replace("/storage", "").replace("/", "");
        for (let f of upload){
            console.log("Upload: " + f.name + "file size: " + Math.floor(f.size / 1024) + "KB");

            const encoder = new TextEncoder();

            // Handle folder upload
            if (f.webkitRelativePath !== ""){
                const folderStructure:string[] = f.webkitRelativePath.split('/').slice(0, -1);
                let encryptedFolderStructure:string[] = [];

                for (const f of folderStructure){
                    const encryptedFolderName = await e2ee.encrypt(encoder.encode(f));
                    encryptedFolderStructure.push(btoa(String.fromCodePoint(...encryptedFolderName)));
                }
                const folderResult = await createFolder(urlPathId, undefined, encryptedFolderStructure);

            }

            const encryptedFileName = await e2ee.encrypt(encoder.encode(f.name));
            const encryptedFileNameBase64 = btoa(String.fromCodePoint(...encryptedFileName));
            console.log("Base64FileName: " + encryptedFileNameBase64);

            const uploadFileInfo = await uploadMetaData(String(urlPathId), encryptedFileNameBase64, f.size, String(f.lastModified));
            const fileId = uploadFileInfo.id;
            if (fileId){
                console.log("file ID in database: " + uploadFileInfo.id);
            }else{
                console.error("Error while uploading file metadata");
                return;
            }

            const bufferSize = 64 * 1024 // 64KB
            let size = f.size;
            let offset = 0;

            // making stream from chunks
            const dataStream = new ReadableStream<Uint8Array>({
                async start(controller){
                    try{
                        while (size > 0){
                            const encryptedBuffer = await e2ee.encrypt(new Uint8Array(await f.slice(offset, offset + bufferSize).arrayBuffer()));

                            console.log(`Uploading: ${encryptedBuffer.length} B`);
                            controller.enqueue(encryptedBuffer);

                            offset += bufferSize;
                            size -= bufferSize;
                        }
                        controller.close();
                    }catch (error){
                        controller.error(error);
                    }
                }
            });

            const uploadResult = await uploadChunk(dataStream, fileId);
            if (uploadResult.uploadChunk){
                console.log("Upload finished");
            }
            setRefreshTrigger(!refreshTrigger);
        }

    };

    const handleCreateFolder = async (parentId:string, folderName:string)=>{
        const e2ee = await E2ee.new(encryptionKey);
        const encoder = new TextEncoder();

        const encryptedFolderName = await e2ee.encrypt(encoder.encode(folderName));
        const encryptedFolderNameeBase64 = btoa(String.fromCodePoint(...encryptedFolderName));
        console.log("Base64FileName: " + encryptedFolderNameeBase64);
        const result = await createFolder(parentId, encryptedFolderNameeBase64);
        if(result.createFolder){
            console.log("folder created");
        }
        setRefreshTrigger(!refreshTrigger);
    }


    const handleDownload = async  (id:string | undefined)=>{
        if(!id) return;

        try {
            const e2ee = await E2ee.new(encryptionKey);
            const decoder = new TextDecoder("utf-8");

            const result = await downloadFiles(id);

            let encryptedFilename:string = result.encryptedFilename || "";

            // Decrypt filename
            let filename: string;

            if(encryptedFilename !== ""){
                const decryptedFilename = await e2ee.decrypt(Uint8Array.from(atob(decodeURIComponent(encryptedFilename)), c => c.charCodeAt(0)));
                filename = decoder.decode(decryptedFilename);
            }else{
                filename = "downloaded-file";
            }

            console.log("Downloading file: " + filename);



            // Decrypting data

            if(!result.data){
                throw new Error("Failed to create download");
            }

            console.log("fileData: " + result.data);
            const fileData:Blob = result.data;


            if(!window.showSaveFilePicker){
                console.log("Your browser does not support showSaveFilePicker, fallback to in memory solution");

                const memoryLimit = 500 * 1024 * 1024; // 500 MB limit

                if(fileData.size > memoryLimit){
                    throw new Error(`File size is too big for processing in memory, the limit is ${memoryLimit} MB`);
                }

                const bufferSize = 64 * 1024 // 64 KB
                const encryptedBufferSize = bufferSize + 12 + 16; // buffer size + IV + AEAD tag
                let offset = 0;
                let decryptedOffset = 0;
                let size = fileData.size;

                let memoryBuffer: Uint8Array<ArrayBuffer> = new Uint8Array(fileData.size);

                while (size > 0){
                    const decryptedBuffer = await e2ee.decrypt(new Uint8Array(await fileData.slice(offset, offset + encryptedBufferSize).arrayBuffer()));
                    console.log(`Downloading: ${decryptedBuffer.length} B`);

                    memoryBuffer.set(decryptedBuffer, decryptedOffset);

                    offset += encryptedBufferSize;
                    decryptedOffset += bufferSize;
                    size -= encryptedBufferSize;
                }

                let blobData = new Blob([memoryBuffer]);

                // Create a temporary URL
                const url = window.URL.createObjectURL(blobData);
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();

                // Clean up memory
                link.remove();
                window.URL.revokeObjectURL(url);

            }else {

                const fileSave = await window.showSaveFilePicker({
                    suggestedName: filename
                });

                const writeable = await fileSave.createWritable()

                const bufferSize = 64 * 1024 // 64 KB
                const encryptedBufferSize = bufferSize + 12 + 16; // buffer size + IV + AEAD tag
                let offset = 0;
                let size = fileData.size;

                while (size > 0) {
                    const decryptedBuffer = await e2ee.decrypt(new Uint8Array(await fileData.slice(offset, offset + encryptedBufferSize).arrayBuffer()));
                    console.log(`Downloading: ${decryptedBuffer.length} B`);

                    await writeable.write(decryptedBuffer);

                    offset += encryptedBufferSize;
                    size -= encryptedBufferSize;
                }

                await writeable.close();
            }

        }catch (error){
            console.error("Download failed: ", error);
        }
    }

    const handleMoveToTrash = async (id:string | undefined)=>{
        if(!id) return;
        const result = await moveToTrash(id);
        if(result.moveToTrash){
            console.log("Moved to trash");
        }
        setRefreshTrigger(!refreshTrigger);
    }


    return (
        <div className="files-container h-full flex flex-row m-5 border border-app-border rounded-lg bg-app-card">
            <div className="w-full flex-1 min-h-0 pr-5 pl-5 pb-5 flex flex-col overflow-auto">
            {
                contextMenu.visible && <ContextMenu
                    ref={contextMenuRef}
                    onEvent={()=> handleContextMenuClose()}
                    handleUpload={handleUpload}
                    onNewFolder={() => setIsNewFolder(true)}
                    posX={contextMenu.x} posY={contextMenu.y} type={contextMenu.type}
                    handleDownload={()=> handleDownload(contextMenu.id)}
                    handleMoveToTrash={()=> handleMoveToTrash(contextMenu.id)}
                />
            }
            {
                isNewFolder && <CreateFolder
                    onCancel={()=> setIsNewFolder(false)}
                    onCreate={(folderName) => handleCreateFolder(path[path.length -1]?.id === "storage-root" ? "" : path[path.length -1]?.id, folderName)} />
            }
            <div className="storage-path-container flex w-full sticky top-0 h-20 shrink-0 bg-app-card items-center">
                <button onClick={e => handleNewClick(e)} className="new-button flex items-center justify-center outline-none cursor-pointer text-on-accent rounded-lg w-20 h-11 bg-accent hover:bg-accent-hover">
                     <AddIcon className="fill-on-accent"/> New
                </button>
                <div className="storage-path flex ml-5 text-2xl text-app-text items-center">
                    {
                        path.map((segment, index) => (
                            <>
                                <div onClick={e => handlePathClick(e, segment.id)}
                                     className={`m-1 p-1 cursor-pointer hover:bg-app-hover rounded-lg ${index < path.length - 1 ? "text-app-unfocused" : "text-app-text"}`}
                                     id={segment.id} key={segment.id}>{segment.name}</div>
                                {index < path.length - 1 && (
                                    <div className="text-app-unfocused">/</div>
                                )}

                            </>
                        ))
                    }
                </div>
            </div>
            {
                (msg.length !== 0) ? (<div className="msg text-2xl ml-5 mt-5 flex flex-1 items-center justify-center"
                onContextMenu={(e) => handleContextMenu(e, "general")}>
                    <h1>{msg}</h1>
                </div>)
                    : (

                <div onContextMenu={(e) => handleContextMenu(e, "general")} className="files-table-container flex-1">

                    <FilesTable
                        items={items}
                        checkedItems={checkedItems}
                        handleCheckedAllItems={handleCheckedAllItems}
                        handleCheckItem={handleCheckItem}
                        handleContextMenu={handleContextMenu}
                        type={"general"}
                        handleItemClick={handleItemClick}
                    />
                </div>
                )
            }
            </div>
        </div>
    );
}

export default Files;