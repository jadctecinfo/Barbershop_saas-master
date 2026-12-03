import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import apiClient from "../api/apiClient";

const MAX_LOGO_BYTES = 1.5 * 1024 * 1024; // 1.5 MB

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

function getLocalSettingsKey(tenantId) {
  return `barbershop_settings_${tenantId || "default"}`;
}

function loadLocalSettings(tenantId) {
  try {
    const raw = localStorage.getItem(getLocalSettingsKey(tenantId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLocalSettings(tenantId, data) {
  try {
    localStorage.setItem(getLocalSettingsKey(tenantId), JSON.stringify(data));
    window.dispatchEvent(
      new CustomEvent("barbershop-settings-updated", { detail: data })
    );
  } catch {
    // Ignora errores de almacenamiento local
  }
}

export default function SettingsPage() {
  const user = getStoredUser();
  const tenantId = user?.tenant_id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    businessName:
      user?.tenant_name || user?.barbershop_name || "Imperio Clásico Barbería",
    slug: user?.tenant_slug || "imperio-clasico",
    taxId: "",
    phone: "",
    email: user?.email || "",
    address: "",
    logoUrl: "",
    brandColor: "#2563eb",
    openTime: "08:00",
    closeTime: "20:00",
    slotIntervalMinutes: "30",
    minAdvanceHours: "2",
    cancellationHours: "4",
    currency: "COP",
    autoConfirmAppointments: true
  });

  useEffect(() => {
    loadSettings();
  }, []);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  async function loadSettings() {
    try {
      setLoading(true);
      const localSaved = loadLocalSettings(tenantId);
      if (localSaved && typeof localSaved === "object") {
        setForm((prev) => ({ ...prev, ...localSaved }));
      }

      if (!tenantId) return;

      const endpoints = [
        `/tenants/${tenantId}/settings`,
        `/tenants/${tenantId}`
      ];

      for (const endpoint of endpoints) {
        try {
          const res = await apiClient.get(endpoint, true);
          const payload = res?.data?.data || res?.data || res;
          if (payload && typeof payload === "object" && !Array.isArray(payload)) {
            setForm((prev) => ({
              ...prev,
              businessName:
                payload.nombre ||
                payload.name ||
                payload.business_name ||
                prev.businessName,
              slug: payload.slug || payload.codigo || prev.slug,
              taxId: payload.nit || payload.tax_id || prev.taxId,
              phone:
                payload.telefono ||
                payload.phone ||
                payload.telefono_contacto ||
                prev.phone,
              email:
                payload.email ||
                payload.correo ||
                payload.correo_contacto ||
                prev.email,
              address:
                payload.direccion || payload.address || prev.address,
              logoUrl:
                payload.logo_url ||
                payload.logo ||
                localSaved?.logoUrl ||
                prev.logoUrl,
              brandColor:
                payload.brand_color ||
                payload.color_principal ||
                localSaved?.brandColor ||
                prev.brandColor,
              openTime:
                String(
                  payload.open_time || payload.hora_apertura || prev.openTime
                ).slice(0, 5),
              closeTime:
                String(
                  payload.close_time || payload.hora_cierre || prev.closeTime
                ).slice(0, 5),
              slotIntervalMinutes: String(
                payload.slot_interval_minutes ??
                  payload.intervalo_minutos ??
                  prev.slotIntervalMinutes
              ),
              minAdvanceHours: String(
                payload.min_advance_hours ??
                  payload.anticipacion_horas ??
                  prev.minAdvanceHours
              ),
              cancellationHours: String(
                payload.cancellation_hours ??
                  payload.cancelacion_horas ??
                  prev.cancellationHours
              ),
              currency: payload.moneda || payload.currency || prev.currency,
              autoConfirmAppointments:
                typeof payload.auto_confirm === "boolean"
                  ? payload.auto_confirm
                  : prev.autoConfirmAppointments
            }));
            break;
          }
        } catch {
          // Si el endpoint no existe aún en backend, se mantiene la configuración local
        }
      }
    } finally {
      setLoading(false);
    }
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleLogoFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast(
        "Selecciona un archivo de imagen válido (PNG, JPG, WEBP)",
        "error"
      );
      e.target.value = "";
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      showToast("El logo no debe superar 1.5 MB", "error");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, logoUrl: reader.result }));
        showToast("Logo cargado. Recuerda guardar cambios.");
      }
    };
    reader.readAsDataURL(file);
  }

  function handleRemoveLogo() {
    setForm((prev) => ({ ...prev, logoUrl: "" }));
    showToast("Logo eliminado del formulario");
  }

  async function handleSaveSettings(e) {
    e.preventDefault();

    if (!form.businessName.trim()) {
      showToast("El nombre de la barbería es obligatorio", "error");
      return;
    }

    if (form.openTime && form.closeTime && form.openTime >= form.closeTime) {
      showToast("La hora de cierre debe ser posterior a la apertura", "error");
      return;
    }

    const normalizedData = {
      ...form,
      businessName: form.businessName.trim(),
      slug: form.slug.trim(),
      taxId: form.taxId.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim()
    };

    const apiPayload = {
      nombre: normalizedData.businessName,
      name: normalizedData.businessName,
      slug: normalizedData.slug,
      nit: normalizedData.taxId || null,
      telefono: normalizedData.phone || null,
      email: normalizedData.email || null,
      direccion: normalizedData.address || null,
      logo_url: normalizedData.logoUrl || null,
      brand_color: normalizedData.brandColor || "#2563eb",
      hora_apertura: `${normalizedData.openTime}:00`,
      hora_cierre: `${normalizedData.closeTime}:00`,
      slot_interval_minutes: Number(normalizedData.slotIntervalMinutes) || 30,
      min_advance_hours: Number(normalizedData.minAdvanceHours) || 0,
      cancellation_hours: Number(normalizedData.cancellationHours) || 0,
      moneda: normalizedData.currency || "COP",
      auto_confirm: Boolean(normalizedData.autoConfirmAppointments)
    };

    try {
      setSaving(true);
      saveLocalSettings(tenantId, normalizedData);

      if (tenantId) {
        try {
          await apiClient.put(
            `/tenants/${tenantId}/settings`,
            apiPayload,
            true
          );
          showToast("Configuración guardada correctamente");
          return;
        } catch {
          try {
            await apiClient.patch(`/tenants/${tenantId}`, apiPayload, true);
            showToast("Configuración actualizada correctamente");
            return;
          } catch {
            // Persistencia local activa para el tenant
          }
        }
      }

      showToast("Configuración guardada para el tenant");
    } catch (error) {
      console.error("Error guardando configuración:", error);
      showToast("No se pudo guardar la configuración", "error");
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    height: "44px",
    padding: "0 14px",
    borderRadius: "10px",
    border: "1.5px solid #cbd5e1",
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontSize: "14px",
    width: "100%",
    boxSizing: "border-box"
  };

  const labelStyle = {
    fontSize: "14px",
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: "6px",
    display: "block"
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    borderRadius: "18px",
    padding: "24px",
    boxShadow: "0 6px 18px rgba(15, 23, 42, 0.05)",
    border: "1px solid #e2e8f0"
  };

  return (
    <DashboardLayout>
      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px"
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "32px",
                fontWeight: "800",
                color: "#0f172a"
              }}
            >
              Configuración
            </h1>
            <p
              style={{
                margin: "6px 0 0",
                color: "#64748b",
                fontSize: "15px"
              }}
            >
              Identidad de marca, datos de contacto y reglas operativas de la barbería.
            </p>
          </div>

          <button
            type="submit"
            form="settings-form"
            disabled={saving || loading}
            style={{
              height: "44px",
              padding: "0 22px",
              borderRadius: "10px",
              border: "none",
              backgroundColor: form.brandColor || "#2563eb",
              color: "#ffffff",
              fontSize: "14px",
              fontWeight: "600",
              cursor: saving || loading ? "not-allowed" : "pointer"
            }}
          >
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </div>

        {loading ? (
          <div style={cardStyle}>Cargando configuración...</div>
        ) : (
          <form
            id="settings-form"
            onSubmit={handleSaveSettings}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
              gap: "22px"
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
              <div style={cardStyle}>
                <h2
                  style={{
                    margin: "0 0 18px",
                    fontSize: "19px",
                    fontWeight: "700",
                    color: "#0f172a"
                  }}
                >
                  Logo e identidad de marca
                </h2>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "18px",
                    flexWrap: "wrap",
                    marginBottom: "16px"
                  }}
                >
                  <div
                    style={{
                      width: "92px",
                      height: "92px",
                      borderRadius: "16px",
                      border: "1.5px dashed #cbd5e1",
                      backgroundColor: "#f8fafc",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0
                    }}
                  >
                    {form.logoUrl ? (
                      <img
                        src={form.logoUrl}
                        alt="Logo de la barbería"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          padding: "6px",
                          boxSizing: "border-box"
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: "34px" }}>💈</span>
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: "200px" }}>
                    <label
                      htmlFor="barbershop-logo-input"
                      style={{
                        display: "inline-block",
                        padding: "9px 14px",
                        borderRadius: "10px",
                        backgroundColor: "#eff6ff",
                        color: "#1d4ed8",
                        fontWeight: "600",
                        fontSize: "13px",
                        cursor: "pointer",
                        border: "1px solid #bfdbfe"
                      }}
                    >
                      Subir logo
                    </label>
                    <input
                      id="barbershop-logo-input"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleLogoFileChange}
                      style={{ display: "none" }}
                    />

                    {form.logoUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        style={{
                          marginLeft: "10px",
                          padding: "9px 12px",
                          borderRadius: "10px",
                          border: "1px solid #fecaca",
                          backgroundColor: "#fef2f2",
                          color: "#b91c1c",
                          fontWeight: "600",
                          fontSize: "13px",
                          cursor: "pointer"
                        }}
                      >
                        Quitar
                      </button>
                    )}

                    <p
                      style={{
                        margin: "8px 0 0",
                        fontSize: "12px",
                        color: "#64748b"
                      }}
                    >
                      PNG, JPG o WEBP. Máximo 1.5 MB.
                    </p>
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Color principal de marca</label>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <input
                      type="color"
                      value={form.brandColor}
                      onChange={(e) => handleChange("brandColor", e.target.value)}
                      style={{
                        width: "52px",
                        height: "42px",
                        padding: "2px",
                        borderRadius: "8px",
                        border: "1.5px solid #cbd5e1",
                        backgroundColor: "#ffffff",
                        cursor: "pointer"
                      }}
                    />
                    <input
                      type="text"
                      value={form.brandColor}
                      onChange={(e) => handleChange("brandColor", e.target.value)}
                      style={{ ...inputStyle, maxWidth: "160px" }}
                    />
                  </div>
                </div>
              </div>

              <div style={cardStyle}>
                <h2
                  style={{
                    margin: "0 0 18px",
                    fontSize: "19px",
                    fontWeight: "700",
                    color: "#0f172a"
                  }}
                >
                  Datos de la barbería
                </h2>

                <div
                  style={{ display: "flex", flexDirection: "column", gap: "16px" }}
                >
                  <div>
                    <label style={labelStyle}>Nombre comercial *</label>
                    <input
                      type="text"
                      value={form.businessName}
                      onChange={(e) =>
                        handleChange("businessName", e.target.value)
                      }
                      style={inputStyle}
                    />
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "12px"
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Identificador (Slug)</label>
                      <input
                        type="text"
                        value={form.slug}
                        onChange={(e) => handleChange("slug", e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>NIT / Identificación</label>
                      <input
                        type="text"
                        placeholder="Ej. 900.123.456-7"
                        value={form.taxId}
                        onChange={(e) => handleChange("taxId", e.target.value)}
                        style={inputStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Teléfono de contacto</label>
                    <input
                      type="text"
                      placeholder="Ej. 3001234567"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Correo electrónico</label>
                    <input
                      type="email"
                      placeholder="contacto@barbershop.co"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Dirección principal</label>
                    <input
                      type="text"
                      placeholder="Ej. Cra. 10 # 12-34"
                      value={form.address}
                      onChange={(e) => handleChange("address", e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={cardStyle}>
              <h2
                style={{
                  margin: "0 0 18px",
                  fontSize: "19px",
                  fontWeight: "700",
                  color: "#0f172a"
                }}
              >
                Horario y reglas de agenda
              </h2>

              <div
                style={{ display: "flex", flexDirection: "column", gap: "16px" }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px"
                  }}
                >
                  <div>
                    <label style={labelStyle}>Hora apertura</label>
                    <input
                      type="time"
                      value={form.openTime}
                      onChange={(e) => handleChange("openTime", e.target.value)}
                      style={inputStyle}
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>Hora cierre</label>
                    <input
                      type="time"
                      value={form.closeTime}
                      onChange={(e) => handleChange("closeTime", e.target.value)}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div>
                  <label style={labelStyle}>Intervalo de turnos (minutos)</label>
                  <select
                    value={form.slotIntervalMinutes}
                    onChange={(e) =>
                      handleChange("slotIntervalMinutes", e.target.value)
                    }
                    style={inputStyle}
                  >
                    <option value="15">15 minutos</option>
                    <option value="30">30 minutos</option>
                    <option value="45">45 minutos</option>
                    <option value="60">60 minutos</option>
                  </select>
                </div>

                <div>
                  <label style={labelStyle}>
                    Anticipación mínima de reserva (horas)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="168"
                    value={form.minAdvanceHours}
                    onChange={(e) =>
                      handleChange("minAdvanceHours", e.target.value)
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    Límite para cancelar cita (horas antes)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="168"
                    value={form.cancellationHours}
                    onChange={(e) =>
                      handleChange("cancellationHours", e.target.value)
                    }
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={labelStyle}>Moneda del sistema</label>
                  <select
                    value={form.currency}
                    onChange={(e) => handleChange("currency", e.target.value)}
                    style={inputStyle}
                  >
                    <option value="COP">COP — Peso colombiano</option>
                    <option value="USD">USD — Dólar estadounidense</option>
                  </select>
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    marginTop: "6px",
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#0f172a",
                    cursor: "pointer"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.autoConfirmAppointments}
                    onChange={(e) =>
                      handleChange("autoConfirmAppointments", e.target.checked)
                    }
                  />
                  Confirmar reservas automáticamente al agendar
                </label>
              </div>
            </div>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}