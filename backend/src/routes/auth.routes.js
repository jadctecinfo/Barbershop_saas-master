const express = require("express");

const authController = require("../controllers/auth.controller");
const registrationController = require("../controllers/registration.controller"); // <--- 1. Importa tu controlador

const router = express.Router();

// ======================================
// LOGIN
// ======================================

router.post("/login", authController.login);

// ======================================
// REGISTRO DE BARBERÍA + ADMIN
// ======================================

router.post("/register", registrationController.registerBarbershop); // <--- 2. Agrega esta línea

module.exports = router;