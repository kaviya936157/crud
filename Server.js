
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import User from "./models/Users.js";
import bcrypt from "bcrypt";
import nodemailer from "nodemailer";
import OTP from "./models/OTP.js";
import jwt from "jsonwebtoken";
dotenv.config();
const app = express();
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

app.use(cors());
app.use(express.json());
app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.json({
                message: "Email Already Exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            isVerified: false
        });

        await newUser.save();
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const hashedOTP = await bcrypt.hash(otp, 10);
        await OTP.create({
            email,
            otp: hashedOTP,
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });
        console.log("OTP Saved for Email:", email);
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Email Verification OTP",
            text: `Your OTP is ${otp}. It is valid for 5 minutes.`
        });
        res.json({
            message: "OTP sent successfully. Please verify your email."
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (!existingUser) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }
        if (!existingUser.isVerified) {
            return res.json({
                message: "Please verify your email first"
            });
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            existingUser.password
        );

        if (!isPasswordMatch) {
            return res.json({
                message: "Invalid Password"
            });
        }
        const token = jwt.sign(
            { id: existingUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login Successfully",
            token: token,
            user: {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email
            }
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Token Not Found"
        });
    }

    const token = authHeader.split(" ")[1];
    console.log("Token:", token);
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;
        console.log("Decoded User:", decoded);

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or Expired Token"
        });
    }
};
app.get("/profile", authMiddleware, async (req, res) => {
    try {
        const users = await User.findById(req.user.id).select("-password");
        res.json({
            message: "Users Fetched Successfully",
            users: users
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});
app.post("/verifyOTP", async (req, res) => {
    try {
        const { email, otp } = req.body;

        console.log("Received Email:", email);
        console.log("Received OTP:", otp);

        const savedOTP = await OTP.findOne({ email });

        console.log("Saved OTP:", savedOTP);

        if (!savedOTP) {
            return res.json({
                message: "OTP Not Found"
            });
        }
        if (savedOTP.expiresAt < new Date()) {
            await OTP.deleteOne({ email });

            return res.json({
                message: "OTP Expired"
            });
        }

        const isMatch = await bcrypt.compare(
            otp,
            savedOTP.otp
        );

        if (!isMatch) {
            return res.json({
                message: "Invalid OTP"
            });
        }


        const verifiedUser = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        );
        console.log("Verified User:", verifiedUser);

        if (!verifiedUser) {
            return res.json({
                message: "User Not Found"
            });
        }
        await OTP.deleteOne({ email });

        return res.json({
            message: "Email Verified Successfully"
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});

app.put("/update", authMiddleware, async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const id = req.user.id;
        console.log("User ID:", id);
        const updateData = {
            name,
            email
        };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }
        const updatedUser = await User.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User Not Found"
            });
        }

        res.json({
            message: "User Updated Successfully",
            user: updatedUser
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});
app.delete("/delete", authMiddleware, async (req, res) => {
    try {
        const id = req.user.id;
        const deletedUser = await User.findByIdAndDelete(id);

        if (!deletedUser) {
            return res.json({
                message: "User Not Found"
            });
        }

        res.json({
            message: "User Deleted Successfully",
            user: deletedUser
        });

    } catch (error) {
        res.json({
            message: error.message
        });
    }
});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });
