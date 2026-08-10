// controllers/uploadController.js
import cloudinary from "../config/cloudinary.js";
import AppError from "../utils/appError.js"; 

export const getUploadSignature = async (req, res, next) => {
  try {
    // 1. Ensure user authentication state exists
    if (!req.user?.id) {
      return next(new AppError("User not authenticated. Please log in.", 401));
    }

    // 2. Ensure environment credentials are set
    const { CLOUDINARY_API_SECRET, CLOUDINARY_API_KEY, CLOUDINARY_CLOUD_NAME } = process.env;
    
    if (!CLOUDINARY_API_SECRET || !CLOUDINARY_API_KEY || !CLOUDINARY_CLOUD_NAME) {
      return next(
        new AppError(
          "Server Error",
          500
        )
      );
    }

    // 3. Prepare parameters for signature generation
    const timestamp = Math.round(Date.now() / 1000);
    const folder = `contact-tickets/${req.user.id}`;

    const paramsToSign = {
      timestamp,
      folder,
    };

    // 4. Generate signature
    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      CLOUDINARY_API_SECRET
    );

    // 5. Return success payload
    return res.status(200).json({
      status: "success",
      signature,
      timestamp,
      folder,
      apiKey: CLOUDINARY_API_KEY,
      cloudName: CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    // Forward unexpected errors to global error middleware
    return next(
      new AppError(
        error.message || "Failed to generate upload signature.",
        500
      )
    );
  }
};

export const deleteAttachments = async (req, res, next) => {
  const { publicIds } = req.body;

  if (!Array.isArray(publicIds) || publicIds.length === 0) {
    return next(new AppError("publicIds must be a non-empty array.", 400));
  }

  // Safety: only allow deleting images under this user's own folder —
  // prevents a malicious client from passing arbitrary public_ids to delete
  // someone else's images.
  const userFolder = `contact-tickets/${req.user.id}/`;
  const invalidIds = publicIds.filter((id) => !id.startsWith(userFolder));

  if (invalidIds.length > 0) {
    return next(new AppError("Invalid attachment reference.", 403));
  }

  try {
    await Promise.all(
      publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
    );
    return res.status(200).json({ status: "success" });
  } catch (error) {
    // Best-effort — log but don't crash the request over cleanup failures
    console.error("Failed to delete Cloudinary attachments:", error);
    return next(error);
  }
};