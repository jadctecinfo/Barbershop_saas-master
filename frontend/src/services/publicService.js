import apiClient from "../api/apiClient";

// ======================================
// BARBERIA PUBLICA
// ======================================

async function getBarbershop(slug) {
  return apiClient.get(
    `/public/barbershops/${slug}`
  );
}

// ======================================
// SUCURSALES PUBLICAS
// ======================================

async function getBranches(slug) {
  return apiClient.get(
    `/public/barbershops/${slug}/branches`
  );
}

// ======================================
// SERVICIOS PUBLICOS
// ======================================

async function getServices(slug) {
  return apiClient.get(
    `/public/barbershops/${slug}/services`
  );
}

// ======================================
// BARBEROS PUBLICOS
// ======================================

async function getBarbers(
  slug,
  branchId,
  serviceId
) {
  const params = new URLSearchParams({
    branch_id: String(branchId),
    service_id: String(serviceId)
  });

  return apiClient.get(
    `/public/barbershops/${slug}/barbers?${params.toString()}`
  );
}

// ======================================
// DISPONIBILIDAD
// ======================================

async function getAvailability(
  slug,
  {
    branchId,
    barberId,
    serviceId,
    fecha
  }
) {
  const params = new URLSearchParams({
    branch_id: String(branchId),
    barber_id: String(barberId),
    service_id: String(serviceId),
    fecha
  });

  return apiClient.get(
    `/public/barbershops/${slug}/availability?${params.toString()}`
  );
}

// ======================================
// RESERVA PUBLICA
// ======================================

async function createAppointment(
  slug,
  appointmentData
) {
  return apiClient.post(
    `/public/barbershops/${slug}/appointments`,
    appointmentData
  );
}

// ======================================
// REGISTRO SaaS
// ======================================

async function registerBarbershop(
  registrationData
) {
  return apiClient.post(
    "/public/register-barbershop",
    registrationData
  );
}

// ======================================
// EXPORT
// ======================================

const publicService = {
  getBarbershop,
  getBranches,
  getServices,
  getBarbers,
  getAvailability,
  createAppointment,
  registerBarbershop
};

export default publicService;