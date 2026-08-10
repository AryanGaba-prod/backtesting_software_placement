// server.js
import express from "express";
import corsOptions from "./config/corsOption.js";
import cors from "cors";
import dotenv from "dotenv";
import errorHandler from "./middlewares/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import fetchDataRoutes from "./routes/fetchDataRoute.js";
import contactRoutes from "./routes/contactRoute.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { startScheduledJobs } from "./jobs/scheduler.js";
import rateLimit from "express-rate-limit";


dotenv.config();

const app = express();
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

const mongoString = process.env.DATABASE_URL;
mongoose.connect(mongoString);
const database = mongoose.connection;

database.on("error", (error) => {
  console.log(error);
});
database.once("connected", () => {
  console.log("Database Connected");
});

startScheduledJobs();

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, 
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many requests. Please try again later." },
});

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

app.use(globalLimiter); // applied before your routes, catches everything

// --- Routes ---
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/fetch-data", fetchDataRoutes);
app.use("/api/v1/user", contactRoutes);
app.use("/api/v1/uploads", uploadRoutes);
app.use("/api/v1/user", userRoutes);

// Global Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`,
  );
});
