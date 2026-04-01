import { pool } from '../config/db.js';

export const checkUserExists = async (role, email) => {
  const table = role === 'student' ? 'student' : 'instructor';
  const [rows] = await pool.query(`SELECT 1 FROM ${table} WHERE email = ?`, [email]);
  return rows.length > 0;
};

export const checkAdminExists = async (email) => {
  const [rows] = await pool.query(`SELECT 1 FROM admin WHERE email = ?`, [email]);
  return rows.length > 0;
};


export const registerUser = async (role, user_name, password, email, phone_no, f_name, l_name, otp_code, otp_expires_at) => {
  if (role === 'student') {
    await pool.query(
      `INSERT INTO student (user_name, password, email, phone_no, f_name, l_name, otp_code, otp_expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_name, password, email, phone_no, f_name, l_name, otp_code, otp_expires_at]
    );
  } else if (role === 'instructor') {
    const full_name = `${f_name} ${l_name}`;
    await pool.query(
      `INSERT INTO instructor (user_name, password, email, full_name, otp_code, otp_expires_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_name, password, email, full_name, otp_code, otp_expires_at]
    );
  }
};


export const registerAdmin = async (user_name, password, email, otp_code, otp_expires_at) => {
  await pool.query(
    `INSERT INTO admin (user_name, password, email, otp_code, otp_expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    [user_name, password, email, otp_code, otp_expires_at]
  );
};

export const fetchUserByEmail = async (role, email) => {
  const table = role === 'student' ? 'student' : 'instructor';
  const [rows] = await pool.query(`SELECT * FROM ${table} WHERE email = ?`, [email]);
  return rows[0] || null;
};

export const fetchAdminByEmail = async (email) => {
  const [rows] = await pool.query(`SELECT * FROM admin WHERE email = ?`, [email]);
  return rows[0] || null;
};


export const verifyOTPModel = async (role, email, otp) => {
  const table = role === 'admin' ? 'admin' : (role === 'student' ? 'student' : 'instructor');
  const [rows] = await pool.query(
    `SELECT * FROM ${table} WHERE email = ? AND otp_code = ? AND otp_expires_at > NOW()`,
    [email, otp]
  );
  return rows[0] || null;
};


export const markUserVerified = async (role, email) => {
  const table = role === 'admin' ? 'admin' : (role === 'student' ? 'student' : 'instructor');
  await pool.query(
    `UPDATE ${table} SET is_verified = TRUE, otp_code = NULL, otp_expires_at = NULL WHERE email = ?`,
    [email]
  );
};