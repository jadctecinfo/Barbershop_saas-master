// ==============================
// REPOSITORY = HABLAR CON MYSQL
// ==============================

const pool = require("../config/database");

// ==============================
// OBTENER TODOS LOS TENANTS
// ==============================

async function findAll() {
  const [rows] = await pool.query(`
    SELECT
      id,
      nombre,
      nit,
      telefono,
      slug_url,
      logo_url,
      descripcion,
      instagram_url,
      facebook_url,
      tiktok_url,
      whatsapp,
      estado,
      created_at,
      updated_at
    FROM tenants
    ORDER BY id ASC
  `);

  return rows;
}

// ==============================
// OBTENER TENANT POR ID
// ==============================

async function findById(id) {
  const [rows] = await pool.execute(
    `
    SELECT
      id,
      nombre,
      nit,
      telefono,
      slug_url,
      logo_url,
      descripcion,
      instagram_url,
      facebook_url,
      tiktok_url,
      whatsapp,
      estado,
      created_at,
      updated_at
    FROM tenants
    WHERE id = ?
    LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

// ======================================
// BUSCAR TENANT POR SLUG
// ======================================

async function findBySlug(slug) {
  const [rows] = await pool.execute(
    `
    SELECT
      id,
      nombre,
      nit,
      telefono,
      slug_url,
      estado,
      created_at,
      updated_at
    FROM tenants
    WHERE slug_url = ?
    LIMIT 1
    `,
    [slug]
  );

  return rows[0] || null;
}

// ======================================
// OBTENER USUARIOS POR TENANT
// ======================================

async function findUsersByTenantId(tenantId, filters = {}) {
  const { role_id, estado = "ACTIVO" } = filters;

  let sql = `
    SELECT
      id,
      tenant_id,
      role_id,
      nombre,
      apellido,
      email,
      telefono,
      estado
    FROM users
    WHERE tenant_id = ?
  `;
  const params = [Number(tenantId)];

  if (estado) {
    sql += " AND estado = ?";
    params.push(estado);
  }

  if (role_id) {
    sql += " AND role_id = ?";
    params.push(Number(role_id));
  }

  sql += " ORDER BY nombre ASC, apellido ASC";

  const [rows] = await pool.execute(sql, params);

  return rows;
}

// ==============================
// EXPORTAR REPOSITORY
// ==============================

module.exports = {
  findAll,
  findById,
  findBySlug,
  findUsersByTenantId
};