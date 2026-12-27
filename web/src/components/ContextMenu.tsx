import React, {useLayoutEffect, useRef, useState, type ReactNode} from "react";
import {UploadFile, UploadFolder} from "./Upload.tsx";
import NewFolderIcon from "../assets/icons/new_folder.svg?react";
import FileUploadIcon from "../assets/icons/file_upload.svg?react";
import FolderUploadIcon from "../assets/icons/folder_upload.svg?react";
import DownloadIcon from "../assets/icons/download.svg?react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import ViewIcon from "../assets/icons/view.svg?react";
import EditIcon from "../assets/icons/edit.svg?react";
import RestoreIcon from "../assets/icons/restore_from_trash.svg?react";

export type ContextMenuType = "general" | "file" | "folder" | "trashGeneral" | "trashOnItem";

interface Props {
    ref: React.RefObject<HTMLDivElement | null>;
    onEvent: () => void;
    posX: number;
    posY: number;
    type: ContextMenuType;
    handleUpload?: (files:FileList | null) => void;
    onNewFolder?: () => void;
    handleDownload?: () => void;
    handleMoveToTrash?: () => void;
    handleRestoreFromTrash?: () => void;
    handleDelete?: () => void;
}

interface ItemProps{
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    children?: React.ReactNode
}

function ContextMenuItem({onClick, children}:ItemProps) {
    return (
        <button onClick={onClick}
                className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer w-full">
            {children}
        </button>
    );
}

export function ContextMenu({
         ref,
         onEvent,
         posX,
         posY,
         type,
         handleUpload,
         onNewFolder,
         handleDownload,
         handleMoveToTrash,
         handleRestoreFromTrash,
         handleDelete
                     }:Props) {

    const uploadFileRef = useRef<HTMLInputElement>(null);
    const uploadFolderRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = () => {
        uploadFileRef.current?.click();
    }
    const handleFolderUpload = () => {
        uploadFolderRef.current?.click();
    }

    const [coordinates, setCoordinates] = useState(
        {
            x: posX,
            y: posY
        }
    );
    useLayoutEffect(() => {
        if (!ref.current) return;

        const rect = ref.current.getBoundingClientRect();

        const menuWidth = rect.width;
        const menuHeight = rect.height;

        let x = posX;
        let y = posY;

        // flip at x coordinates
        if (posX + menuWidth > window.innerWidth) {
            x -= menuWidth;
        }

        // flip at y coordinates
        if (posY + menuHeight > window.innerHeight) {
            y -= menuHeight;
        }

        setCoordinates({x, y});


    }, [posX, posY]);


    let Content: ReactNode = null;
    switch (type) {
        case "general":
            Content = (
                <>
                    {handleUpload !== undefined ? (<>
                        <UploadFile ref={uploadFileRef} onEvent={() => onEvent()} handleUpload={handleUpload}/>
                        <UploadFolder ref={uploadFolderRef} onEvent={() => onEvent()} handleUpload={handleUpload}/>
                    </>) : {}}
                    <ul>
                        <li>
                            <ContextMenuItem onClick={onNewFolder}>
                                <NewFolderIcon
                                    className="fill-app-text"/> New folder
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={handleFileUpload}>
                                <FileUploadIcon className="fill-app-text"/> File upload
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={handleFolderUpload}>
                                <FolderUploadIcon className="fill-app-text"/> Folder upload
                            </ContextMenuItem>
                        </li>
                    </ul>

                </>
            );
            break;
        case "file":
            Content = (
                <>
                    <ul>
                        <li>
                            <ContextMenuItem>
                                <ViewIcon
                                    className="fill-app-text"/> View
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem>
                                <EditIcon
                                    className="fill-app-text"/> Rename
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={() => {
                                if (handleDownload) {
                                    handleDownload();
                                }
                                onEvent()
                                }}>
                                <DownloadIcon
                                className="fill-app-text"/> Download
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={() => {
                                if (handleMoveToTrash) {
                                    handleMoveToTrash();
                                }
                                onEvent()
                                }}>
                                <DeleteIcon
                                className="fill-app-text"/> Move to trash
                            </ContextMenuItem>
                        </li>
                    </ul>
                </>
            );
            break;
        case "folder":
            Content = (<>
                    <ul>
                        <li>
                            <ContextMenuItem>
                                <ViewIcon
                                   className="fill-app-text"/> Open
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem>
                                <EditIcon
                                   className="fill-app-text"/> Rename
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={() => {
                                if (handleDownload) {
                                    handleDownload();
                                }
                                onEvent()
                                }}>
                                <DownloadIcon
                                    className="fill-app-text"/> Download
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={() => {
                                if (handleMoveToTrash) {
                                    handleMoveToTrash();
                                }
                                onEvent()
                                }}>
                                <DeleteIcon
                                className="fill-app-text"/> Move to trash
                            </ContextMenuItem>
                        </li>
                    </ul>
                </>
            );
            break;
        case "trashGeneral":
            Content = (
                <>
                    <ul>
                        <li>
                            <ContextMenuItem onClick={() => {
                                onEvent()
                                }}>
                                <DeleteIcon
                                className="fill-red-400"/> Empty trash
                           </ContextMenuItem>
                        </li>
                    </ul>
                </>
            );
            break;
        case "trashOnItem":
            Content = (
                <>
                    <ul>
                        <li>
                            <ContextMenuItem>
                                <ViewIcon
                                   className="fill-app-text"/> View
                            </ContextMenuItem>
                        </li>
                        <li>
                            <ContextMenuItem onClick={()=> {
                                if(handleRestoreFromTrash){
                                    handleRestoreFromTrash();
                                }
                                onEvent();
                            }
                            }>
                                <RestoreIcon
                                    className="fill-app-text"/>
                                Restore
                            </ContextMenuItem>
                        </li>

                        <li>
                            <ContextMenuItem onClick={() => {
                                if (handleDelete) {
                                    handleDelete();
                                }
                                onEvent()
                                }}>
                                <DeleteIcon
                                className="fill-red-400"/> Delete
                            </ContextMenuItem>
                        </li>
                    </ul>
                </>
            );
            break;

    }

    return (
        <div ref={ref}
             className="context-menu rounded-lg absolute bg-app-bg shadow-[4px_4px_8px_rgba(0,0,0,0.15)] w-50 z-10"
             style={
                 {
                     left: coordinates.x,
                     top: coordinates.y
                 }
             }>

            {Content}
        </div>
    );
}