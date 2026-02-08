import express from "express";
import {
  getAuthors,
  getAuthorById,
  getAuthorSales,
  createWithdrawal,
getAuthorWithdrawals

} from "../controllers/authorController.js";

const router = express.Router();

router.get("/authors", getAuthors);
router.get("/authors/:id", getAuthorById);
router.get("/authors/:id/sales", getAuthorSales);

router.post("/withdrawals", createWithdrawal); 
router.get("/authors/:id/withdrawals", getAuthorWithdrawals);

export default router;
