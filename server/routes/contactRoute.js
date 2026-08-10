import express from 'express';
import { validate } from '../middlewares/validateRequest.js';
import { checkSubmissionEligibility, getContactTicketById, getMyContactTickets, submitContactForm } from '../controllers/contactController.js';
import { verifyToken } from '../middlewares/verifyToken.js';
import { contactFormSchema } from '../../shared/src/validators/contactFormValidator.js';
import { contactFormLimiter } from '../middlewares/rateLimiters.js';

const router = express.Router();

router.use(verifyToken);

router.post("/contact",contactFormLimiter, validate(contactFormSchema), submitContactForm);
router.get("/contact", getMyContactTickets);
router.get("/contact/eligibility", checkSubmissionEligibility);
// router.get("/contact/:ticketId", getContactTicketById);

export default router;