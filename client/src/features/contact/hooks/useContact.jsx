import { useState } from "react";
import { ContactService } from "../services/ContactService";
import { UploadService } from "../../../services/UploadService";
import { customToast } from "../../../toast/toastService";
import { MESSAGES } from "../../../constants/toastMessage";

export const useContact = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const submitContactTicket = async (formData) => {
    setLoading(true);
    setError(null);

    let uploadedAttachments = [];

    try {
      // ── Step 1: Check the 24-hour submission limit FIRST, before any
      // upload happens. If the user is rate-limited, we bail out here —
      // no Cloudinary upload, so no costly delete/cleanup needed either.
      const eligibility = await ContactService.checkSubmissionEligibility();

      if (!eligibility?.allowed) {
        const message =
          eligibility?.message || MESSAGES.CONTACT.RATE_LIMITED;
        customToast(message, "error");
        setError(message);
        return; // stop here — nothing uploaded, nothing to clean up
      }

      // ── Step 2: Only reaches here if eligible — safe to upload now.
      if (
        formData?.attachments &&
        Array.isArray(formData.attachments) &&
        formData.attachments.length > 0
      ) {
        const filesToUpload = formData.attachments.slice(0, 2);
        const signatureData = await UploadService.getSignature();

        uploadedAttachments = await Promise.all(
          filesToUpload.map(async (file) => {
            const result = await UploadService.uploadToCloudinary(file, signatureData);
            return { url: result.secure_url, public_id: result.public_id };
          })
        );
      }

      const payload = {
        category: formData.category,
        message: formData.message,
        attachments: uploadedAttachments,
      };

      const data = await ContactService.submitTicket(payload);

      const successMessage =
        data?.message || data?.data?.message || "Ticket submitted successfully!";
      customToast(MESSAGES.CONTACT.TICKET_SUBMITTED, "success");
      return data;
    } catch (err) {
      console.error("Submission/Upload Error:", err);

      // Layer 1: best-effort cleanup — images already landed in Cloudinary
      // but the ticket was never created, so they're now orphaned.
      if (uploadedAttachments.length > 0) {
        UploadService.deleteAttachments(uploadedAttachments.map((a) => a.public_id)).catch(
          (cleanupErr) => console.error("Cleanup of orphaned attachments failed:", cleanupErr)
        );
      }

      const errorMessage =
        err?.response?.data?.message || err?.message || MESSAGES.CONTACT.TICKET_SUBMISSION_FAILED;

      setError(errorMessage);
      customToast(errorMessage, "error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { submitContactTicket, loading, error };
};