import React, { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter, Button, Table, Form, FormGroup, Label, Input, Badge, Row, Col } from 'reactstrap';
import { getDeliverableContent, uploadDeliverableContent, updateContentStatus, downloadContent, deleteContent } from '../API/DeliverableContent';
import { incrementDeliverableRevision } from '../API/Deliverables';
import { useLoggedInUser } from '../config/zStore';
import { toast } from 'react-toastify';
import './ContentManagementModal.css';

const ContentManagementModal = ({ isOpen, toggle, deliverableId, deliverableName }) => {
  const [content, setContent] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editingContent, setEditingContent] = useState({});
  const [replacingFiles, setReplacingFiles] = useState({});
  const { userData } = useLoggedInUser();

  useEffect(() => {
    if (isOpen && deliverableId) {
      fetchContent();
    }
  }, [isOpen, deliverableId]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      const data = await getDeliverableContent(deliverableId);
      setContent(data);
    } catch (error) {
      toast.error('Failed to fetch content');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileSelectForRow = (event, contentId) => {
    const files = Array.from(event.target.files);
    if (files.length > 0) {
      setReplacingFiles(prev => ({
        ...prev,
        [contentId]: files[0] // Only take the first file for replacement
      }));
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.warning('Please select files to upload');
      return;
    }

    try {
      setUploading(true);
      await uploadDeliverableContent(deliverableId, selectedFiles, userData._id);
      toast.success('Files uploaded successfully');
      setSelectedFiles([]);
      fetchContent();
    } catch (error) {
      toast.error('Failed to upload files');
    } finally {
      setUploading(false);
    }
  };

  const handleReplaceFile = async (contentId) => {
    const file = replacingFiles[contentId];
    if (!file) {
      toast.warning('Please select a file to replace');
      return;
    }

    try {
      setUploading(true);
      // First delete the old file
      await deleteContent(contentId);
      
      // Then upload the new file
      await uploadDeliverableContent(deliverableId, [file], userData._id);
      
      // Increment the deliverable revision
      await incrementDeliverableRevision(deliverableId);
      
      toast.success('File replaced successfully and revision incremented');
      setReplacingFiles(prev => {
        const newState = { ...prev };
        delete newState[contentId];
        return newState;
      });
      fetchContent();
    } catch (error) {
      toast.error('Failed to replace file');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (contentItem) => {
    try {
      await downloadContent(contentItem._id, contentItem.originalFileName);
      toast.success('Download started');
    } catch (error) {
      toast.error('Failed to download file');
    }
  };

  const handleStatusUpdate = async (contentId, status) => {
    try {
      await updateContentStatus(contentId, status, '');
      
      // Increment the deliverable revision when status is updated
      await incrementDeliverableRevision(deliverableId);
      
      toast.success('Status updated successfully and revision incremented');
      fetchContent();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleSatisfied = async (contentId) => {
    try {
      await updateContentStatus(contentId, 'Satisfied', editingContent[contentId]?.clientMessage || '');
      toast.success('Marked as satisfied');
      fetchContent();
      setEditingContent({});
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleNeedChanges = async (contentId) => {
    const message = editingContent[contentId]?.clientMessage || '';
    if (!message.trim()) {
      toast.warning('Please enter a message before requesting changes');
      return;
    }
    
    try {
      await updateContentStatus(contentId, 'Pending Changes', message);
      toast.success('Changes requested successfully');
      fetchContent();
      setEditingContent({});
    } catch (error) {
      toast.error('Failed to request changes');
    }
  };

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎥';
      case 'document':
        return '📄';
      default:
        return '📁';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Updated':
        return <Badge color="success" className="px-3 py-2">{status}</Badge>;
      case 'Pending Changes':
        return <Badge color="warning" className="px-3 py-2">{status}</Badge>;
      case 'Satisfied':
        return <Badge color="info" className="px-3 py-2">{status}</Badge>;
      default:
        return <Badge color="secondary" className="px-3 py-2">{status}</Badge>;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const truncateFileName = (fileName) => {
    if (!fileName) return '';
    
    const lastDotIndex = fileName.lastIndexOf('.');
    if (lastDotIndex === -1) {
      // No extension
      return fileName.length > 6 ? fileName.substring(0, 6) + '...' : fileName;
    }
    
    const name = fileName.substring(0, lastDotIndex);
    const extension = fileName.substring(lastDotIndex);
    
    if (name.length > 6) {
      return name.substring(0, 6) + '...' + extension;
    }
    
    return fileName;
  };

  const isClient = userData.rollSelect === 'Client';

  return (
    <Modal isOpen={isOpen} toggle={toggle} size="xl" className="content-management-modal">
      <ModalHeader toggle={toggle} style={{ backgroundColor : '#666DFF', color : 'white'}} className=" text-white">
        <div className="d-flex align-items-center">
          <span className="me-2">📁</span>
          <span>Content Management - {deliverableName}</span>
        </div>
      </ModalHeader>
      <ModalBody className="p-4">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted">Loading content...</p>
          </div>
        ) : (
          <>
            {/* Upload Section - Hidden for clients */}
            {!isClient && (
              <div className="upload-section mb-4 p-4 bg-light rounded">
                <h6 className="mb-3 text-primary">
                  <span className="me-2">📤</span>
                  Upload New Content
                </h6>
                <Row>
                  <Col md={8}>
                    <Input
                      type="file"
                      multiple
                      onChange={handleFileSelect}
                      accept="image/*,video/*,.pdf,.doc,.docx"
                      className="form-control"
                    />
                  </Col>
                  <Col md={4}>
                    <Button
                      color="primary"
                      onClick={handleUpload}
                      disabled={uploading || selectedFiles.length === 0}
                      block
                      className="h-100"
                    >
                      {uploading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                          Uploading...
                        </>
                      ) : (
                        <>
                          <span className="me-2">⬆️</span>
                          Upload Files
                        </>
                      )}
                    </Button>
                  </Col>
                </Row>
                {selectedFiles.length > 0 && (
                  <div className="selected-files mt-3 p-2 bg-white rounded border">
                    <small className="text-muted">
                      <strong>Selected files:</strong> {selectedFiles.map(f => f.name).join(', ')}
                    </small>
                  </div>
                )}
              </div>
            )}

            {/* Content Table */}
            {content.length > 0 ? (
              <div className="content-table">
                <h6 className="mb-3 text-primary">
                  <span className="me-2">📋</span>
                  Uploaded Content
                </h6>
                <div className="table-responsive">
                  <Table bordered className="table-hover">
                    <thead className="table-dark">
                      <tr className=''>
                        <th className="text-center pt-3">File</th>
                        <th className="text-center">Type</th>
                        <th className="text-center">Size</th>
                        <th className="text-center">Upload Date</th>
                        <th className="text-center">Status</th>
                        <th className="text-center">Client Message</th>
                        {!isClient && <th className="text-center">Replace File</th>}
                        <th className="text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {content.map((item) => (
                        <tr key={item._id} className="align-middle">
                          <td>
                            <div className="file-info d-flex align-items-center">
                              <span className="file-icon me-2 fs-4">{getFileIcon(item.fileType)}</span>
                              <div>
                                <div className="file-name fw-bold" title={item.originalFileName}>
                                  {truncateFileName(item.originalFileName)}
                                </div>
                                {/* <small className="text-muted">Full name on hover</small> */}
                              </div>
                            </div>
                          </td>
                          <td className="text-center">
                            <Badge color="secondary" className="px-3 py-2">
                              {item.fileType.toUpperCase()}
                            </Badge>
                          </td>
                          <td className="text-center">
                            <span className="fw-medium">{formatFileSize(item.fileSize)}</span>
                          </td>
                          <td className="text-center">
                            <span className="text-muted">
                              {new Date(item.uploadDate).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="text-center">
                            {getStatusBadge(item.status)}
                          </td>
                          <td>
                            {isClient ? (
                              // For clients: Always editable message input
                              <Input
                                type="textarea"
                                value={editingContent[item._id]?.clientMessage ?? item.clientMessage ?? ''}
                                onChange={(e) => setEditingContent(prev => ({
                                  ...prev,
                                  [item._id]: { ...prev[item._id], clientMessage: e.target.value }
                                }))}
                                placeholder="Enter your feedback or changes needed..."
                                rows={3}
                                className="form-control"
                              />
                            ) : (
                              // For editors/managers: Read-only client message
                              <div className="p-2 bg-light rounded">
                                <span className="text-muted">
                                  {item.clientMessage || 'No message'}
                                </span>
                              </div>
                            )}
                          </td>
                          {!isClient && (
                            <td className="text-center">
                              {item.status === 'Satisfied' ? (
                                <span className="text-muted fw-bold">🔒 Locked</span>
                              ) : (
                                <div className="d-flex flex-column gap-2">
                                  <Input
                                    type="file"
                                    onChange={(e) => handleFileSelectForRow(e, item._id)}
                                    accept="image/*,video/*,.pdf,.doc,.docx"
                                    disabled={uploading}
                                    className="form-control-sm"
                                  />
                                  {replacingFiles[item._id] && (
                                    <Button
                                      size="sm"
                                      color="primary"
                                      onClick={() => handleReplaceFile(item._id)}
                                      disabled={uploading}
                                      className="w-100"
                                    >
                                      {uploading ? (
                                        <>
                                          <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                                          Replacing...
                                        </>
                                      ) : (
                                        <>
                                          <span className="me-1">🔄</span>
                                          Replace
                                        </>
                                      )}
                                    </Button>
                                  )}
                                </div>
                              )}
                            </td>
                          )}
                          <td>
                            <div className="action-buttons d-flex flex-column gap-2">
                              <Button
                                size="sm"
                                color="info"
                                onClick={() => handleDownload(item)}
                                className="w-100"
                              >
                                <span className="me-1">⬇️</span>
                                Download
                              </Button>
                              
                              {isClient ? (
                                // Client actions
                                <div className="d-flex gap-1">
                                  <Button
                                    size="sm"
                                    color="warning"
                                    onClick={() => handleNeedChanges(item._id)}
                                    disabled={!editingContent[item._id]?.clientMessage?.trim()}
                                    className="flex-fill"
                                  >
                                    <span className="me-1">⚠️</span>
                                    Need Changes
                                  </Button>
                                  <Button
                                    size="sm"
                                    color="success"
                                    onClick={() => handleSatisfied(item._id)}
                                    disabled={item.status === 'Satisfied'}
                                    className="flex-fill"
                                  >
                                    <span className="me-1">✅</span>
                                    Satisfied
                                  </Button>
                                </div>
                              ) : (
                                // Editor/Manager actions
                                <Button
                                  size="sm"
                                  color="success"
                                  onClick={() => handleStatusUpdate(item._id, 'Updated')}
                                  disabled={item.status === 'Satisfied'}
                                  className="w-100"
                                >
                                  <span className="me-1">🔄</span>
                                  Updated
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </div>
            ) : (
              <div className="text-center py-5">
                <div className="text-muted">
                  <span className="fs-1">📁</span>
                  <p className="mt-3">
                    {isClient ? 'No content available yet.' : 'No content uploaded yet. Upload files to get started.'}
                  </p>
                </div>
              </div>
            )}
          </>
        )}
      </ModalBody>
      <ModalFooter className="bg-light">
        <Button color="secondary" onClick={toggle} className="px-4">
          <span className="me-2">✖️</span>
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default ContentManagementModal; 