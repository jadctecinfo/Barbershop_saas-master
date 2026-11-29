const express = require("express");

const clientController = require("../controllers/client.controller");

const authenticate = require("../middlewares/authenticate.middleware");
const authorize = require("../middlewares/authorize.middleware");
const tenantAccess = require("../middlewares/tenant-access.middleware");

const router = express.Router({
  mergeParams: true
});

// ======================================
// SEGURIDAD
// ======================================

router.use(authenticate);

router.use(
  authorize(
    "SUPERADMIN",
    "ADMIN_BARBERIA"
  )
);

router.use(tenantAccess);

// ======================================
// CONSULTAR CLIENTES
// ======================================

router.get(
  "/",
  clientController.getClientsByTenant
);

// ======================================
// CREAR CLIENTE
// ======================================

router.post(
  "/",
  clientController.createClient
);

// ======================================
// ACTUALIZAR CLIENTE
// ======================================

router.put(
  "/:clientId",
  clientController.updateClient
);

// ======================================
// ELIMINAR CLIENTE
// ======================================

router.delete(
  "/:clientId",
  clientController.deleteClient
);

// ======================================
// EXPORTAR ROUTER
// ======================================

module.exports = router;