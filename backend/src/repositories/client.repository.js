const pool = require("../config/database");

// ======================================
// OBTENER CLIENTES POR TENANT
// ======================================

async function findByTenantId(tenantId) {
  const sql = `
    SELECT
      id,
      tenant_id,
      first_name,
      last_name,
      email,
      phone,
      notes,
      created_at,
      updated_at
    FROM clients
    WHERE tenant_id = ?
    ORDER BY first_name ASC, last_name ASC
  `;

  const [rows] = await pool.execute(sql, [tenantId]);

  return rows;
}

// ======================================
// OBTENER CLIENTE POR ID Y TENANT
// ======================================

async function findByIdAndTenantId(clientId, tenantId) {
  const sql = `
    SELECT
      id,
      tenant_id,
      first_name,
      last_name,
      email,
      phone,
      notes,
      created_at,
      updated_at
    FROM clients
    WHERE id = ?
      AND tenant_id = ?
    LIMIT 1
  `;

  const [rows] = await pool.execute(
    sql,
    [clientId, tenantId]
  );

  return rows[0] || null;
}

// ======================================
// CREAR CLIENTE
// ======================================

async function create(tenantId, clientData) {
  const {
    first_name,
    last_name,
    email,
    phone,
    notes
  } = clientData;

  const sql = `
    INSERT INTO clients (
      tenant_id,
      first_name,
      last_name,
      email,
      phone,
      notes
    )
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(
    sql,
    [
      tenantId,
      first_name,
      last_name,
      email || null,
      phone,
      notes || null
    ]
  );

  return result.insertId;
}

// ======================================
// ACTUALIZAR CLIENTE
// ======================================

async function update(
  clientId,
  tenantId,
  clientData
) {
  const {
    first_name,
    last_name,
    email,
    phone,
    notes
  } = clientData;

  const sql = `
    UPDATE clients
    SET
      first_name = ?,
      last_name = ?,
      email = ?,
      phone = ?,
      notes = ?
    WHERE id = ?
      AND tenant_id = ?
  `;

  const [result] = await pool.execute(
    sql,
    [
      first_name,
      last_name,
      email || null,
      phone,
      notes || null,
      clientId,
      tenantId
    ]
  );

  return result.affectedRows;
}

// ======================================
// ELIMINAR CLIENTE
// ======================================

async function remove(
  clientId,
  tenantId
) {
  const sql = `
    DELETE FROM clients
    WHERE id = ?
      AND tenant_id = ?
  `;

  const [result] = await pool.execute(
    sql,
    [clientId, tenantId]
  );

  return result.affectedRows;
}

// ======================================
// EXPORTAR
// ======================================

module.exports = {
  findByTenantId,
  findByIdAndTenantId,
  create,
  update,
  remove
};