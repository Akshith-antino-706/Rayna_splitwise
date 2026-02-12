import "reflect-metadata";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import * as dotenv from "dotenv";
import { AppDataSource } from "./data-source";
import schoolRoutes from "./routes/schoolRoutes";
import tripRoutes from "./routes/tripRoutes";
import studentRoutes from "./routes/studentRoutes";
import paymentRoutes from "./routes/paymentRoutes";
import dashboardRoutes from "./routes/dashboardRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Trust proxy for rate limiting behind reverse proxy/tunnels
app.set("trust proxy", 1);

// Security Middleware
app.use(helmet());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per 15 minutes
    message: "Too many requests from this IP, please try again later.",
});
app.use("/api", limiter);

// Strict CORS
const allowedOrigins = [
    "http://localhost:5173", // Vite default
    "http://localhost:4173", // Vite preview
    "http://localhost:8080", // Custom port
    "http://localhost:8081",
    "http://localhost:8082",
    process.env.FRONTEND_URL,
].filter(Boolean) as string[];

// Also allow devtunnels and Netlify URLs
const isAllowedOrigin = (origin: string): boolean => {
    if (allowedOrigins.includes(origin)) return true;
    // Allow VS Code dev tunnels
    if (origin.includes(".devtunnels.ms")) return true;
    // Allow Netlify preview and production URLs
    if (origin.includes(".netlify.app")) return true;
    return false;
};

app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (like mobile apps or curl requests)
            if (!origin) return callback(null, true);
            if (!isAllowedOrigin(origin)) {
                const msg =
                    "The CORS policy for this site does not allow access from the specified Origin.";
                return callback(new Error(msg), false);
            }
            return callback(null, true);
        },
        credentials: true,
    })
);

app.use(express.json({ limit: "10kb" })); // Body size limit

// Routes
app.use("/api", schoolRoutes);
app.use("/api", tripRoutes);
app.use("/api", studentRoutes);
app.use("/api", paymentRoutes);
app.use("/api", dashboardRoutes);

// Health check
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

// Initialize Database and Start Server
AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Error during Data Source initialization:", err);
        console.log("Starting server without DB for diagnostics...");
        // Optional: Start server anyway to allow health checks or diagnostics
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT} (Database Offline)`);
        });
    });
