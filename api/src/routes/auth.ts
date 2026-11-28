import {Router} from "express";
import db from "../database/connection.js"
import * as argon2 from "argon2";
import * as crypto from "node:crypto";
import Config from "../config/config.js";

const router = Router();

router.post("/login", async (req, res) => {
    try {
        // check users credentials
        const {email, authKey} = req.body || {};
        if (!email || !authKey){
            return res.status(400).json({error: "Empty email or password"});
        }
        const result =  await db()`SELECT auth_key_hash FROM users WHERE email=${email}`;
        const storedHash = result[0]?.auth_key_hash;

        if(!storedHash){
            return res.status(401).json({error: "Invalid Credentials: failed to retrieve data from database"});
        }

        const authKeyBytes:Buffer = Buffer.from(authKey, "base64");
        const verifyHash = await argon2.verify(storedHash,authKeyBytes);
        if (verifyHash){
            const token = crypto.randomBytes(32).toString("hex");
            const tokenHash = crypto.hash("sha256", token);

            res.cookie("session", token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                maxAge: Config.SESSION_EXPIRES,
                path: '/'
            });

            const currentDate = new Date();
            const expiresAt = new Date(currentDate.getTime() + Config.SESSION_EXPIRES);

            // store session hash and session data in database
            const result = await db()`INSERT INTO sessions 
                (user_id, token, expires_at) 
                VALUES ((SELECT id FROM users WHERE email=${email}), ${tokenHash}, ${expiresAt})
                ON CONFLICT DO NOTHING`;

            return res.status(200).json({login: true});

        }else{
            res.status(401).json({error: "Invalid Credentials: passwords are not matching"});
        }
    }catch (error){
        console.log(error);
        res.status(500).json({error: "Failed to retrieve data from database"});
    }

});

router.get("/logout", async (req, res) => {
    try{
        const sessionCookie = req.cookies["session"] || "";
        if(sessionCookie == ""){
            return res.status(401).json({error: "Not logged in"});
        }

        const sessionTokenHash = crypto.hash("sha256", sessionCookie);

        const result = await db()`DELETE FROM sessions WHERE token=${sessionTokenHash}`;

        // remove session cookie from user's browser
        return res.status(200).cookie("session","",{
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            expires: new Date(0),
            path: '/'
        }).json({logout: true});

    }catch (error){
        console.log(error);
        return res.status(500).json({error: "Failed to destroy session"});
    }
})

export default router;
