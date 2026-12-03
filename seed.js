import dns from "node:dns";
import dotenv from "dotenv";
import mongoose from "mongoose";
import fs from "node:fs/promises";

import { connectDB } from "./services/db.js";
import { Product } from "./models/Product.js";

dotenv.config();

if (process.platform === "win32") {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
}

const seedDatabase = async () => {
    try {
        await connectDB(process.env.MONGO_URI);

        const content = await fs.readFile(
            new URL("./db.json", import.meta.url),
            "utf8"
        );

        const data = JSON.parse(content.replace(/^\uFEFF/, ""));

        const products = data.products.map(({ id, ...product }) => product);

        const existing = await Product.countDocuments();

        if (existing > 0) {
            console.log("Database already contains products:", existing);
            return;
        }

        await Product.insertMany(products);

        console.log(`Successfully imported ${products.length} products`);

    } catch (error) {
        console.error("Import error:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedDatabase();