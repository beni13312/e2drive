import Files from "../components/Files.tsx";
import {useState} from "react";
import {uploadMetaData, uploadChunk, createFolder} from "../api/storage.ts";
import Loading from "../components/Loading.tsx";
import E2ee from "../core/crypto/e2ee.ts";
import Header from "../components/Header.tsx";
import FilesSidebar from "../components/FilesSidebar.tsx";
import FilesTrash from "../components/FilesTrash.tsx";
import {useLocation} from "react-router-dom";

interface Props{
    onLogOut: () => void,
    encryptionKey: Uint8Array
}

function PersonalFiles({onLogOut, encryptionKey}:Props){
    const location = useLocation();

    const isStoragePlace = location.pathname.startsWith("/storage");
    const isTrashPlace = location.pathname.startsWith("/trash");

    const [isLoaded, setIsLoaded] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(false);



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

            let bufferSize = 64 * 1024 // 64KB
            let size = f.size;
            let offset = 0;

            // making stream from chunks
            const dataStream = new ReadableStream<Uint8Array>({
                 async start(controller){
                       try{
                            while (size > 0){
                                bufferSize = Math.min(size, bufferSize);
                                console.log("uploading");
                                const encryptedBuffer = await e2ee.encrypt(new Uint8Array(await f.slice(offset, offset + bufferSize).arrayBuffer()));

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




    return (
        <>
            {
                !isLoaded && <Loading />
            }
            <div className={`dashboard ${isLoaded ? "flex" : "hidden"} h-dvh flex-col overflow-hidden`}>
                    <Header onLogOut={onLogOut} />
                    <main className="main w-full min-h-0 flex-1 mb-10">
                        <FilesSidebar />
                        { isStoragePlace && (
                           <Files
                               encryptionKey={encryptionKey}
                               onReady={()=> setIsLoaded(true)}
                               handleUpload={handleUpload}
                               refreshTrigger={refreshTrigger}
                               handleCreateFolder={handleCreateFolder}
                           />
                        )}
                        {
                            isTrashPlace &&  <FilesTrash encryptionKey={encryptionKey} onReady={()=> setIsLoaded(true)} />
                        }

                    </main>

            </div>
        </>
    )
}
export default PersonalFiles;