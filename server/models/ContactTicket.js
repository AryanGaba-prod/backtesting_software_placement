// import mongoose from "mongoose";
// import { randomUUID } from "crypto";

// const contactTicketSchema = new mongoose.Schema(
//   {
//     public_id: {
//       required: true,
//       type: String,
//       unique: true,
//       default: () => `ticket_${randomUUID()}`,
//     },
//     user_id: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//     category: {
//       type: String,
//       enum: [
//         "ticket_classification_feedback",
//         "engine_bug",
//         "data_margin_issue",
//         "general_query",
//       ],
//       required: true,
//     },
//     message: {
//       type: String,
//       required: true,
//       maxlength: 1024,
//     },
//     status: {
//       type: String,
//       enum: ["open", "in_progress", "resolved"],
//       default: "open",
//     },
//     attachments: [
//       {
//         url: { type: String, required: true },
//         public_id: { type: String, required: true },
//       },
//     ],
//   },
//   { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } },
// );

// contactTicketSchema.index({ user_id: 1, created_at: -1 });

// const ContactTicket = mongoose.model("ContactTicket", contactTicketSchema);
// export default ContactTicket;




import mongoose from "mongoose";
import { randomUUID } from "crypto";

// 1. Explicitly define attachment sub-schema
const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    public_id: { type: String, required: true },
  },
  { _id: false } // Prevents Mongoose from generating an extra _id for each attachment
);

const contactTicketSchema = new mongoose.Schema(
  {
    public_id: {
      type: String,
      unique: true,
      default: () => `ticket_${randomUUID()}`,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: String,
      enum: [
        "ticket_classification_feedback",
        "engine_bug",
        "data_margin_issue",
        "general_query",
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
      maxlength: 1024,
    },
    status: {
      type: String,
      enum: ["open", "in_progress", "resolved"],
      default: "open",
    },
    attachments: [attachmentSchema], // <-- Use explicit sub-schema here
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

contactTicketSchema.index({ user_id: 1, created_at: -1 });

const ContactTicket = mongoose.model("ContactTicket", contactTicketSchema);
export default ContactTicket;