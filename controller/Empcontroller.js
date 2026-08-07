const  Empmodel=require("../model/Empmodel")
const path = require("path");

const createEmployee=async(req,res)=>{
try{
    const {username,email,mobileno,occupation,pwd,confirmpwd}=req.body;
    const existingUser = await Empmodel.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ success: false, message: "Email already registered! Please log in." });
    }

    if(pwd!== confirmpwd){
        return res.status(400).json({message:"Passwords do not match"})

    }
    const employee=new Empmodel({
        username,email,mobileno,occupation,pwd
    });
    await employee.save()
    //res.status(201).json({message:"You have Signed Up successfully"})
    res.sendFile(path.join(__dirname, "../public", "login.html"));


}catch(error){
    console.log(error)
    res.status(500).json({ message: "Error creating employee", error: error.message });
}
};
module.exports = { createEmployee };

