import * as AuthModel from '../models/authModel.js';
import { hashPassword, comparePassword } from '../utils/hashPassword.js';
import { generateToken } from '../utils/generateToken.js';
import { sendOTP } from '../utils/sendEmail.js';

export const register = async (req, res) => {
  const { role, user_name, password, email, f_name, l_name, phone_no } = req.body;

  try {
    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({ msg: 'Invalid role' });
    }

    let exists;
    if (role === 'admin') {
      exists = await AuthModel.checkAdminExists(email);
    } else {
      exists = await AuthModel.checkUserExists(role, email);
    }

    if (exists) return res.status(400).json({ msg: 'Email already registered' });

    const hashed = await hashPassword(password);
    
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otp_expires_at = new Date(Date.now() + 10 * 60000);

    if (role === 'admin') {
      await AuthModel.registerAdmin(user_name, hashed, email, otp, otp_expires_at);
    } else {
      await AuthModel.registerUser(role, user_name, hashed, email, phone_no, f_name, l_name, otp, otp_expires_at);
    }

    await sendOTP(email, otp);

    res.status(201).json({
      msg: `${role} registered successfully. Please check your email for the verification code.`,
      email: email,
      role: role
    });

  } catch (err) {
    // 🚨 THIS WILL PRINT THE EXACT ISSUE TO YOUR VS CODE TERMINAL 🚨
    console.error("🚨 REAL REGISTRATION ERROR:", err);
    
    res.status(500).json({ msg: 'Registration failed', error: err.message });
  }
};

export const verifyEmailOTP = async (req, res) => {
  const { role, email, otp } = req.body;

  try {
    const user = await AuthModel.verifyOTPModel(role, email, otp);
    
    if (!user) {
      return res.status(400).json({ msg: 'Invalid or expired verification code.' });
    }

    await AuthModel.markUserVerified(role, email);
    res.status(200).json({ msg: 'Email verified successfully! You can now log in.' });
  } catch (error) {
    console.error("🚨 REAL VERIFICATION ERROR:", error);
    res.status(500).json({ msg: 'Verification failed', error: error.message });
  }
};

export const login = async (req, res) => {
  const { role, email, password } = req.body;

  try {
    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({ msg: 'Invalid role' });
    }

    let user;
    if (role === 'admin') {
      user = await AuthModel.fetchAdminByEmail(email);
    } else {
      user = await AuthModel.fetchUserByEmail(role, email);
    }

    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (!user.is_verified) {
      return res.status(403).json({ msg: 'Please verify your email before logging in. If you lost your code, please register again.' });
    }

    const isValid = await comparePassword(password, user.password);
    if (!isValid) return res.status(401).json({ msg: 'Invalid credentials' });

    const token = generateToken({ id: user.admin_id || user[`${role}_id`], role });
    res.status(200).json({ token, user });

  } catch (err) {
    console.error("🚨 REAL LOGIN ERROR:", err);
    res.status(500).json({ msg: 'Login failed', error: err.message });
  }
};