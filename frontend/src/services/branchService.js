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
// OBTENER SUCURSALES
// ======================================

async function getBranches() {
  const tenantId = getTenantId();

  return apiClient.get(
    `/tenants/${tenantId}/branches`,
    true
  );
}

// ======================================
// CREAR SUCURSAL
// ======================================

async function createBranch(branchData) {
  const tenantId = getTenantId();

  return apiClient.post(
    `/tenants/${tenantId}/branches`,
    branchData,
    true
  );
}

// ======================================
// ACTUALIZAR SUCURSAL
// ======================================

async function updateBranch(branchId, branchData) {
  const tenantId = getTenantId();

  return apiClient.put(
    `/tenants/${tenantId}/branches/${branchId}`,
    branchData,
    true
  );
}

// ======================================
// CAMBIAR ESTADO
// ======================================

async function changeBranchStatus(branchId, estado) {
  const tenantId = getTenantId();

  return apiClient.patch(
    `/tenants/${tenantId}/branches/${branchId}/status`,
    { estado },
    true
  );
}

// ======================================
// EXPORTS
// ======================================

export {
  getBranches,
  createBranch,
  updateBranch,
  changeBranchStatus
};