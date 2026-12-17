import dotenv from "dotenv";
import express from "express";
import {
    authRoutes,
    messageRoutes,
    friendsRoutes,
    groupRoute,
    chatRoutes
} from "./routes/index.js";
import connectDb from "./lib/connectDb.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import { server, app } from "./lib/socket.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/friends", friendsRoutes);
app.use("/api/groups", groupRoute);
app.use("/api/chats", chatRoutes);

connectDb().then(() => {
    server.listen(PORT, "0.0.0.0", () => {
        console.log(`Server started on port ${PORT}`);
    });
});