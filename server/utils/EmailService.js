// utils/emailService.js
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const APP_NAME = process.env.APP_NAME || "QuantBack";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS, // Your App Password
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

function baseTemplate({ accentColor, heading, bodyHtml }) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 0; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #0b121f; padding: 20px 24px;">
        <span style="color: #f1f5f9; font-size: 15px; font-weight: 700; letter-spacing: 0.02em;">${APP_NAME}</span>
      </div>
      <div style="padding: 28px 24px;">
        <h2 style="color: #1f2937; margin: 0 0 12px;">${heading}</h2>
        ${bodyHtml}
      </div>
      <div style="padding: 16px 24px; background-color: #fafafa; border-top: 1px solid #eee;">
        <p style="color: #9ca3af; font-size: 12px; margin: 0;">
          If you didn't request this, you can safely ignore this email. This message was sent by ${APP_NAME}.
        </p>
      </div>
    </div>
  `;
}

function otpBlock(otpCode, accentColor = "#2563eb") {
  return `
    <div style="background-color: #f4f4f9; padding: 15px; text-align: center; border-radius: 6px; margin: 20px 0;">
      <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: ${accentColor};">${otpCode}</span>
    </div>
  `;
}

function buttonBlock(url, label, accentColor = "#2563eb") {
  return `
    <div style="text-align: center; margin: 24px 0;">
      <a href="${url}" style="background-color: ${accentColor}; color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">
        ${label}
      </a>
    </div>
  `;
}

// -----------------------------------------------------------------------
// 1. Sign-up verification (new account OTP)
// -----------------------------------------------------------------------
export const sendSignupOtpEmail = async (toEmail, username, otpCode) => {
  const bodyHtml = `
    <p style="color: #555; font-size: 15px; line-height: 1.6;">
      Thanks for signing up, ${username || "there"}. Use the code below to verify your email and activate your account.
    </p>
    ${otpBlock(otpCode, "#2563eb")}
    <p style="color: #777; font-size: 13px;">This code expires in 10 minutes.</p>
  `;

  return transporter.sendMail({
    from: `"${APP_NAME}" <${process.env.MAIL_FROM}>`,
    to: toEmail,
    subject: `Verify your ${APP_NAME} account — your code inside`,
    html: baseTemplate({
      accentColor: "#2563eb",
      heading: `Welcome to ${APP_NAME}, ${username || "there"}!`,
      bodyHtml,
    }),
  });
};

// -----------------------------------------------------------------------
// 2. Email change verification (sent to the NEW email address)
// -----------------------------------------------------------------------
export const sendEmailChangeOtpEmail = async (toEmail, username, otpCode) => {
  const bodyHtml = `
    <p style="color: #555; font-size: 15px; line-height: 1.6;">
      Hi ${username || "there"}, we received a request to update the email address on your account to this one.
      Enter the code below to confirm the change.
    </p>
    ${otpBlock(otpCode, "#7c3aed")}
    <p style="color: #777; font-size: 13px;">This code expires in 10 minutes. Your account email will not change until it's entered.</p>
  `;

  return transporter.sendMail({
    from: `"${APP_NAME}" <${process.env.MAIL_FROM}>`,
    to: toEmail,
    subject: `Confirm your new email address for ${APP_NAME}`,
    html: baseTemplate({
      accentColor: "#7c3aed",
      heading: "Confirm your new email address",
      bodyHtml,
    }),
  });
};

// -----------------------------------------------------------------------
// 3. Forgot password (OTP-based reset)
// -----------------------------------------------------------------------
export const sendForgotPasswordOtpEmail = async (
  toEmail,
  username,
  otpCode,
) => {
  const bodyHtml = `
    <p style="color: #555; font-size: 15px; line-height: 1.6;">
      Hi ${username || "there"}, we received a request to reset your ${APP_NAME} password.
      Use the code below to continue. If you didn't request this, your password is still safe — just ignore this email.
    </p>
    ${otpBlock(otpCode, "#dc2626")}
    <p style="color: #777; font-size: 13px;">This code expires in 10 minutes.</p>
  `;

  return transporter.sendMail({
    from: `"${APP_NAME}" <${process.env.MAIL_FROM}>`,
    to: toEmail,
    subject: `Reset your ${APP_NAME} password`,
    html: baseTemplate({
      accentColor: "#dc2626",
      heading: "Reset your password",
      bodyHtml,
    }),
  });
};
