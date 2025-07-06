const mongoose = require('mongoose');

const deliverableContentSchema = mongoose.Schema({
  deliverable: {
    type: mongoose.Types.ObjectId,
    ref: 'Deliverable',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  originalFileName: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    required: true // 'image', 'video', 'document', etc.
  },
  fileSize: {
    type: Number,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  thumbnailPath: {
    type: String,
    default: null
  },
  uploadDate: {
    type: Date,
    default: Date.now
  },
  uploadedBy: {
    type: mongoose.Types.ObjectId,
    ref: 'user',
    required: true
  },
  clientMessage: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending Changes', 'Updated', 'Satisfied'],
    default: 'Updated'
  },
  isSatisfied: {
    type: Boolean,
    default: false
  },
  satisfiedDate: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

const DeliverableContentModel = mongoose.model('DeliverableContent', deliverableContentSchema);
module.exports = DeliverableContentModel; 