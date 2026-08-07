const  Transmodel=require("../model/Transmodel")
const path = require("path");

const createTrans=async(req,res)=>{
try{
    const userEmail = req.cookies.userEmail;
    if (!userEmail) {
        return res.status(401).json({ success: false, message: "User not authenticated" });
    }
    const {transtype,amt,categories,date,des}=req.body;
    if (!amt || !categories) {
        return res.status(400).json({ error: "Amount and category are required!" });
    }
    const transaction=new Transmodel({
        email:userEmail,transtype,amt,categories,date,des
    });
    await transaction.save()
    
    res.status(201).json({message:"Transaction added Successfully"})
    
}catch(error){
    console.log(error)
    res.status(500).json({ message: "Error creating Transaction", error: error.message });
}
};
const getAllTransactions = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const transactions = await Transmodel.find({ email: userEmail }); // ✅ Filter transactions by email
        res.status(200).json(transactions);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Error fetching transactions", error: error.message });
    }
};
const deleteTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const userEmail = req.cookies.userEmail;
        const deletedTransaction = await Transmodel.findOneAndDelete({ _id: id, email: userEmail });


        if (!deletedTransaction) {
            return res.status(404).json({ message: "Transaction not found!" });
        }

        res.status(200).json({ message: "Transaction deleted successfully!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error deleting transaction", error: error.message });
    }
};
const getTransactionById = async (req, res) => {
    try {
        const { id } = req.params;
        const userEmail = req.cookies.userEmail;
        const transaction = await Transmodel.findOne({ _id: id, email: userEmail });


        if (!transaction) {
            return res.status(404).json({ message: "Transaction not found!" });
        }

        res.status(200).json(transaction);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error fetching transaction", error: error.message });
    }
};

const updateTransaction = async (req, res) => {
    try {
        const { id } = req.params;
        const { categories, amt, date, des } = req.body;
        const userEmail = req.cookies.userEmail;

        const updatedTransaction = await Transmodel.findOneAndUpdate(
            { _id: id, email: userEmail }, // ✅ Corrected
            { categories, amt, date, des },
            { new: true }
        );
        
        if (!updatedTransaction) {
            return res.status(404).json({ message: "Transaction not found!" });
        }

        res.status(200).json({ message: "Transaction updated successfully!", updatedTransaction });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error updating transaction", error: error.message });
    }
};

const getTotalIncome = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            console.log("❌ No userEmail in cookies!");
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
        }

        console.log("✅ Fetching total income for:", userEmail);

        const totalIncome = await Transmodel.aggregate([
            { $match: { email: userEmail, transtype: "Income" } }, 
            { $group: { _id: null, total: { $sum: "$amt" } } }
        ]);

        console.log("💰 Total Income Data:", totalIncome);

        res.json({ totalIncome: totalIncome[0]?.total || 0 });
    } catch (error) {
        console.error("❌ Error fetching total income:", error);
        res.status(500).json({ message: "Error fetching total income", error: error.message });
    }
};

const getTotalExpense = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            console.log("❌ No userEmail in cookies!");
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
        }

        console.log("✅ Fetching total Expense for:", userEmail);

        const totalExpense = await Transmodel.aggregate([
            { $match: { email: userEmail, transtype: "Expense" } }, 
            { $group: { _id: null, total: { $sum: "$amt" } } }
        ]);

        console.log("💰 Total Expense Data:", totalExpense);

        res.json({ totalExpense: totalExpense[0]?.total || 0 });
    } catch (error) {
        console.error("❌ Error fetching total expense:", error);
        res.status(500).json({ message: "Error fetching total expense", error: error.message });
    }
};


