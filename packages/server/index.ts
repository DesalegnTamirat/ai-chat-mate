import express from "express";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY

app.get("/", (req, res) => {
  res.send(`home page is here. api key`);
})

app.listen(port, () => {
  console.log(`running on port http://localhost:${port}`);
})