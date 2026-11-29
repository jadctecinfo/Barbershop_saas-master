const clientService = require("../services/client.service");

// ======================================
// OBTENER CLIENTES POR TENANT
// ======================================

async function getClientsByTenant(req, res) {
  try {
    const { tenantId } = req.params;

    const parsedTenantId = Number(tenantId);

    if (
      !Number.isInteger(parsedTenantId) ||
      parsedTenantId <= 0
    ) {
      return res.status(400).json({
        ok: false,
        message: "El identificador de la barbería no es válido"
      });
    }

    const result =
      await clientService.getClientsByTenantId(
        parsedTenantId
      );

    if (result.error === "TENANT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Barbería no encontrada"
      });
    }

    return res.status(200).json({
      ok: true,
      tenant: result.tenant,
      data: result.clients
    });

  } catch (error) {
    console.error(
      "Error obteniendo clientes:",
      error.message
    );

    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

// ======================================
// CREAR CLIENTE
// ======================================

async function createClient(req, res) {
  try {
    const { tenantId } = req.params;

    const parsedTenantId = Number(tenantId);

    const {
      first_name,
      last_name,
      email,
      phone,
      notes
    } = req.body;

    if (
      !Number.isInteger(parsedTenantId) ||
      parsedTenantId <= 0
    ) {
      return res.status(400).json({
        ok: false,
        message: "El identificador de la barbería no es válido"
      });
    }

    if (
      typeof first_name !== "string" ||
      !first_name.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El nombre es obligatorio"
      });
    }

    if (
      typeof last_name !== "string" ||
      !last_name.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El apellido es obligatorio"
      });
    }

    if (
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El teléfono es obligatorio"
      });
    }

    const result =
      await clientService.createClient(
        parsedTenantId,
        {
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          email:
            typeof email === "string" &&
            email.trim()
              ? email.trim()
              : null,
          phone: phone.trim(),
          notes:
            typeof notes === "string" &&
            notes.trim()
              ? notes.trim()
              : null
        }
      );

    if (result.error === "TENANT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Barbería no encontrada"
      });
    }

    if (result.error === "TENANT_INACTIVE") {
      return res.status(403).json({
        ok: false,
        message: "La barbería está inactiva"
      });
    }

    return res.status(201).json({
      ok: true,
      message: "Cliente creado correctamente",
      data: {
        id: result.id,
        tenant_id: parsedTenantId
      }
    });

  } catch (error) {
    console.error(
      "Error creando cliente:",
      error.message
    );

    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

// ======================================
// ACTUALIZAR CLIENTE
// ======================================

async function updateClient(req, res) {
  try {
    const { tenantId, clientId } = req.params;

    const parsedTenantId = Number(tenantId);
    const parsedClientId = Number(clientId);

    const {
      first_name,
      last_name,
      email,
      phone,
      notes
    } = req.body;

    if (
      !Number.isInteger(parsedTenantId) ||
      parsedTenantId <= 0 ||
      !Number.isInteger(parsedClientId) ||
      parsedClientId <= 0
    ) {
      return res.status(400).json({
        ok: false,
        message: "Los identificadores no son válidos"
      });
    }

    if (
      typeof first_name !== "string" ||
      !first_name.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El nombre es obligatorio"
      });
    }

    if (
      typeof last_name !== "string" ||
      !last_name.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El apellido es obligatorio"
      });
    }

    if (
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        ok: false,
        message: "El teléfono es obligatorio"
      });
    }

    const result =
      await clientService.updateClient(
        parsedTenantId,
        parsedClientId,
        {
          first_name: first_name.trim(),
          last_name: last_name.trim(),
          email:
            typeof email === "string" &&
            email.trim()
              ? email.trim()
              : null,
          phone: phone.trim(),
          notes:
            typeof notes === "string" &&
            notes.trim()
              ? notes.trim()
              : null
        }
      );

    if (result.error === "TENANT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Barbería no encontrada"
      });
    }

    if (result.error === "CLIENT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Cliente no encontrado"
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Cliente actualizado correctamente"
    });

  } catch (error) {
    console.error(
      "Error actualizando cliente:",
      error.message
    );

    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

// ======================================
// ELIMINAR CLIENTE
// ======================================

async function deleteClient(req, res) {
  try {
    const { tenantId, clientId } = req.params;

    const parsedTenantId = Number(tenantId);
    const parsedClientId = Number(clientId);

    if (
      !Number.isInteger(parsedTenantId) ||
      parsedTenantId <= 0 ||
      !Number.isInteger(parsedClientId) ||
      parsedClientId <= 0
    ) {
      return res.status(400).json({
        ok: false,
        message: "Los identificadores no son válidos"
      });
    }

    const result =
      await clientService.deleteClient(
        parsedTenantId,
        parsedClientId
      );

    if (result.error === "TENANT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Barbería no encontrada"
      });
    }

    if (result.error === "CLIENT_NOT_FOUND") {
      return res.status(404).json({
        ok: false,
        message: "Cliente no encontrado"
      });
    }

    return res.status(200).json({
      ok: true,
      message: "Cliente eliminado correctamente"
    });

  } catch (error) {
    console.error(
      "Error eliminando cliente:",
      error.message
    );

    return res.status(500).json({
      ok: false,
      message: "Error interno del servidor"
    });
  }
}

// ======================================
// EXPORTAR CONTROLLER
// ======================================

module.exports = {
  getClientsByTenant,
  createClient,
  updateClient,
  deleteClient
};