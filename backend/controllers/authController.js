const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendEmail, verificationEmailTemplate, resetPasswordTemplate } = require('../utils/email');
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name||!email||!password) return res.status(400).json({ success:false, message:'Fill all fields' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success:false, message:'Email already registered' });
    const user = await User.create({ name, email, password, role: role||'user' });
    const rawToken = user.getEmailVerificationToken();
    await user.save({ validateBeforeSave:false });
    const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
    await sendEmail({ to:email, subject:'PizzaCraft - Verify Email', html:verificationEmailTemplate(name, verifyUrl) });
    res.status(201).json({ success:true, message:'Registration successful! Check your email to verify.' });
  } catch(err) { console.error(err); res.status(500).json({ success:false, message:'Server error' }); }
};
const verifyEmail = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ emailVerificationToken:hashedToken, emailVerificationExpires:{ $gt:Date.now() } });
    if (!user) return res.status(400).json({ success:false, message:'Invalid or expired link' });
    user.isVerified = true; user.emailVerificationToken = undefined; user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave:false });
    res.json({ success:true, message:'Email verified! You can now log in.' });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email||!password) return res.status(400).json({ success:false, message:'Provide email and password' });
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success:false, message:'Invalid credentials' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success:false, message:'Invalid credentials' });
    if (!user.isVerified) return res.status(401).json({ success:false, message:'Please verify your email first' });
    const token = generateToken(user._id);
    res.json({ success:true, token, user:{ _id:user._id, name:user.name, email:user.email, role:user.role } });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success:false, message:'No account with that email' });
    const rawToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave:false });
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    await sendEmail({ to:email, subject:'PizzaCraft - Reset Password', html:resetPasswordTemplate(user.name, resetUrl) });
    res.json({ success:true, message:'Password reset email sent!' });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const resetPassword = async (req, res) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({ resetPasswordToken:hashedToken, resetPasswordExpires:{ $gt:Date.now() } });
    if (!user) return res.status(400).json({ success:false, message:'Invalid or expired link' });
    const { password } = req.body;
    if (!password||password.length<6) return res.status(400).json({ success:false, message:'Min 6 characters' });
    user.password = password; user.resetPasswordToken = undefined; user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ success:true, message:'Password reset successfully!' });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ success:true, user });
  } catch(err) { res.status(500).json({ success:false, message:'Server error' }); }
};
module.exports = { register, verifyEmail, login, forgotPassword, resetPassword, getMe };
