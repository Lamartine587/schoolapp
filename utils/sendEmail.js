const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Create transporter
  const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
      user: process.env.EMAIL_USERNAME,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  // Define email options
  const mailOptions = {
    from: 'Jipange App <noreply@learnke.com>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    // html: options.html (you can add HTML version later)
  };

  // Send email
  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;