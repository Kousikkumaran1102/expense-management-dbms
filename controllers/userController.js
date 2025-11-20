 

// const User = require("../models/userModel");

// // Register
// const registerController = async (req, res) => {
//   try {
//     const { name, email, password, uid } = req.body;

//     // Check if user already exists
//     let existingUser = await User.findOne({ where: { email } });
//     if (existingUser) {
//       return res.status(400).json({ success: false, message: "User already exists" });
//     }

//     // Create new user (password or uid)
//     const newUser = await User.create({
//       name,
//       email,
//       password: password || null,
//       uid: uid || null,
//     });

//     res.status(201).json({ success: true, user: newUser });
//   } catch (error) {
//     console.error("Register Error:", error);
//     res.status(400).json({ success: false, error: error.message });
//   }
// };

// // Login
// const loginController = async (req, res) => {
//   try {
//     const { email, password, uid } = req.body;

//     let user;

//     if (password) {
//       // Normal login
//       user = await User.findOne({ where: { email, password } });
//     } else if (uid) {
//       // Google login
//       user = await User.findOne({ where: { email, uid } });
//     }

//     if (!user) {
//       return res.status(404).json({ success: false, message: "User Not Found" });
//     }

//     res.status(200).json({ success: true, user });
//   } catch (error) {
//     console.error("Login Error:", error);
//     res.status(400).json({ success: false, error: error.message });
//   }
// };

// module.exports={loginController,registerController};


const User = require("../models/userModel");

// REGISTER
const registerController = async (req, res) => {
  try {
    const { name, email, password, uid } = req.body;

    let existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const newUser = await User.create({
      name,
      email,
      password: password || null,
      uid: uid || null,
    });

    res.status(201).json({ success: true, user: newUser });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(400).json({ success: false, error: error.message });
  }
};

// LOGIN (Supports normal + Google)
const loginController = async (req, res) => {
  try {
    const { email, password, uid, name } = req.body;

    let user;

    if (password) {
      // Normal login
      user = await User.findOne({ where: { email, password } });
    } else if (uid) {
      // Google login (check existing)
      user = await User.findOne({ where: { email } });

      // If user doesn’t exist → auto register
      if (!user) {
        user = await User.create({
          name,
          email,
          uid,
          password: null,
        });
      }
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(400).json({ success: false, error: error.message });
  }
};

module.exports = { loginController, registerController };
