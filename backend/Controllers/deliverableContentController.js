const DeliverableContentModel = require('../models/DeliverableContentModel');
const DeliverableModel = require('../models/DeliverableModel');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/deliverable-content';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Allow images, videos, and common document formats
  const allowedTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
    'video/mp4', 'video/avi', 'video/mov', 'video/wmv', 'video/flv',
    'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, videos, and documents are allowed.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  }
});

// Get all content for a deliverable
const getDeliverableContent = async (req, res) => {
  try {
    const { deliverableId } = req.params;
    
    const content = await DeliverableContentModel.find({ deliverable: deliverableId })
      .populate('uploadedBy', 'firstName lastName')
      .sort({ uploadDate: -1 });
    
    res.status(200).json(content);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Failed to fetch deliverable content' });
  }
};

// Upload content for a deliverable
const uploadDeliverableContent = async (req, res) => {
  try {
    upload.array('files', 10)(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      const { deliverableId } = req.params;
      const uploadedBy = req.body.uploadedBy; // This should come from auth middleware
      
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      const uploadedFiles = [];

      for (const file of req.files) {
        const fileType = getFileType(file.mimetype);
        let thumbnailPath = null;

        // Generate thumbnail for images and videos
        if (fileType === 'image' || fileType === 'video') {
          thumbnailPath = await generateThumbnail(file.path, fileType);
        }

        const contentFile = new DeliverableContentModel({
          deliverable: deliverableId,
          fileName: file.filename,
          originalFileName: file.originalname,
          fileType: fileType,
          fileSize: file.size,
          filePath: file.path,
          thumbnailPath: thumbnailPath,
          uploadedBy: uploadedBy
        });

        await contentFile.save();
        uploadedFiles.push(contentFile);
      }

      // Check if this is the first file for this deliverable
      const contentCount = await DeliverableContentModel.countDocuments({ deliverable: deliverableId });
      if (contentCount === uploadedFiles.length) { // means before this upload, there were 0 files
        await DeliverableModel.findByIdAndUpdate(
          deliverableId,
          { $set: { firstDeliveryDate: new Date() } }
        );
      }

      res.status(201).json({
        message: 'Files uploaded successfully',
        files: uploadedFiles
      });
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Failed to upload files' });
  }
};

// Update content status and client message
const updateContentStatus = async (req, res) => {
  try {
    const { contentId } = req.params;
    const { status, clientMessage } = req.body;

    const content = await DeliverableContentModel.findByIdAndUpdate(
      contentId,
      { 
        status,
        clientMessage,
        ...(status === 'Satisfied' && { 
          isSatisfied: true, 
          satisfiedDate: new Date() 
        })
      },
      { new: true }
    );

    res.status(200).json(content);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Failed to update content status' });
  }
};

// Download content file
const downloadContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    
    const content = await DeliverableContentModel.findById(contentId);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    if (!fs.existsSync(content.filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    res.download(content.filePath, content.originalFileName);
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Failed to download file' });
  }
};

// Delete content file
const deleteContent = async (req, res) => {
  try {
    const { contentId } = req.params;
    
    const content = await DeliverableContentModel.findById(contentId);
    if (!content) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Delete file from filesystem
    if (fs.existsSync(content.filePath)) {
      fs.unlinkSync(content.filePath);
    }
    if (content.thumbnailPath && fs.existsSync(content.thumbnailPath)) {
      fs.unlinkSync(content.thumbnailPath);
    }

    await DeliverableContentModel.findByIdAndDelete(contentId);
    
    res.status(200).json({ message: 'Content deleted successfully' });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: 'Failed to delete content' });
  }
};

// Helper function to determine file type
const getFileType = (mimetype) => {
  if (mimetype.startsWith('image/')) return 'image';
  if (mimetype.startsWith('video/')) return 'video';
  return 'document';
};

// Helper function to generate thumbnail (simplified without ffmpeg)
const generateThumbnail = async (filePath, fileType) => {
  try {
    const thumbnailDir = 'uploads/thumbnails';
    if (!fs.existsSync(thumbnailDir)) {
      fs.mkdirSync(thumbnailDir, { recursive: true });
    }

    const thumbnailPath = path.join(thumbnailDir, `thumb_${path.basename(filePath)}.jpg`);

    if (fileType === 'image') {
      // For images, we can use a simple copy as thumbnail
      fs.copyFileSync(filePath, thumbnailPath);
      return thumbnailPath;
    } else if (fileType === 'video') {
      // For videos, we'll create a placeholder thumbnail
      // In a real implementation, you might want to use a video thumbnail service
      // or implement a simple video thumbnail generation
      const placeholderPath = path.join(thumbnailDir, 'video_placeholder.jpg');
      
      // Create a simple placeholder if it doesn't exist
      if (!fs.existsSync(placeholderPath)) {
        // Create a simple text-based placeholder
        const placeholderContent = `
        <svg width="320" height="240" xmlns="http://www.w3.org/2000/svg">
          <rect width="100%" height="100%" fill="#f0f0f0"/>
          <text x="50%" y="50%" font-family="Arial" font-size="24" fill="#666" text-anchor="middle" dy=".3em">Video File</text>
        </svg>`;
        fs.writeFileSync(placeholderPath, placeholderContent);
      }
      
      // Copy the placeholder as thumbnail
      fs.copyFileSync(placeholderPath, thumbnailPath);
      return thumbnailPath;
    }

    return null;
  } catch (error) {
    console.log('Error generating thumbnail:', error);
    return null;
  }
};

module.exports = {
  getDeliverableContent,
  uploadDeliverableContent,
  updateContentStatus,
  downloadContent,
  deleteContent
}; 