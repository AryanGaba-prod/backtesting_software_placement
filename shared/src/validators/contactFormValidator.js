// import { z } from "zod";

// export const contactFormValidator = z.object({
//   category: z.enum(
//     ["ticket_classification_feedback", "engine_bug", "data_margin_issue", "general_query"],
//     { required_error: "Category is required" }
//   ),
//   message: z
//     .string({ required_error: "Message is required" })
//     .trim()
//     .min(1, "Message is required")
//     .max(1024, "Message cannot exceed 1024 characters"),

//   attachments: z
//   .array(
//     z.object({
//       url: z.string().url(),
//       public_id: z.string(),
//     })
//   )
//   .max(2, "You can only attach up to 2 images")
//   .optional(),
// });



// import { z } from "zod";

// // Helper to validate browser File objects safely
// const clientFileSchema = z.custom(
//   (val) => {
//     if (!val) return false;
//     return (
//       (typeof window !== "undefined" && val instanceof File) ||
//       (typeof val === "object" && typeof val.name === "string" && typeof val.size === "number")
//     );
//   },
//   { message: "Invalid file attachment" }
// );

// export const contactFormValidator = z.object({
//   category: z.enum(
//     ["ticket_classification_feedback", "engine_bug", "data_margin_issue", "general_query"],
//     { required_error: "Category is required" }
//   ),
//   message: z
//     .string({ required_error: "Message is required" })
//     .trim()
//     .min(1, "Message is required")
//     .max(1024, "Message cannot exceed 1024 characters"),

//   attachments: z
//     .array(clientFileSchema)
//     .max(2, "You can only attach up to 2 images")
//     .optional()
//     .default([]),
// });



// shared/src/validators/contactFormValidator.js
import { z } from "zod";

// ── CLIENT-ONLY: validates raw browser File objects, before upload ──
const clientFileSchema = z.custom(
  (val) => {
    if (!val) return false;
    return (
      (typeof window !== "undefined" && val instanceof File) ||
      (typeof val === "object" && typeof val.name === "string" && typeof val.size === "number")
    );
  },
  { message: "Invalid file attachment" }
);

export const contactFormValidator = z.object({
  category: z.enum(
    ["ticket_classification_feedback", "engine_bug", "data_margin_issue", "general_query"],
    { required_error: "Category is required" }
  ),
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(1, "Message is required")
    .max(1024, "Message cannot exceed 1024 characters"),
  attachments: z
    .array(clientFileSchema)
    .max(2, "You can only attach up to 2 images")
    .optional()
    .default([]),
});

// ── SERVER-ONLY: validates post-upload Cloudinary URLs, after upload ──
export const contactFormSchema = z.object({
  category: z.enum(
    ["ticket_classification_feedback", "engine_bug", "data_margin_issue", "general_query"],
    { required_error: "Category is required" }
  ),
  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(1, "Message is required")
    .max(1024, "Message cannot exceed 1024 characters"),
  attachments: z
    .array(
      z.object({
        url: z.string().url(),
        public_id: z.string(),
      })
    )
    .max(2, "You can only attach up to 2 images")
    .optional()
    .default([]),
});