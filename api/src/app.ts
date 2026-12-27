import express from 'express';
import auth from './routes/auth.js';
import files from './routes/storage.js'
import profile from './routes/profile.js';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import validateSession from "./middlewares/validateSession.js";
import validate from "./routes/validate.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(cors({
    origin: "https://e2drive.local:4443",
    credentials: true,
    exposedHeaders: ["X-Encrypted-Filename"]
}));
app.use(express.json());
app.use(cookieParser());

// public endpoints
app.get("/api/healthcheck", (req, res) => {
    return res.json({healthcheck: true});
})
app.use("/api/auth", auth);
app.use("/api", validateSession);

// authenticated endpoints
app.use("/api/validate", validate);
app.use("/api/storage", files);
app.use("/api/profile", profile);

// catch all invalid paths
app.use((req, res) => {
    return res.status(404).json({error: "Not Found"});
});

app.listen(port, () => {
    console.log(`API server started on port ${port}`);
})