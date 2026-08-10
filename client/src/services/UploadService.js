// services/UploadService.js
import axios from "axios";
import protectedAPI from "../api/baseClient";

export const UploadService = {
  getSignature: async () => {
    const response = await protectedAPI.get("/uploads/sign");
    return response.data?.signature
      ? response.data
      : response.data?.data || response.data;
  },

  uploadToCloudinary: async (file, signatureData) => {
    // Robust fallback checking for signature keys
    const apiKey = signatureData.apiKey || signatureData.data?.apiKey;
    const timestamp = signatureData.timestamp || signatureData.data?.timestamp;
    const signature = signatureData.signature || signatureData.data?.signature;
    const folder = signatureData.folder || signatureData.data?.folder;
    const cloudName = signatureData.cloudName || signatureData.data?.cloudName;

    if (!apiKey || !signature || !cloudName) {
      throw new Error("Invalid or missing Cloudinary signature configuration.");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("api_key", apiKey);
    formData.append("timestamp", timestamp);
    formData.append("signature", signature);
    formData.append("folder", folder);

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    return response.data; 
  },

  deleteAttachments: async (publicIds) => {
    const response = await protectedAPI.post("/uploads/delete", { publicIds });
    return response.data;
  },
};
