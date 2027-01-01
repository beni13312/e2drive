import {Router} from "express";
import crypto from "node:crypto";
import db from "../database/connection.js";
import * as argon2 from "argon2";
import Filesystem from "../storage/filesystem.js";
import Config from "../config/config.js";
import {Row, RowList} from "postgres";

const router = Router();

router.post("/checkAuthKey", async (req, res) => {
    try {
        // check users credentials
        const {authKey} = req.body || {};
        const sessionCookie = req.cookies["session"];

        if (!authKey){
            return res.status(400).json({error: "Wrong password"});
        }

        const tokenHash = crypto.hash("sha256", sessionCookie);
        const result =  await db()`SELECT users.auth_key_hash FROM users 
                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}`;
        const storedHash = result[0]?.auth_key_hash;

        if(!storedHash){
            return res.status(401).json({error: "Password is not matching"});
        }

        const authKeyBytes:Buffer = Buffer.from(authKey, "base64");
        const verifyHash = await argon2.verify(storedHash,authKeyBytes);
        if (verifyHash){
            const token = crypto.randomBytes(32).toString("hex");
            const tokenHash = crypto.hash("sha256", token);

            return res.status(200).json({encryptionPassword: true});

        }else{
            res.status(401).json({error: "Password is not matching"});
        }
    }catch (error){
        console.log(error);
        res.status(500).json({error: "Something went wrong"});
    }
});

router.get("/getEmail", async (req, res) => {
    try {
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);
        const result =  await db()`SELECT users.email FROM users 
                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}`;
        const storedEmail = result[0]?.email;

        if(storedEmail){
            return res.status(200).json({email: storedEmail});
        }else{
            res.status(404).json({error: "Email not found"});
        }
    }catch (error){
        console.log(error);
        res.status(500).json({error: "Failed to retrieve data from database"});
    }
})



router.get("/files", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        const requestedPath = String(req.query.path);
        console.log("Requested Path: " + requestedPath);

        if(!requestedPath){
            return res.status(400).json({error: "Failed to get requested path"});
        }

        const folderId:string = requestedPath.split('/').filter(Boolean).at(-1) ?? "";
        console.log("folderId: ", folderId);

        interface DbResponse{
            path: {
                id: string,
                encrypted_name: Buffer
            }[],
            items: {
                id: string,
                type: string,
                encrypted_name: string,
                size: string,
                modified_at: string

            }[]
        }

        const result = await db()<DbResponse[]>`
                            WITH RECURSIVE "current_user" AS (
                              SELECT users.id from users 
                              JOIN sessions ON sessions.user_id = users.id WHERE sessions.token = ${tokenHash}
                            ),

                            -- get folder path
                            folderPathConstruct AS (
                                    SELECT id, parent_id, encode(encrypted_name, 'base64') AS encrypted_name, 1 AS depth
                                    FROM folders
                                    WHERE id IS NOT DISTINCT FROM NULLIF(${folderId}, '')::uuid
                                    AND owner_id=(SELECT id FROM "current_user")
                                     UNION ALL
                                    SELECT f.id, f.parent_id, encode(f.encrypted_name, 'base64') AS encrypted_name, fp.depth + 1
                                    FROM folders as f
                                    JOIN folderPathConstruct as fp ON f.id = fp.parent_id
                                    WHERE f.owner_id=(SELECT id FROM "current_user")
                                ),
                                folderPath AS (
                                    SELECT id, encrypted_name
                                    FROM folderPathConstruct
                                    ORDER BY depth DESC
                                ),

                            
                            -- get files and folders
                            folderItems AS (
                                SELECT id, 'file' AS type, encode(encrypted_name, 'base64') AS encrypted_name, size, modified_at 
                                FROM files WHERE parent_id IS NOT DISTINCT FROM NULLIF(${folderId}, '')::UUID
                                AND owner_id=(SELECT id FROM "current_user") AND in_trash=false
                                  UNION ALL
                                SELECT id, 'folder' AS type, encode(encrypted_name, 'base64') AS encrypted_name, size, modified_at 
                                FROM folders WHERE parent_id IS NOT DISTINCT FROM NULLIF(${folderId}, '')::UUID
                                AND owner_id=(SELECT id FROM "current_user") AND in_trash=false
                                )
                            
                            SELECT 
                            COALESCE(
                                (SELECT json_agg(folderPath) FROM folderPath), '[]'::json
                            ) AS path,   
                            COALESCE(
                                (SELECT json_agg(folderItems) FROM folderItems), '[]'::json
                            ) AS items;
                            `;



        let response:{path:object[], items:object[], info:string} = {
            path: [],
            items: [],
            info: ""

        };

        const dbResult = result[0];

        for (const row of dbResult.path){
            response.path.push({
                id: row.id,
                encryptedName: row.encrypted_name,
            });
        }

        if(dbResult.items.length === 0){
            response.info = "Empty directory";
            return res.status(200).json(response);
        }

        for (const row of dbResult.items){
            response.items.push({
                id: row.id,
                type: row.type,
                encryptedName: row.encrypted_name,
                size: row.size,
                modDate: row.modified_at
            });
        }

        if(response) {
            return res.status(200).json(response);
        }else {
            return res.status(404).json({error: "Path not found"});
        }

    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to get path"});
    }
});

