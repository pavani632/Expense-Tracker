
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const createError = require("http-errors");


var app = express();
var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var signupRouter = require("./routes/signup"); 
var loginRouter = require("./routes/login");
const transRoutes = require("./routes/addtrans");

// ✅ MongoDB Connection (with fallback)
const MONGO_URI = process.env.MONGO_URI ;
mongoose.connect(MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(error => console.error("DB Connection Failed:", error));
// ✅ Middleware (Order matters!)
app.use(logger("dev"));
app.use(express.json()); // ✅ Parse JSON
app.use(express.urlencoded({ extended: true })); // ✅ Parse form data
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// ✅ Serve login & signup pages before route handlers
app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/signup", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "1.html"));
});

// ✅ Routes
app.use("/", indexRouter);
app.use("/users", usersRouter);
app.use("/signup", signupRouter);
app.use("/login", loginRouter); // ✅ Move this after serving static login page
app.use("/transactions", transRoutes);

// ✅ Catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// ✅ Error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  res.status(err.status || 500).json({ error: err.message });
});

// ✅ Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
