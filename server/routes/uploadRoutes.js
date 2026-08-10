// routes/uploadRoutes.js
import express from "express";
import { verifyToken } from "../middlewares/verifyToken.js";
import { deleteAttachments, getUploadSignature } from "../controllers/uploadController.js";

const router = express.Router();
router.use(verifyToken);

router.get("/sign", getUploadSignature);
router.post("/delete", deleteAttachments);

export default router;