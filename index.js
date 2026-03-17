import express from "express";
import mongoose from "mongoose";
import router from "./router/Router.js"; // your Pokémon router

const app = express();

try {
    await mongoose.connect("mongodb://127.0.0.1:27017/myapp");

    // Middleware to parse JSON bodies
    app.use(express.json());

    // Middleware to parse form-urlencoded bodies (needed for uploads)
    app.use(express.urlencoded({extended: true}));

    // Mount the Pokémon router
    app.use("/pokemon", router);
} catch (e) {
    console.log("Database connection failed", e);

    // Catch-all for requests if DB fails
    app.use((req, res) => {
        res.status(500).json({message: "Database connection failed"});
    });
}

const PORT = process.env.EXPRESS_PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});