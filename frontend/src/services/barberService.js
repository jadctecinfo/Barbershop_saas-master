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
// OBTENER BARBEROS
// ======================================

async function getBarbers() {
  const tenantId = getTenantId();

  return apiClient.get(
    `/tenants/${tenantId}/barbers`,
    true
  );
}

// ======================================
// CREAR BARBERO
// ======================================

async function createBarber(barberData) {
  const tenantId = getTenantId();

  return apiClient.post(
    `/tenants/${tenantId}/barbers`,
    barberData,
    true
  );
}

// ======================================
// ACTUALIZAR BARBERO
// ======================================

async function updateBarber(barberId, barberData) {
  const tenantId = getTenantId();

  return apiClient.put(
    `/tenants/${tenantId}/barbers/${barberId}`,
    barberData,
    true
  );
}

// ======================================
// CAMBIAR ESTADO
// ======================================

async function changeBarberStatus(barberId, estado) {
  const tenantId = getTenantId();

  return apiClient.patch(
    `/tenants/${tenantId}/barbers/${barberId}/status`,
    { estado },
    true
  );
}

// ======================================
// EXPORTS
// ======================================

export {
  getBarbers,
  createBarber,
  updateBarber,
  changeBarberStatus
};