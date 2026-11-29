import apiClient from "../api/apiClient";

// ======================================
// OBTENER TENANT
// ======================================

function getTenantId() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  if (!user?.tenant_id) {
    throw new Error(
      "No fue posible obtener el tenant"
    );
  }

  return user.tenant_id;
}

// ======================================
// OBTENER SERVICIOS
// ======================================

async function getServices() {
  const tenantId = getTenantId();

  return apiClient.get(
    `/tenants/${tenantId}/services`,
    true
  );
}

// ======================================
// CREAR SERVICIO
// ======================================

async function createService(
  serviceData
) {
  const tenantId = getTenantId();

  return apiClient.post(
    `/tenants/${tenantId}/services`,
    serviceData,
    true
  );
}

// ======================================
// ACTUALIZAR SERVICIO
// ======================================

async function updateService(
  serviceId,
  serviceData
) {
  const tenantId = getTenantId();

  return apiClient.put(
    `/tenants/${tenantId}/services/${serviceId}`,
    serviceData,
    true
  );
}

// ======================================
// CAMBIAR ESTADO
// ======================================

async function changeServiceStatus(
  serviceId,
  estado
) {
  const tenantId = getTenantId();

  return apiClient.patch(
    `/tenants/${tenantId}/services/${serviceId}/status`,
    {
      estado
    },
    true
  );
}

// ======================================
// EXPORTS
// ======================================

export {
  getServices,
  createService,
  updateService,
  changeServiceStatus
};