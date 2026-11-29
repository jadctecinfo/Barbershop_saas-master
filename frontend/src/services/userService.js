import apiClient from "../api/apiClient";

function getTenantId() {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user?.tenant_id) {
    throw new Error("No fue posible obtener el tenant");
  }

  return user.tenant_id;
}

async function getTenantUsers(params = {}) {
  const tenantId = getTenantId();
  const query = new URLSearchParams(params).toString();
  const endpoint = query
    ? `/tenants/${tenantId}/users?${query}`
    : `/tenants/${tenantId}/users`;

  return apiClient.get(endpoint, true);
}

export { getTenantUsers };