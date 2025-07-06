const cron = require('node-cron');
const DeliverableModel = require('../models/DeliverableModel');
const UserModel = require('../models/userSchema');
const ClientModel = require('../models/ClientModel');
const nodemailer = require('nodemailer');
const dayjs = require('dayjs');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'capturetrack.mail@gmail.com',
    pass: 'yyjm fjye aslu rjcj',
  },
});

async function sendDeadlineReminder(deliverable, editor, client) {
  if (!editor?.email) return;
  const mailOptions = {
    to: editor.email,
    subject: `Deliverable Deadline Reminder: ${deliverable.deliverableName}`,
    html: `
      <p>Hello ${editor.firstName},</p>
      <p>This is a reminder that <b>today is the last date</b> for the deliverable:</p>
      <ul>
        <li><b>Deliverable:</b> ${deliverable.deliverableName}</li>
        <li><b>Client:</b> ${client.brideName || ''} weds ${client.groomName || ''}</li>
      </ul>
      <p>Please ensure the deliverable is completed on time.</p>
      <p>Best regards,<br/>Capture Track Team</p>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`Deadline reminder sent to ${editor.email} for deliverable ${deliverable.deliverableName}`);
  } catch (err) {
    console.error(`Error sending deadline reminder to ${editor.email}:`, err);
  }
}

module.exports.applyDeadlineReminderSchedule = () => {
  console.log('Deadline reminder schedule applied');
  cron.schedule('0 0 * * *', async () => { // Runs every day at midnight
    try {
      const today = dayjs().startOf('day');
      const tomorrow = today.add(1, 'day');
      // Find deliverables with companyDeadline today and status Yet to Start or In Progress
      const deliverables = await DeliverableModel.find({
        companyDeadline: { $gte: today.toDate(), $lt: tomorrow.toDate() },
        status: { $in: ['Yet to Start', 'In Progress'] },
        editor: { $ne: null },
      }).populate('editor').populate('client');
      for (const deliverable of deliverables) {
        const editor = deliverable.editor;
        const client = deliverable.client;
        if (editor && client) {
          await sendDeadlineReminder(deliverable, editor, client);
        }
      }
    } catch (err) {
      console.error('Error in deadline reminder schedule:', err);
    }
  });
}; 