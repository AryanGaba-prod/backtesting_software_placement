// utils/emailService.js
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '465'),
  secure: true, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS, // Your App Password
  },
});

export const sendOtpEmail = async (toEmail, username, otpCode) => {
  const mailOptions = {
    from: `"Backtesting Simulator" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: "Verify Your Registration - 6 Digit Verification Code",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #333;">Welcome aboard, ${username ? username : "User"}!</h2>
        <p style="color: #555; font-size: 16px;">Thank you for registering. Please use the following 6-digit verification code to complete your registration process:</p>
        <div style="background-color: #f4f4f9; padding: 15px; text-align: center; border-radius: 6px; margin: 20px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #2563eb;">${otpCode}</span>
        </div>
        <p style="color: #777; font-size: 14px;">This token is valid for 10 minutes. If you did not request this code, you can safely ignore this email.</p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};