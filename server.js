dns.setServers(["8.8.8.8", "1.1.1.1"]);

import dns from "node:dns";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./services/db.js";
import productRoutes from "./routes/productRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

if (process.platform === "win32") {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (
    process.env.CLIENT_ORIGINS || "http://localhost:4200"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error("Not allowed by CORS");
        error.status = 403;
        callback(error);
    }
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        name: "LUME Cosmetics API",
        version: "1.0.0",
        status: "Online",
        database: "MongoDB Atlas"
    });
});

app.use("/products", productRoutes);
app.use("/auth", authRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: "Маршрут не знайдено"
    });
});

app.use(errorHandler);

const startServer = async () => {
    try {
        await connectDB(process.env.MONGO_URI);

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        process.exit(1);
    }
};

startServer();