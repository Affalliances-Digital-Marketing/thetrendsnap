const nodemailer = require("nodemailer");

// MAIL_HOST is the SMTP server's hostname (smtp.gmail.com for Gmail), never an
// email address. Without host, user and password, mail is off and sendMail
// logs and returns instead of failing.
const { MAIL_HOST = "", MAIL_USER, MAIL_PASS } = process.env;
const configured = Boolean(MAIL_HOST && MAIL_USER && MAIL_PASS) && !MAIL_HOST.includes("@");
if (!configured) {
  console.log("ℹ️  Mail off: MAIL_HOST (an SMTP hostname), MAIL_USER and MAIL_PASS must all be set");
}

const transporter =
  configured &&
  nodemailer.createTransport({
    host: MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    secure: false, // STARTTLS on 587
    auth: {
      user: MAIL_USER,
      pass: MAIL_PASS
    }
  });

exports.sendMail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.log(`ℹ️  Mail off, not sent: "${subject}"`);
    return;
  }
  await transporter.sendMail({
    from: `"News AI" <${process.env.MAIL_USER}>`,
    to,
    subject,
    html
  });
};
