import axiosInstance from './axiosInstance';

export const getAllStudents = async () => {
  try {
    const response = await axiosInstance.get('/admin/students');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.msg || 'Failed to fetch students');
  }
};

export const getAllInstructors = async () => {
  try {
    const response = await axiosInstance.get('/admin/instructors');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.msg || 'Failed to fetch instructors');
  }
};

export const getAllCourses = async () => {
  try {
    const response = await axiosInstance.get('/admin/courses');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.msg || 'Failed to fetch courses');
  }
};

export const deleteUser = async (role, id) => {
  try {
    const response = await axiosInstance.delete(`/admin/users/${role}/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.msg || `Failed to delete ${role}`);
  }
};