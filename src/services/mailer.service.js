const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: process.env.MAIL_PORT,
  secure: false,
  auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS }
});

async function sendOTP(email, code){
  const info = await transporter.sendMail({
    from: process.env.MAIL_USER,
    to: email,
    subject: 'Your OTP code',
    text: `Your OTP code is ${code}`
  });
  return info;
}
module.exports = { sendOTP };
