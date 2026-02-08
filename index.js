import express from "express";
import cors from "cors";

import authorRoutes from "./routes/authorRoutes.js";

const app = express();

app.use(cors());  
app.use(express.json());

app.use("/", authorRoutes);

app.listen(5000, () => {
  console.log("Server running on port 5000 🚀");
});