const getTIncome = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
        }

        const { startDate, endDate } = req.query;
        console.log("Received Start Date:", startDate, "End Date:", endDate);
        let filter = { email: userEmail, transtype: "Income" };

        if (startDate && endDate) {
            filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) }; // ✅ Convert to Date objects
        }

        const totalIncome = await Transmodel.aggregate([
            { $match: filter }, // ✅ Corrected
            { $group: { _id: null, total: { $sum: "$amt" } } }
        ]);

        res.json({ totalIncome: totalIncome[0]?.total || 0 });
    } catch (error) {
        console.error("Error fetching total income:", error);
        res.status(500).json({ message: "Error fetching total income", error: error.message });
    }
};

const getTExpense = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
        }

        const { startDate, endDate } = req.query;
        const filter = { email: userEmail, transtype: "Expense" };

        if (startDate && endDate) {
            filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };  // ✅ Filter by date
        }

        const totalExpense = await Transmodel.aggregate([
            { $match: filter },  // ✅ Apply filter
            { $group: { _id: null, total: { $sum: "$amt" } } }
        ]);

        res.json({ totalExpense: totalExpense[0]?.total || 0 });
    } catch (error) {
        console.error("❌ Error fetching total expense:", error);
        res.status(500).json({ message: "Error fetching total expense", error: error.message });
    }
};

const getExpensesByCategory = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
        }

        const { startDate, endDate } = req.query;
        const filter = { email: userEmail, transtype: "Expense" };

        if (startDate && endDate) {
            filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };  // ✅ Filter by date
        }

        const categoryExpenses = await Transmodel.aggregate([
            { $match: filter },  // ✅ Apply filter
            { $group: { _id: "$categories", total: { $sum: "$amt" } } }  // ✅ Group by category
        ]);

        res.json(categoryExpenses);
    } catch (error) {
        console.error("❌ Error fetching category-wise expenses:", error);
        res.status(500).json({ message: "Error fetching category-wise expenses", error: error.message });
    }
};
// const getIncomeVsExpense = async (req, res) => {
//     try {
//         const userEmail = req.cookies.userEmail;
//         if (!userEmail) {
//             return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
//         }

//         const { startDate, endDate } = req.query;

//         let dateFilter = {};
//         if (startDate && endDate) {
//             dateFilter.date = { 
//                 $gte: new Date(startDate), 
//                 $lte: new Date(endDate) 
//             };
//         }

//         const results = await Transmodel.aggregate([
//             { $match: { email: userEmail, ...dateFilter } },  // ✅ Now properly filtering by date range
//             { 
//                 $group: { 
//                     _id: "$transtype", 
//                     total: { $sum: "$amt" } 
//                 } 
//             }
//         ]);

//         let totalIncome = 0;
//         let totalExpense = 0;

//         results.forEach(item => {
//             if (item._id === "Income") {
//                 totalIncome = item.total;
//             } else if (item._id === "Expense") {
//                 totalExpense = item.total;
//             }
//         });

//         res.json({ totalIncome, totalExpense });
//     } catch (error) {
//         console.error("❌ Error fetching income vs expenses:", error);
//         res.status(500).json({ message: "Error fetching income vs expenses", error: error.message });
//     }
// };

// const getIncomeVsExpense = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;
//         console.log("📥 Received Start Date:", startDate, "End Date:", endDate);

//         if (!startDate || !endDate) {
//             return res.status(400).json({ message: "Missing date range" });
//         }

//         const userEmail = req.cookies.userEmail;
//         if (!userEmail) {
//             return res.status(401).json({ message: "Unauthorized: No email found in cookies" });
//         }

//         const dateFilter = {
//             date: {
//                 $gte: new Date(startDate + "T00:00:00.000Z"),
//                 $lte: new Date(endDate + "T23:59:59.999Z"),
//             }
//         };

//         console.log("📅 Applying Date Filter:", dateFilter);

//         const results = await Transmodel.aggregate([
//             { $match: { email: userEmail, ...dateFilter } },  
//             { 
//                 $group: { 
//                     _id: "$transtype", 
//                     total: { $sum: "$amt" } 
//                 } 
//             }
//         ]);

//         let totalIncome = 0;
//         let totalExpense = 0;