router.get("/trash", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        interface DbResponse{
            path: {
                id: string,
                encrypted_name: Buffer
            }[],
            items: {
                id: string,
                type: string,
                encrypted_name: string,
                size: string,
                modified_at: string

            }[]
        }

        const result = await db()<DbResponse[]>`
                            WITH RECURSIVE "current_user" AS (
                              SELECT users.id from users 
                              JOIN sessions ON sessions.user_id = users.id WHERE sessions.token = ${tokenHash}
                            ),
                    
                            -- get files and folders
                            folderItems AS (
                                SELECT id, 'file' AS type, encode(encrypted_name, 'base64') AS encrypted_name, size, modified_at 
                                FROM files WHERE in_trash = TRUE
                                AND owner_id=(SELECT id FROM "current_user")
                                  UNION ALL
                                SELECT id, 'folder' AS type, encode(encrypted_name, 'base64') AS encrypted_name, size, modified_at 
                                FROM folders WHERE in_trash = TRUE
                                AND owner_id=(SELECT id FROM "current_user")
                                )
                            
                            SELECT  
                            COALESCE(
                                (SELECT json_agg(folderItems) FROM folderItems), '[]'::json
                            ) AS items;
                            `;



        let response:{items:object[], info:string} = {
            items: [],
            info: ""

        };

        const dbResult = result[0];


        if(dbResult.items.length === 0){
            response.info = "Empty directory";
            return res.status(200).json(response);
        }

        for (const row of dbResult.items){
            response.items.push({
                id: row.id,
                type: row.type,
                encryptedName: row.encrypted_name,
                size: row.size,
                modDate: row.modified_at
            });
        }

        if(response) {
            return res.status(200).json(response);
        }else {
            return res.status(404).json({error: "Path not found"});
        }

    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to get path"});
    }
});


router.post("/uploadMetadata", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        if(!req.body){
            return res.status(400).json({error: "Failed to read request"});
        }

        const body = req.body;

        const parentId:string = body.parentId ?? "";
        console.log("parentId: " + parentId);

        const filenameBytes:Buffer = Buffer.from(body.filename, "base64");
        const size: number = body.dataSize;
        const modDate = new Date (Number(body.modDate));

        console.log("File size: " + size);
        console.log("File modDate: " + modDate);

        console.log("tokenHash: " + tokenHash);
        const result = await db()`INSERT INTO files (owner_id, parent_id, encrypted_name, size, modified_at)
                        VALUES (
                        (SELECT users.id FROM users
                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}),
                                NULLIF(${parentId}, '')::UUID,
                                ${filenameBytes},
                                ${size},
                                ${modDate}
                               ) RETURNING id`;

        console.log(result);
        if (result.length === 0){
            return res.status(500).json({error: "Failed to insert data to database"});
        }

        return res.status(200).json(result[0]);
    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to upload files"});
    }
});

router.post("/uploadChunk", async (req, res) => {
    try{
        const fileId = req.query.id;
        console.log("fileId: " + fileId);
        if(!fileId){
            return res.status(400).json({error: "Failed to upload file: fileId is not provided"});
        }

        const fs = new Filesystem();
        if(!await fs.isExists(Config.DATA_STORAGE)){
            return res.status(500).json({error: "Failed to upload file: storage directory does not exists"});
        }

        const filePath = `${Config.DATA_STORAGE}/${fileId}`;
        console.log("filePath: " + filePath);
        const file = await fs.open(filePath,'a');

        // writing received chunks into file
        try{
            for await (const chunk of req) {
                console.log(`Chunk size: ${chunk.length} Byte`);
                await file.appendFile(chunk);
            }
        }finally {
            await file.close();
        }

        return res.status(200).json({uploadChunk: true});
    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to upload files"});
    }
});

router.post("/createFolder", async (req,res)=>{
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        if(!req.body){
            return res.status(400).json({error: "Failed to read request"});
        }

        const body = req.body;

        const parentId:string = body.parentId;
        const folderNameBytes:Buffer = Buffer.from(body.folderName, "base64") || null;
        const folderStructure:string[] = body.encryptedFolderStructure || [];

        console.log("parentId: ", parentId);
        console.log("folder structure: ", folderStructure);

        console.log("tokenHash: " + tokenHash);

        let result:RowList<Row[]> | undefined;
        if(folderNameBytes.length > 0){
            result = await db()<Row[]>`INSERT INTO folders (owner_id, parent_id, encrypted_name)
                            VALUES (
                            (SELECT users.id FROM users
                            JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}),
                                    NULLIF(${parentId}, '')::UUID,
                                    ${folderNameBytes}
                                   ) RETURNING id`;
        }else if (folderStructure.length > 0){
            const insertedIds:string[] = [];

            await db().begin(async (tx)=>{
                const userId = await tx`SELECT users.id FROM users
                JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}`;

                if(!userId) throw new Error("Failed to insert data to database");


                for (let i = 0; i < folderStructure.length; i++){
                           const row = await tx`
                                INSERT INTO folders (owner_id, parent_id, encrypted_name)
                                VALUES (${userId[0].id},
                                        NULLIF(${i === 0 ? parentId : folderStructure[i-1]}, '')::UUID,
                                        ${folderStructure[i]}
                                       ) RETURNING id`;
                           insertedIds.push(row[0].id);
                }
            });
        }

        if (result?.length === 0){
            return res.status(500).json({error: "Failed to insert data to database"});
        }

        return res.status(200).json({createFolder:true});
    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to create folder"});
    }
});



