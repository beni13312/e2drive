import React, {useLayoutEffect, useRef, useState} from "react";
import {UploadFile, UploadFolder} from "./Upload.tsx";
import NewFolderIcon from "../assets/icons/new_folder.svg?react";
import FileUploadIcon from "../assets/icons/file_upload.svg?react";
import FolderUploadIcon from "../assets/icons/folder_upload.svg?react";
import DownloadIcon from "../assets/icons/download.svg?react";
import DeleteIcon from "../assets/icons/delete.svg?react";
import ViewIcon from "../assets/icons/view.svg?react";
import EditIcon from "../assets/icons/edit.svg?react";

interface Props {
    ref: React.RefObject<HTMLDivElement | null>,
    eventState: () => void,
    handleUpload: (files:FileList | null) => void,
    onNewFolder: () => void,
    posX: number,
    posY: number,
    type: "general" | "entry" | string,
    handleDownload: () => void,
    handleMoveToTrash: ()=> void,
    clickedElementId: string
}

function ContextMenu({
         ref,
         eventState,
         handleUpload,
         onNewFolder,
         posX,
         posY,
         type,
         handleDownload,
         handleMoveToTrash,
         clickedElementId

                     }:Props){

    const uploadFileRef = useRef<HTMLInputElement>(null);
    const uploadFolderRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = ()=>{
        uploadFileRef.current?.click();
    }
    const handleFolderUpload = ()=>{
        uploadFolderRef.current?.click();
    }

    const [coordinates, setCoordinates] = useState(
        {
            x: posX,
            y: posY
        }
    );
    useLayoutEffect(()=>{
        if(!ref.current) return;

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
        if (posY + menuHeight > window.innerHeight){
            y -= menuHeight;
        }

        setCoordinates({x,y});


    },[posX, posY]);

    return (
      <div ref={ref} className="context-menu rounded-lg absolute bg-app-bg shadow-[4px_4px_8px_rgba(0,0,0,0.15)] w-50 z-10"
      style={
          {
              left: coordinates.x,
              top: coordinates.y,
          }
      }>
          {type === "general" ? (
              <>
                  <UploadFile ref={uploadFileRef} eventState={()=> eventState()} handleUpload={handleUpload}/>
                  <UploadFolder ref={uploadFolderRef} eventState={()=> eventState()} handleUpload={handleUpload}/>
                  <ul>
                      <li onClick={onNewFolder} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><NewFolderIcon className="fill-app-text"/> New folder</li>
                      <li onClick={handleFileUpload} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><FileUploadIcon className="fill-app-text"/> File upload</li>
                      <li onClick={handleFolderUpload} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><FolderUploadIcon className="fill-app-text"/> Folder upload</li>
                  </ul>

          </>
          ): (
              <>
                  <ul>
                      <li className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><ViewIcon className="fill-app-text"/> View</li>
                      <li className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><EditIcon className="fill-app-text"/> Rename</li>
                      <li onCLick={()=>handleDownload()} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><DownloadIcon className="fill-app-text"/> Download</li>
                      <li onClick={()=>handleMoveToTrash()} className="p-2 hover:bg-app-hover hover:rounded-lg flex gap-3 cursor-pointer"><DeleteIcon className="fill-app-text"/> Move to trash</li>
                  </ul>
              </>
          )}
      </div>
    );
}

export default ContextMenu;