import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js";
import {sendOtpEmail} from "../config/mailer.js"

const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

export const signupService = async ({ fullName, email, password }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser && !existingUser.isVerified) {
    
    const otp = generateOtp();
    const otpExpiry = Date.now() + 5 * 60 * 1000;

    existingUser.fullName = fullName;
    existingUser.password = await bcrypt.hash(password, 10);
    existingUser.otp = otp;
    existingUser.otpExpiry = otpExpiry;

    await existingUser.save();

    await sendOtpEmail(email,otp)

    return existingUser;
  }


  if (existingUser) {
    throw new Error("Email already exists");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const otp = generateOtp();
  const otpExpiry = Date.now() + 5 * 60 * 1000;



  const newUser = await User.create({
    fullName,
    email,
    password: hashedPassword,
    otp,
    otpExpiry,
    isVerified: false,
  });

  await sendOtpEmail(email, otp);

  return newUser;
};

export const loginService = async ({ email, password }) => {
    const user = await User.findOne({ email });
  
    if (!user) {
      throw new Error("Invalid credentials");
    }
  
    const isMatch = await bcrypt.compare(password, user.password);
  
    if (!isMatch) {
      throw new Error("Invalid credentials");
    }
    if(!user.isVerified){
        throw new Error("User not verified");
    }
    return user;
  };

export const updateProfileService = async (userId, profilePic,name,removeImage) => {
  const user = await User.findById(userId);

  if (!user) throw new Error("User not found")

  if(name!==undefined) user.fullName = name

  if (removeImage) user.profilePic = null
  else if(profilePic){
  const uploadResponse = await cloudinary.uploader.upload(profilePic);
  user.profilePic = uploadResponse.secure_url
  }
  await user.save()

  return {
    _id:user._id,
    fullName:user.fullName,
    email:user.email,
    profilePic:user.profilePic,
  };
};

export const requestEmailChangeService = async (userId, newEmail) => {
  const normalizedEmail = newEmail.toLowerCase().trim();

  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  if (normalizedEmail === user.email) {
    throw new Error("This is already your current email");
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) throw new Error("Email already in use");

  const otp = generateOtp();
  const otpExpiry = Date.now() + 5 * 60 * 1000;

  user.pendingEmail = normalizedEmail;
  user.otp = otp;
  user.otpExpiry = otpExpiry;

  await user.save();

  await sendOtpEmail(normalizedEmail, otp);

  return { message: "OTP sent to new email" };
};

export const verifyEmailChangeService = async (userId, otp) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  if (!user.pendingEmail) throw new Error("No email change requested");

  if (user.otp !== otp) throw new Error("Invalid OTP");

  if (user.otpExpiry < Date.now()) throw new Error("OTP expired");

  user.email = user.pendingEmail;
  user.pendingEmail = null;
  user.otp = null;
  user.otpExpiry = null;

  await user.save();

  return {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    profilePic: user.profilePic,
  };
};

export const verifyOtpService = async ({ email, otp }) => {
    const user = await User.findOne({ email });
  
    if (!user) {
      throw new Error("User not found");
    }
  
    if (user.otp !== otp) {
      throw new Error("Invalid OTP");
    }
  
    if (user.otpExpiry < Date.now()) {
      throw new Error("OTP expired");
    }
  
    user.isVerified = true;
    user.otp = null;
    user.otpExpiry = null;
  
    await user.save();
  
    return user;
  };