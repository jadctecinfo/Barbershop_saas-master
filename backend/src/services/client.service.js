const clientRepository = require("../repositories/client.repository");
const tenantRepository = require("../repositories/tenant.repository");

// ======================================
// OBTENER CLIENTES
// ======================================

async function getClientsByTenantId(tenantId) {
  const tenant = await tenantRepository.findById(tenantId);

  if (!tenant) {
    return {
      error: "TENANT_NOT_FOUND"
    };
  }

  const clients = await clientRepository.findByTenantId(
    tenantId
  );

  return {
    tenant,
    clients
  };
}

// ======================================
// CREAR CLIENTE
// ======================================

async function createClient(
  tenantId,
  clientData
) {
  const tenant = await tenantRepository.findById(
    tenantId
  );

  if (!tenant) {
    return {
      error: "TENANT_NOT_FOUND"
    };
  }

  if (tenant.estado !== "ACTIVO") {
    return {
      error: "TENANT_INACTIVE"
    };
  }

  const clientId = await clientRepository.create(
    tenantId,
    clientData
  );

  return {
    id: clientId
  };
}

// ======================================
// ACTUALIZAR CLIENTE
// ======================================

async function updateClient(
  tenantId,
  clientId,
  clientData
) {
  const tenant = await tenantRepository.findById(
    tenantId
  );

  if (!tenant) {
    return {
      error: "TENANT_NOT_FOUND"
    };
  }

  const client =
    await clientRepository.findByIdAndTenantId(
      clientId,
      tenantId
    );

  if (!client) {
    return {
      error: "CLIENT_NOT_FOUND"
    };
  }

  const affectedRows =
    await clientRepository.update(
      clientId,
      tenantId,
      clientData
    );

  return {
    updated: affectedRows > 0
  };
}

// ======================================
// ELIMINAR CLIENTE
// ======================================

async function deleteClient(
  tenantId,
  clientId
) {
  const tenant = await tenantRepository.findById(
    tenantId
  );

  if (!tenant) {
    return {
      error: "TENANT_NOT_FOUND"
    };
  }

  const client =
    await clientRepository.findByIdAndTenantId(
      clientId,
      tenantId
    );

  if (!client) {
    return {
      error: "CLIENT_NOT_FOUND"
    };
  }

  const affectedRows =
    await clientRepository.remove(
      clientId,
      tenantId
    );

  return {
    deleted: affectedRows > 0
  };
}

// ======================================
// EXPORTAR SERVICE
// ======================================

module.exports = {
  getClientsByTenantId,
  createClient,
  updateClient,
  deleteClient
};