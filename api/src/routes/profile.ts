import {Router} from "express";
import crypto from "node:crypto";
import db from "../database/connection.js";

const router = Router();

router.get("/", async (req, res) => {
    try {
        const sessionCookie = req.cookies["session"];

        const tokenHash = crypto.hash("sha256", sessionCookie);
        const result =  await db()`SELECT json_build_object('name', users.name, 'quota', users.storage_quota, 'isAdmin', users.is_admin) AS profile FROM users 
                        JOIN sessions ON sessions.user_id = users.id WHERE sessions.token=${tokenHash}`;
        const profileData = result[0];

        if(profileData){
            return res.status(200).json(profileData);
        }else{
            res.status(404).json({error: "User not found"});
        }
    }catch (error){
        console.log(error);
        res.status(500).json({error: "Failed to retrieve data from database"});
    }
})

export default router;