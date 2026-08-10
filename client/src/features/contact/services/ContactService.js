import protectedAPI from "../../../api/baseClient";
import { CONTACT_ENDPOINTS } from "./ContactEndpoints";

export const ContactService = {
  submitTicket: async ({ category, message, attachments }) => {
    const response = await protectedAPI.post(CONTACT_ENDPOINTS.CONTACT, {
      category,
      message,
      attachments,
    });
    return response.data;
  },
  checkSubmissionEligibility: async () => {
    const response = await protectedAPI.get(CONTACT_ENDPOINTS.CHECK_ELIGIBILITY);
    return response.data;
  },
};
