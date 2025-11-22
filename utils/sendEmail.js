// utils/sendEmail.js
const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: 'Jipange Learn <noreply@jipangelearn.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html // Add this line for HTML emails
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;