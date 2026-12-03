
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import User from "./models/Users.js";
import bcrypt from "bcrypt";

dotenv.config();


const app = express();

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
            password: hashedPassword
        });

        await newUser.save();

        res.json({
            message: "User Registered Successfully"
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
            return res.json({
                message: "User Not Found"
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

        res.json({
            message: "Login Successfully",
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

app.get("/", async (req, res) => {
    try {
        const users = await User.find();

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

app.put("/update", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { name,email,password },
            { new: true }
        );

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
app.delete("/delete", async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.params.id);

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
