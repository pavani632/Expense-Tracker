const express = require("express");
const router = express.Router();

const { createTrans,getAllTransactions,deleteTransaction,getTransactionById,updateTransaction,getTotalIncome, getTotalExpense,getExpensesByCategory,getTExpense,getTIncome,getIncomeVsExpense,getTransactionsByDateRange } = require("../controller/Transcontroller");

router.post("/", createTrans);
router.get("/gettrans", getAllTransactions);
router.delete("/:id", deleteTransaction);
router.get("/getbyid/:id", getTransactionById);
router.put("/update/:id", updateTransaction);
router.get("/total-income", getTotalIncome);
router.get("/t-income", getTotalIncome);
router.get("/total-expense", getTotalExpense);
router.get("/t-expense", getTotalExpense);
router.get("/getIncomeVsExpense", getIncomeVsExpense);
router.get("/expenses-by-category", getExpensesByCategory);
router.get("/getByDateRange", getTransactionsByDateRange);

module.exports = router;