//         results.forEach(item => {
//             if (item._id === "Income") {
//                 totalIncome = item.total;
//             } else if (item._id === "Expense") {
//                 totalExpense = item.total;
//             }
//         });

//         res.json({ totalIncome, totalExpense });
//     } catch (error) {
//         console.error("❌ Error fetching income vs expenses:", error);
//         res.status(500).json({ message: "Error fetching income vs expenses", error: error.message });
//     }
// };
// const getIncomeVsExpense = async (req, res) => {
//     try {
//         const { startDate, endDate } = req.query;
//         if (!startDate || !endDate) return res.status(400).json({ message: "Missing date range" });

//         const userEmail = req.cookies.userEmail;
//         if (!userEmail) return res.status(401).json({ message: "Unauthorized: No email found in cookies" });

//         const dateFilter = {
//             date: {
//                 $gte: new Date(startDate + "T00:00:00.000Z"),
//                 $lte: new Date(endDate + "T23:59:59.999Z")
//             }
//         };

//         const results = await Transmodel.aggregate([
//             { $match: { email: userEmail, ...dateFilter } },
//             { $group: { _id: "$transtype", total: { $sum: "$amt" } } }
//         ]);

//         let totalIncome = 0, totalExpense = 0;
//         results.forEach(item => {
//             if (item._id === "Income") totalIncome = item.total;
//             else if (item._id === "Expense") totalExpense = item.total;
//         });

//         res.json({ totalIncome, totalExpense });
//     } catch (error) {
//         console.error("❌ Error fetching income vs expenses:", error);
//         res.status(500).json({ message: "Error fetching income vs expenses", error: error.message });
//     }
// };
const getIncomeVsExpense = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        if (!startDate || !endDate)
            return res.status(400).json({ message: "Missing date range" });

        const userEmail = req.cookies.userEmail;
        if (!userEmail)
            return res.status(401).json({ message: "Unauthorized: No email found in cookies" });

        const dateFilter = {
            date: {
                $gte: new Date(startDate + "T00:00:00.000Z"),
                $lte: new Date(endDate + "T23:59:59.999Z")
            }
        };

        const results = await Transmodel.aggregate([
            {
                $match: {
                    email: userEmail,
                    ...dateFilter
                }
            },
            {
                $group: {
                    _id: "$transtype", // Assuming this field stores "Income" or "Expense"
                    total: { $sum: "$amt" } // Assuming 'amt' is the amount field
                }
            }
        ]);

        // Debug log
        console.log("💰 Aggregation Results:", results);

        let totalIncome = 0;
        let totalExpense = 0;

        results.forEach(item => {
            if (item._id === "Income") totalIncome = item.total;
            else if (item._id === "Expense") totalExpense = item.total;
        });

        res.json({ totalIncome, totalExpense });

    } catch (error) {
        console.error("❌ Error fetching income vs expenses:", error);
        res.status(500).json({
            message: "Error fetching income vs expenses",
            error: error.message
        });
    }
};

const getTransactionsByDateRange = async (req, res) => {
    try {
        const userEmail = req.cookies.userEmail;
        if (!userEmail) {
            return res.status(401).json({ success: false, message: "User not authenticated" });
        }

        const { startDate, endDate } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({ success: false, message: "Start and end dates are required" });
        }

        const transactions = await Transmodel.find({
            email: userEmail,
            date: {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            }
        }).sort({ date: 1 });

        res.status(200).json({ success: true, data: transactions });
    } catch (error) {
        console.error("❌ Error fetching transactions by date range:", error);
        res.status(500).json({ success: false, message: "Error fetching transactions", error: error.message });
    }
};


module.exports = { createTrans,getAllTransactions,deleteTransaction,getTransactionById,updateTransaction,getTotalIncome,getTotalExpense,getExpensesByCategory,getTIncome,getTExpense,getIncomeVsExpense,getTransactionsByDateRange };

