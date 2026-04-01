import axios from 'axios';

export const downloadCertificate = async (courseId, studentId, studentName) => {
    try {
        const response = await axios.post(
            `http://localhost:8000/api/certificates/${courseId}`, 
            { studentId, studentName },
            { responseType: 'blob' } // CRITICAL: Tells Axios we are receiving a file, not JSON
        );
        return response.data;
    } catch (error) {
        // Axios handles blob errors weirdly, so we have to convert it back to text to read the error message
        if (error.response && error.response.data instanceof Blob) {
            const text = await error.response.data.text();
            const errorObj = JSON.parse(text);
            throw new Error(errorObj.msg);
        }
        throw new Error("Failed to download certificate.");
    }
};