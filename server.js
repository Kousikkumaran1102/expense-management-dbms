// // Firebase Admin
// const admin = require("./firebaseAdmin");

// // Middleware to verify Firebase ID token
// function verifyFirebaseToken(req, res, next) {
//   const authHeader = req.headers.authorization;
//   if (!authHeader || !authHeader.startsWith("Bearer ")) {
//     return res.status(401).json({ message: "No token provided" });
//   }
//   const idToken = authHeader.split("Bearer ")[1];
//   admin
//     .auth()
//     .verifyIdToken(idToken)
//     .then((decodedToken) => {
//       req.user = decodedToken;
//       next();
//     })
//     .catch((error) => {
//       return res.status(401).json({ message: "Invalid token", error });
//     });
// }
// const express = require("express");
// const cors = require("cors");
// const morgan = require("morgan");
// const dotenv = require("dotenv");
// const colors = require("colors");
// const connectDb = require("./config/connectDb");
// // config dot env file
// dotenv.config();

// //database call
// connectDb();

// //rest object
// const app = express();

// //middlewares
// app.use(morgan("dev"));
// app.use(express.json());
// app.use(cors());

// //routes
// app.use("/api/v1/users", require("./routes/userRoute"));

// //port
// const PORT = 8080 || process.env.PORT;

// //listen server
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


// Firebase Admin
const admin = require("./firebaseAdmin");

// Middleware to verify Firebase ID token
function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }
  const idToken = authHeader.split("Bearer ")[1];
  admin
    .auth()
    .verifyIdToken(idToken)
    .then((decodedToken) => {
      req.user = decodedToken;
      next();
    })
    .catch((error) => {
      return res.status(401).json({ message: "Invalid token", error });
    });
};

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const colors = require("colors");

// Sequelize MySQL connection
const sequelize = require("./config/connectDb");

// Config dotenv
dotenv.config();

// Initialize database
sequelize
  .sync({ alter: true }) // creates/updates tables automatically
  .then(() => console.log("✅ MySQL database synced"))
  .catch((err) => console.error("❌ MySQL sync error:", err));

// Initialize Express app
const app = express();

// Middlewares
app.use(morgan("dev"));
app.use(express.json());
app.use(cors());

// Routes
app.use("/api/v1/users", require("./routes/userRoute"));
app.use("/api/v1/transactions", require("./routes/transactionRoute"));


// Port
const PORT = process.env.PORT || 8080;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
