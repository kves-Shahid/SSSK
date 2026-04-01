import { pool } from '../config/db.js';

// Create a new pending transaction
export const createPendingPayment = async (student_id, course_id, transaction_id, amount) => {
  const [result] = await pool.query(
    `INSERT INTO payments (student_id, course_id, transaction_id, amount, status) 
     VALUES (?, ?, ?, ?, 'PENDING')`,
    [student_id, course_id, transaction_id, amount]
  );
  return result.insertId;
};

// Update the transaction status (SUCCESS or FAILED)
export const updatePaymentStatus = async (transaction_id, status) => {
  const [result] = await pool.query(
    `UPDATE payments SET status = ? WHERE transaction_id = ?`,
    [status, transaction_id]
  );
  return result.affectedRows > 0; 
};

// Fetch a payment to verify it before confirming
export const getPaymentByTransactionId = async (transaction_id) => {
  const [rows] = await pool.query(
    `SELECT * FROM payments WHERE transaction_id = ?`,
    [transaction_id]
  );
  return rows[0] || null;
};