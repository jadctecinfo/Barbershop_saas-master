const tenantService = require("../services/tenant.service");

async function getAllTenants(req, res) {
  try {
    const tenants = await tenantService.getAllTenants();

    res.status(200).json({
      ok: true,
      data: tenants
    });
  } catch (error) {
    console.error("Error obteniendo tenants:", error.message);

    res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

async function getTenantUsers(req, res) {
  try {
    const tenantId = Number(req.params.tenantId);
    const { role_id, estado = "ACTIVO" } = req.query;

    if (!Number.isInteger(tenantId) || tenantId <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El tenantId debe ser un número entero válido"
      });
    }

    if (req.user?.tenant_id && Number(req.user.tenant_id) !== tenantId) {
      return res.status(403).json({
        ok: false,
        code: "TENANT_MISMATCH",
        message: "No tienes acceso a los usuarios de esta barbería"
      });
    }

    const users = await tenantService.getTenantUsers(tenantId, {
      role_id,
      estado
    });

    return res.status(200).json({
      ok: true,
      data: users
    });
  } catch (error) {
    console.error("Error obteniendo usuarios del tenant:", error.message);

    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

module.exports = {
  getAllTenants,
  getTenantUsers
};