
const express = require("express");
const LogInCollection = require("../model/Empmodel"); // Import user model
const path = require("path");

const router = express.Router();

// ✅ Serve login page
router.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "login.html"));
});

// ✅ Handle login request
router.post("/", async (req, res) => {
    try {
        console.log("🟢 Received login request");  
        console.log("Request Body:", req.body);    

        const { email, password } = req.body;

        if (!email || !password) {
            console.log("🔴 Missing email or password");
            return res.status(400).json({ success: false, message: "Email and password are required" });
        }

        // 🔹 Find user by email
        const user = await LogInCollection.findOne({ email });
        console.log("🔍 User Found:", user);  

        if (!user) {
            console.log("🔴 User not found in DB");
            return res.status(401).json({ success: false, message: "User not found. Please sign up first." });

        }
        if (password !== user.pwd) {
            return res.status(401).json({ success: false, message: "Incorrect password" });
        }

        console.log("✅ Login successful!");
        res.cookie("userEmail", email, { httpOnly: true, sameSite: "lax", secure: false });

        return res.json({ success: true, message: "Login successful", redirectUrl: "/login/main" });
        //console.log("Stored Password in DB:", user.pwd); // Check if the password exists in DB

    } catch (e) {
        console.error("🔥 Server Error:", e); 
        res.status(500).json({ message: "Server error", error: e.message });
    }
});

// ✅ Serve main.html
router.get("/main", (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "main.html"));
});


// ✅ Fetch user details using query parameter (email)
router.get("/getuserdetails", async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;  // ✅ Get email from cookies
        console.log("🔍 Fetching details for:", userEmail);

        if (!userEmail) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const user = await LogInCollection.findOne({ email: userEmail });
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            user: {
                username: user.username,
                email: user.email,
                occupation: user.occupation,
                password: user.pwd,  // Avoid sending password in production
            },
        });
    } catch (error) {
        console.error("❌ Error fetching user details:", error);
        res.status(500).json({ success: false, message: "Server error" });
    }
});

router.post("/profile/update", async (req, res) => {
    try {
        const { username, email, occupation, password } = req.body; // Include any fields you took during sign-up

        const updatedUser = await LogInCollection.findOneAndUpdate(
            { email },
            { username, occupation, pwd: password },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        console.log("✅ Profile updated successfully", updatedUser);
        res.json({ message: "Profile updated successfully", user: updatedUser });

    } catch (error) {
        console.error("❌ Error updating profile:", error);
        res.status(500).json({ message: "Error updating profile", error: error.message });
    }
});

module.exports = router;

