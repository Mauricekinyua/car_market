import { Router } from "express";
import { v2 as cloudinary } from "cloudinary";
import { requireAuth } from "./auth";

export const uploads = Router();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

uploads.get('/signature', requireAuth, (_req, res)=>{
    const timestamp = Math.round(Date.now()/1000);
    const folder = "car-market/listings";
    const signature = cloudinary.utils.api_sign_request(
        {timestamp, folder},
        process.env.CLOUDINARY_API_SECRET!
    );
    res.json({
        timestamp, folder, signature,
        apiKEy: process.env.CLOUDINARY_API_KEY,
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
});