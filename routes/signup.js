const express = require("express");
const router = express.Router();

const { createEmployee } = require("../controller/Empcontroller");

router.post("/", createEmployee);

module.exports = router;