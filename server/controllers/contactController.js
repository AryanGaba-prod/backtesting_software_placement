import ContactTicket from "../models/ContactTicket.js";
import AppError from "../utils/appError.js";

export const checkSubmissionEligibility = async (req, res, next) => {
  const userId = req.user.id;

  const recentTicket = await ContactTicket.findOne({ user_id: userId }).sort({
    created_at: -1,
  });

  if (!recentTicket) {
    return res.status(200).json({
      status: "success",
      allowed: true,
    });
  }

  const elapsed = Date.now() - new Date(recentTicket.created_at).getTime();
  const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

  if (elapsed < TWENTY_FOUR_HOURS_MS) {
    const retryAt = new Date(
      new Date(recentTicket.created_at).getTime() + TWENTY_FOUR_HOURS_MS
    );
    const hoursLeft = Math.ceil((retryAt.getTime() - Date.now()) / (60 * 60 * 1000));

    return res.status(200).json({
      status: "success",
      allowed: false,
      message: `You can only submit one request every 24 hours. Please try again in ~${hoursLeft} hour(s).`,
      retryAt,
    });
  }

  return res.status(200).json({
    status: "success",
    allowed: true,
  });
};

export const submitContactForm = async (req, res, next) => {
  const { category, message, attachments } = req.body; // attachments: [{ url, public_id }]
  const userId = req.user.id;

  const recentTicket = await ContactTicket.findOne({ user_id: userId }).sort({
    created_at: -1,
  });

  if (recentTicket) {
    const elapsed = Date.now() - new Date(recentTicket.created_at).getTime();
    if (elapsed < 24 * 60 * 60 * 1000) {
      const retryAt = new Date(
        new Date(recentTicket.created_at).getTime() + 24 * 60 * 60 * 1000
      );
      const hoursLeft = Math.ceil((retryAt.getTime() - Date.now()) / (60 * 60 * 1000));
      return next(
        new AppError(
          `You can only submit one request every 24 hours. Please try again in ~${hoursLeft} hour(s).`,
          429
        )
      );
    }
  }

  const ticket = await ContactTicket.create({
    user_id: userId,
    category,
    message,
    attachments: attachments || [], // just stores the URL/public_id pairs — no file handling here
  });

  return res.status(201).json({
    status: "success",
    message: "Your request has been submitted. We'll get back to you soon.",
    ticketId: ticket.public_id,
  });
};

// New: list the logged-in user's own tickets
export const getMyContactTickets = async (req, res, next) => {
  const userId = req.user.id

  const tickets = await ContactTicket.find({ user_id: userId })
    .sort({ created_at: -1 })
    .select("public_id category message status created_at"); // explicitly exclude _id-heavy fields from over-fetching, though _id still returns by default unless excluded

  return res.status(200).json({
    status: "success",
    tickets: tickets.map((t) => ({
      id: t.public_id, // map _id → public_id explicitly, never leak _id
      category: t.category,
      message: t.message,
      status: t.status,
      createdAt: t.created_at,
    })),
  });
};

// New: get a single ticket by public_id, scoped to the owner
export const getContactTicketById = async (req, res, next) => {
  const { ticketId } = req.params;
  const userId = req.user.id

  const ticket = await ContactTicket.findOne({
    public_id: ticketId,
    user_id: userId, // critical — prevents one user from viewing another's ticket via ID guessing (BOLA protection, mentioned earlier)
  });

  if (!ticket) {
    return next(new AppError("Ticket not found.", 404));
  }

  return res.status(200).json({
    status: "success",
    ticket: {
      id: ticket.public_id,
      category: ticket.category,
      message: ticket.message,
      status: ticket.status,
      createdAt: ticket.created_at,
    },
  });
};