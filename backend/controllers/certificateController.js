import { pool } from '../config/db.js';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const generateCertificate = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { studentId } = req.body; // No longer receiving studentName from frontend

        if (!studentId) {
            return res.status(400).json({ msg: "Student ID is required." });
        }

        // 1. FETCH REAL STUDENT NAME FROM DATABASE
        const [studentData] = await pool.query(`
            SELECT f_name, l_name FROM student WHERE student_id = ?
        `, [studentId]);

        if (studentData.length === 0) {
            return res.status(404).json({ msg: "Student not found in database." });
        }

        // Combine first and last name
        const dbStudentName = `${studentData[0].f_name} ${studentData[0].l_name}`;

        // 2. VERIFICATION: Check if all assignments are submitted
        const [totalAssignments] = await pool.query(`
            SELECT COUNT(*) as total FROM assignment a 
            JOIN module m ON a.module_id = m.module_id 
            WHERE m.course_id = ?
        `, [courseId]);

        const [completedAssignments] = await pool.query(`
            SELECT COUNT(*) as completed FROM submission s 
            JOIN assignment a ON s.assignment_id = a.assignment_id 
            JOIN module m ON a.module_id = m.module_id 
            WHERE m.course_id = ? AND s.student_id = ?
        `, [courseId, studentId]);

        const required = totalAssignments[0].total;
        const completed = completedAssignments[0].completed;

        // Block if not 100% complete
        if (required > 0 && completed < required) {
            return res.status(403).json({ 
                msg: `Course not complete. You have finished ${completed} out of ${required} assignments.` 
            });
        }

        // 3. PDF GENERATION
        const pdfDoc = await PDFDocument.create();
        
        // Load your blank PNG certificate
        const imagePath = path.join(__dirname, '../assets/certificate.png');
        const imageBytes = fs.readFileSync(imagePath);
        const pngImage = await pdfDoc.embedPng(imageBytes);
        
        // Make the PDF page the exact same size as your image
        const { width, height } = pngImage.scale(1);
        const page = pdfDoc.addPage([width, height]);

        // Draw the background image
        page.drawImage(pngImage, { x: 0, y: 0, width, height });

        // 4. DRAW DYNAMIC TEXT
        // Using an italic font to match the elegant style of certificates
        const font = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
        const fontSize = 46; 
        
        // Auto-center the text horizontally using the securely fetched dbStudentName
        const textWidth = font.widthOfTextAtSize(dbStudentName, fontSize);
        const xPosition = (width / 2) - (textWidth / 2);
        
        // In pdf-lib, Y=0 is the BOTTOM of the page. 
        // (height / 2) targets the middle. We subtract a bit to hit your specific blank line.
        const yPosition = (height / 2) - 20; 

        // Draw the name in a dark gold/brown color
        page.drawText(dbStudentName, {
            x: xPosition,
            y: yPosition,
            size: fontSize,
            font: font,
            color: rgb(0.7, 0.5, 0.1), 
        });

        // Save and send as a downloadable file
        const pdfBytes = await pdfDoc.save();
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Certificate_${courseId}.pdf`);
        res.send(Buffer.from(pdfBytes));

    } catch (error) {
        console.error("Certificate Generation Error:", error);
        res.status(500).json({ msg: "Server error generating certificate" });
    }
};