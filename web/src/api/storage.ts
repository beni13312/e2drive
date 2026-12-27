import {baseURL, api} from "./api.ts";

export async function checkEncryptionPassword(authkey: string) {
    return await api.post("/api/storage/checkAuthKey", {
        authKey: authkey,
    }).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function getEmail(){
    return await api.get("/api/storage/getEmail", {
    }).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function listFiles(path:string | null) {
    if(!path) path = '/';
    return await api.get(`/api/storage/files?path=${encodeURIComponent(path)}`, {

    }).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function listTrash() {
    return await api.get("/api/storage/trash", {}
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

/*
FileList object example
File
  lastModified: 1783284810115
  lastModifiedDate: Sun Jul 05 2026 22:53:30 GMT+0200 (Central European Summer Time) {}
  name: "huffman-coding.cpp"
  size: 0
  type: "text/x-c++src"
  webkitRelativePath: "algorithms/compression/huffman-coding.cpp"
*/

export async function uploadMetaData(
    parentId:string | null,
    encryptedFilenameBase64:string,
    size: number,
    modDate:string
)
{
    if(!parentId) parentId = "";

    return await api.post("/api/storage/uploadMetaData",
        {
            parentId: parentId,
            filename: encryptedFilenameBase64,
            dataSize: size,
            modDate: modDate
        }
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function uploadChunk(
    fileStream:ReadableStream,
    fileId: string
)
{
    return await fetch(`${baseURL}/api/storage/uploadChunk?id=${encodeURIComponent(fileId)}`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/octet-stream",
        },
        body:fileStream,
        // @ts-ignore
        duplex: "half"
    }).then(async (res)=>{
        if(!res.ok) return res.status;
        return res.json();
    }).catch((error) => {
        console.log(error.messsage);
        return error.message;
    });
}

export async function createFolder(parentId:string | null, encryptedFolderNameBase64?:string, encryptedFolderStructure?:string[]) {
    if(!parentId) parentId = "";
    if(!encryptedFolderStructure) encryptedFolderStructure = [];

    return await api.post("/api/storage/createFolder",
        {
            parentId: parentId,
            folderName: encryptedFolderNameBase64,
            folderStructure: encryptedFolderStructure
        }
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function downloadFiles(fileId:string) {
    return await api.get(`/api/storage/download?id=${encodeURIComponent(fileId)}`,
        {
            responseType: "blob"
        }
    ).then((res)=>{
        return {
            data: res.data,
            encryptedFilename: res.headers["x-encrypted-filename"]
        };
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function moveToTrash(id:string) {
    return await api.patch(`/api/storage/moveToTrash?id=${encodeURIComponent(id)}`,
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function restoreFromTrash(id:string) {
    return await api.patch(`/api/storage/restoreFromTrash?id=${encodeURIComponent(id)}`,
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}

export async function delete_item(id:string) {
    return await api.delete(`/api/storage/delete?id=${encodeURIComponent(id)}`,
    ).then((res)=>{
        return res.data;
    }).catch((error) => {
        console.log(error.response);
        return error.response.data;
    });
}