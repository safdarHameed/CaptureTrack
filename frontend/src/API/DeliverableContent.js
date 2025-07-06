import axios from 'axios';

const BASE_URL = process.env.REACT_APP_BASE_URL || 'http://localhost:5003';

// Get all content for a deliverable
export const getDeliverableContent = async (deliverableId) => {
  try {
    const response = await axios.get(`${BASE_URL}/deliverable-content/${deliverableId}`);
    return response.data;
  } catch (error) {
    console.log('Error fetching deliverable content:', error);
    throw error;
  }
};

// Upload content for a deliverable
export const uploadDeliverableContent = async (deliverableId, files, uploadedBy) => {
  try {
    const formData = new FormData();
    formData.append('uploadedBy', uploadedBy);
    
    files.forEach((file) => {
      formData.append('files', file);
    });

    const response = await axios.post(`${BASE_URL}/deliverable-content/${deliverableId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  } catch (error) {
    console.log('Error uploading deliverable content:', error);
    throw error;
  }
};

// Update content status and client message
export const updateContentStatus = async (contentId, status, clientMessage) => {
  try {
    const response = await axios.put(`${BASE_URL}/deliverable-content/${contentId}/status`, {
      status,
      clientMessage,
    });
    
    return response.data;
  } catch (error) {
    console.log('Error updating content status:', error);
    throw error;
  }
};

// Download content file
export const downloadContent = async (contentId, fileName) => {
  try {
    const response = await axios.get(`${BASE_URL}/deliverable-content/${contentId}/download`, {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    return true;
  } catch (error) {
    console.log('Error downloading content:', error);
    throw error;
  }
};

// Delete content file
export const deleteContent = async (contentId) => {
  try {
    const response = await axios.delete(`${BASE_URL}/deliverable-content/${contentId}`);
    return response.data;
  } catch (error) {
    console.log('Error deleting content:', error);
    throw error;
  }
}; 