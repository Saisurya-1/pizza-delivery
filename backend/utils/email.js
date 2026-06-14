const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST, port: process.env.EMAIL_PORT, secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});
const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: `"PizzaCraft" <${process.env.EMAIL_USER}>`, to, subject, html });
    console.log(`Email sent to ${to}`);
  } catch (err) { console.error('Email error:', err.message); }
};
const verificationEmailTemplate = (name, url) => `<div style="font-family:Arial;max-width:600px;margin:auto"><div style="background:linear-gradient(135deg,#e63946,#f4a261);padding:30px;text-align:center;color:#fff"><h1>PizzaCraft - Verify Email</h1></div><div style="padding:30px"><h2>Hi ${name},</h2><p>Click below to verify your email:</p><a href="${url}" style="display:inline-block;background:#e63946;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold">Verify Email</a><p>Link expires in 24 hours.</p></div></div>`;
const resetPasswordTemplate = (name, url) => `<div style="font-family:Arial;max-width:600px;margin:auto"><div style="background:linear-gradient(135deg,#457b9d,#1d3557);padding:30px;text-align:center;color:#fff"><h1>Reset Password</h1></div><div style="padding:30px"><h2>Hi ${name},</h2><p>Click below to reset your password:</p><a href="${url}" style="display:inline-block;background:#457b9d;color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:bold">Reset Password</a><p>Link expires in 1 hour.</p></div></div>`;
const lowStockEmailTemplate = (items) => {
  const rows = items.map(i=>`<tr><td style="padding:10px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:10px;border-bottom:1px solid #eee">${i.category}</td><td style="padding:10px;border-bottom:1px solid #eee;color:#e63946;font-weight:bold">${i.stock}</td><td style="padding:10px;border-bottom:1px solid #eee">${i.threshold}</td></tr>`).join('');
  return `<div style="font-family:Arial;max-width:650px;margin:auto"><div style="background:linear-gradient(135deg,#e63946,#c1121f);padding:30px;text-align:center;color:#fff"><h1>Low Stock Alert</h1></div><div style="padding:30px"><p>These items are below threshold:</p><table style="width:100%;border-collapse:collapse"><thead><tr><th style="padding:12px;text-align:left;background:#f8f8f8">Item</th><th style="padding:12px;text-align:left;background:#f8f8f8">Category</th><th style="padding:12px;text-align:left;background:#f8f8f8">Stock</th><th style="padding:12px;text-align:left;background:#f8f8f8">Threshold</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
};
const orderStatusTemplate = (name, orderNumber, status) => `<div style="font-family:Arial;max-width:600px;margin:auto"><div style="background:linear-gradient(135deg,#2d6a4f,#40916c);padding:30px;text-align:center;color:#fff"><h1>Order Update</h1></div><div style="padding:30px"><h2>Hi ${name},</h2><p>Your order <strong>#${orderNumber}</strong> status: <strong style="color:#2d6a4f">${status}</strong></p></div></div>`;
module.exports = { sendEmail, verificationEmailTemplate, resetPasswordTemplate, lowStockEmailTemplate, orderStatusTemplate };
