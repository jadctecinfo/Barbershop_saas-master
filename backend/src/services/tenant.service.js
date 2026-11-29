
// ==============================
// LOGICA DEL NEGOCIO
// ==============================

const tenantRepository = require("../repositories/tenant.repository");

async function getAllTenants() {
  const tenants = await tenantRepository.findAll();

  return tenants;
}

async function getTenantUsers(tenantId, filters = {}) {
  const users = await tenantRepository.findUsersByTenantId(
    Number(tenantId),
    filters
  );

  return users;
}

module.exports = {
  getAllTenants,
  getTenantUsers
};