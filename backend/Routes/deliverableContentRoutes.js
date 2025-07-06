const express = require('express');
const router = express.Router();
const deliverableContentController = require('../Controllers/deliverableContentController');

// Get all content for a deliverable
router.get('/:deliverableId', deliverableContentController.getDeliverableContent);

// Upload content for a deliverable
router.post('/:deliverableId/upload', deliverableContentController.uploadDeliverableContent);

// Update content status and client message
router.put('/:contentId/status', deliverableContentController.updateContentStatus);

// Download content file
router.get('/:contentId/download', deliverableContentController.downloadContent);

// Delete content file
router.delete('/:contentId', deliverableContentController.deleteContent);

module.exports = router; 