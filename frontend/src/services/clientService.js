import apiClient from "../api/apiClient";

// ======================================
// OBTENER TENANT DEL USUARIO LOGUEADO
// ======================================

function getTenantId() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  if (!user?.tenant_id) {
    throw new Error(
      "No fue posible obtener el tenant del usuario"
    );
  }

  return user.tenant_id;
}

// ======================================
// OBTENER CLIENTES
// ======================================

async function getClients() {
  const tenantId = getTenantId();

  return apiClient.get(
    `/tenants/${tenantId}/clients`,
    true
  );
}

// ======================================
// CREAR CLIENTE
// ======================================

async function createClient(clientData) {
  const tenantId = getTenantId();

  return apiClient.post(
    `/tenants/${tenantId}/clients`,
    clientData,
    true
  );
}

// ======================================
// ACTUALIZAR CLIENTE
// ======================================

async function updateClient(
  clientId,
  clientData
) {
  const tenantId = getTenantId();

  return apiClient.put(
    `/tenants/${tenantId}/clients/${clientId}`,
    clientData,
    true
  );
}

// ======================================
// ELIMINAR CLIENTE
// ======================================

async function deleteClient(clientId) {
  const tenantId = getTenantId();

  return apiClient.delete(
    `/tenants/${tenantId}/clients/${clientId}`,
    true
  );
}

// ======================================
// EXPORTS
// ======================================

export {
  getClients,
  createClient,
  updateClient,
  deleteClient
};