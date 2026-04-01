import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

export const sendOTP = async (userEmail, otpCode) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: userEmail,
      subject: 'Verify Your Account - Learning Management System',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
          <h2 style="color: #333; text-align: center;">Welcome to the Platform!</h2>
          <p style="color: #555; font-size: 16px;">Please use the following 6-digit code to verify your email address and activate your account. This code is valid for 10 minutes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <h1 style="color: #0d6efd; letter-spacing: 5px; background-color: #f8f9fa; padding: 15px; border-radius: 8px; display: inline-block;">${otpCode}</h1>
          </div>
          <p style="color: #999; font-size: 12px; text-align: center;">If you didn't request this, please ignore this email.</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`OTP successfully sent to ${userEmail}`);
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error('Failed to send verification email');
  }
};