router.get("/download", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        const fileId = String(req.query.id);
        console.log("Requested file: " + fileId);

        if(!fileId){
            return res.status(400).json({error: "Failed to get requested fileId"});
        }

        console.log("fileId: " + fileId);

        const result = await db()`SELECT encode(encrypted_name, 'base64') AS filename FROM files 
                                    JOIN sessions ON sessions.user_id=owner_id
                                    WHERE sessions.token=${tokenHash} AND files.id=${fileId}`;

        const encryptedFilename:string = result[0].filename;

        if(encryptedFilename){
            const fs = new Filesystem();
            const filePath = `${Config.DATA_STORAGE}/${fileId}`;
            const validatedPath = fs.validatePath(filePath);
            console.log("Download: " + validatedPath);

            if(validatedPath){
                res.setHeader("X-Encrypted-Filename", encodeURIComponent(encryptedFilename));
                return res.download(filePath, (err)=>{
                    if (err && !res.headersSent) {
                        console.log("Failed to send download: " + err);
                        return res.status(500).send('Failed to send download');
                    }
                });
            }else{
                return res.status(404).json({error: "File not found"});
            }
        }else{
            return res.status(404).json({error: "File not found"});
        }


    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to download files"});
    }
});


router.patch("/moveToTrash", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        const fileId = String(req.query.id);
        console.log("Move to trash id: " + fileId);

        const result = await db()`
                                    WITH "current_user" AS (
                                        SELECT users.id from users
                                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token = ${tokenHash}
                                    ),

                                    "update_files" AS (
                                        UPDATE files SET in_trash = true 
                                        WHERE id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                     ),
                                    "update_folders" AS (
                                        UPDATE folders SET in_trash = true 
                                        WHERE id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                    )
                                    SELECT 1 AS "moveToTrash" FROM update_files
                                    UNION ALL
                                    SELECT 1 AS "moveToTrash" FROM update_folders;
                                    `;

        if(result[0].moveToTrash){
            return res.status(200).json({moveToTrash: true});
        }else{
            return res.status(404).json({error: "File not found"});
        }


    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to move file"});
    }
});


router.patch("/restoreFromTrash", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        const fileId = String(req.query.id);
        console.log("Restore from trash id: " + fileId);

        const result = await db()`
                                    WITH "current_user" AS (
                                        SELECT users.id from users
                                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token = ${tokenHash}
                                    ),

                                    "update_files" AS (
                                        UPDATE files SET in_trash = false 
                                        WHERE id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                     ),
                                    "update_folders" AS (
                                        UPDATE folders SET in_trash = false 
                                        WHERE id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                    )
                                    SELECT 1 AS "moveToTrash" FROM update_files
                                    UNION ALL
                                    SELECT 1 AS "moveToTrash" FROM update_folders;
                                    `;

        if(result[0].restoreFromTrash){
            return res.status(200).json({restoreFromTrash: true});
        }else{
            return res.status(404).json({error: "File not found"});
        }


    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to move file"});
    }
});

router.delete("/delete", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);

        const fileId = String(req.query.id);
        console.log("Delete id: " + fileId);

        const result = await db()`
                                    WITH "current_user" AS (
                                        SELECT users.id from users
                                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token = ${tokenHash}
                                    ),

                                    "update_files" AS (
                                        DELETE FROM files WHERE in_trash = true AND 
                                        id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                     ),
                                    "update_folders" AS (
                                        DELETE FROM folders WHERE in_trash = true AND
                                        id = ${fileId} AND owner_id = (SELECT id FROM "current_user")
                                        RETURNING 1
                                    )
                                    SELECT 1 AS "deleteFile" FROM update_files
                                    UNION ALL
                                    SELECT 1 AS "deleteFolder" FROM update_folders;
                                    `;

        const dbResult = result[0];

        if(dbResult.deleteFile || dbResult.deleteFolder){
            if(dbResult.deleteFile){
                try{
                    const fs = new Filesystem();
                    const filePath = `${Config.DATA_STORAGE}/${fileId}`;
                    await fs.remove(filePath);

                    return res.status(200).json({delete: true});
                }catch (error){
                    console.log(error);
                    return res.status(500).json({error: "Failed to delete file"});
                }
            }
            return res.status(200).json({delete: true});

        }else{
            return res.status(404).json({error: "File not found"});
        }


    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to delete file"});
    }
});


export default router;