import { useEffect, useState } from "react";
import DashboardLayout from "../layouts/DashboardLayout";

import {
  getClients,
  createClient,
  updateClient,
  deleteClient
} from "../services/clientService";

import "../styles/CustomersPage.css";

export default function CustomersPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [toast, setToast] =
    useState(null);

  const [isEditing, setIsEditing] =
    useState(false);

  const [editingClient, setEditingClient] =
    useState(null);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    notes: ""
  });

  useEffect(() => {
    loadClients();
  }, []);

  async function loadClients() {
    try {
      const response =
        await getClients();

      setClients(response.data || []);
    } catch (error) {
      console.error(error);

      showToast(
        "Error cargando clientes",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  function showToast(
    message,
    type = "success"
  ) {
    setToast({
      message,
      type
    });

    setTimeout(() => {
      setToast(null);
    }, 3000);
  }

  function resetForm() {
    setForm({
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      notes: ""
    });

    setEditingClient(null);
    setIsEditing(false);
  }

  function handleNewClient() {
    resetForm();
    setShowModal(true);
  }

  function handleEditClient(client) {
    setIsEditing(true);

    setEditingClient(client);

    setForm({
      first_name:
        client.first_name || "",
      last_name:
        client.last_name || "",
      email: client.email || "",
      phone: client.phone || "",
      notes: client.notes || ""
    });

    setShowModal(true);
  }

  async function handleSaveClient() {
    try {
      if (
        !form.first_name.trim() ||
        !form.last_name.trim() ||
        !form.phone.trim()
      ) {
        showToast(
          "Nombre, apellido y teléfono son obligatorios",
          "error"
        );

        return;
      }

      if (isEditing) {
        await updateClient(
          editingClient.id,
          form
        );

        showToast(
          "Cliente actualizado correctamente"
        );
      } else {
        await createClient(form);

        showToast(
          "Cliente creado correctamente"
        );
      }

      await loadClients();

      setShowModal(false);

      resetForm();

    } catch (error) {
      console.error(error);

      showToast(
        error.message ||
          "Error procesando cliente",
        "error"
      );
    }
  }

  async function handleDeleteClient(
    clientId
  ) {
    const confirmed =
      window.confirm(
        "¿Desea eliminar este cliente?"
      );

    if (!confirmed) return;

    try {
      await deleteClient(clientId);

      await loadClients();

      showToast(
        "Cliente eliminado correctamente"
      );
    } catch (error) {
      console.error(error);

      showToast(
        error.message,
        "error"
      );
    }
  }

  const filteredClients =
    clients.filter((client) => {
      const text = `
      ${client.first_name}
      ${client.last_name}
      ${client.email || ""}
      ${client.phone || ""}
    `.toLowerCase();

      return text.includes(
        search.toLowerCase()
      );
    });

  return (
    <DashboardLayout>
      {toast && (
        <div
          className={`toast ${toast.type}`}
        >
          {toast.message}
        </div>
      )}

      <div className="customers-page">

        <div className="customers-header">
          <div>
            <h1>
              👥 Gestión de Clientes
            </h1>

            <p>
              Administra y fideliza los
              clientes de tu barbería.
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleNewClient}
          >
            ➕ Nuevo Cliente
          </button>
        </div>

        <div className="kpi-grid">

          <div className="kpi-card blue">
            <span>
              Total Clientes
            </span>

            <h2>
              {clients.length}
            </h2>
          </div>

          <div className="kpi-card green">
            <span>
              Con Email
            </span>

            <h2>
              {
                clients.filter(
                  (c) => c.email
                ).length
              }
            </h2>
          </div>

          <div className="kpi-card purple">
            <span>
              Contactables
            </span>

            <h2>
              {
                clients.filter(
                  (c) => c.phone
                ).length
              }
            </h2>
          </div>

          <div className="kpi-card orange">
            <span>
              Nuevos Mes
            </span>

            <h2>
              {clients.length}
            </h2>
          </div>

        </div>

        <div className="table-card">

          <div className="table-toolbar">

            <input
              type="text"
              placeholder="🔍 Buscar cliente..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

          <table
            className="customers-table"
          >
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="4">
                    Cargando clientes...
                  </td>
                </tr>
              ) : filteredClients.length ===
                0 ? (
                <tr>
                  <td colSpan="4">
                    No hay clientes registrados
                  </td>
                </tr>
              ) : (
                filteredClients.map(
                  (client) => (
                    <tr
                      key={client.id}
                    >
                      <td>

                        <div className="client-cell">

                          <div className="avatar">
                            {client.first_name?.charAt(
                              0
                            )}
                          </div>

                          <div>
                            <strong>
                              {
                                client.first_name
                              }{" "}
                              {
                                client.last_name
                              }
                            </strong>

                            <div className="subtitle">
                              Cliente registrado
                            </div>
                          </div>

                        </div>

                      </td>

                      <td>
                        {client.email ||
                          "-"}
                      </td>

                      <td>
                        {client.phone}
                      </td>

                      <td>

                        <div className="actions">

                          <button
                            className="edit-btn"
                            onClick={() =>
                              handleEditClient(
                                client
                              )
                            }
                          >
                            ✏️
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() =>
                              handleDeleteClient(
                                client.id
                              )
                            }
                          >
                            🗑️
                          </button>

                        </div>

                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

        {showModal && (
          <div className="modal-overlay">

            <div className="modal">

              <h2>
                {isEditing
                  ? "✏️ Editar Cliente"
                  : "👤 Nuevo Cliente"}
              </h2>

              <div className="modal-grid">

                <input
                  placeholder="Nombre"
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      first_name:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Apellido"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      last_name:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email:
                        e.target.value
                    })
                  }
                />

                <input
                  placeholder="Teléfono"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone:
                        e.target.value
                    })
                  }
                />

              </div>

              <textarea
                placeholder="Notas"
                value={form.notes}
                onChange={(e) =>
                  setForm({
                    ...form,
                    notes:
                      e.target.value
                  })
                }
              />

              <div className="modal-actions">

                <button
                  className="btn-secondary"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </button>

                <button
                  className="btn-primary"
                  onClick={
                    handleSaveClient
                  }
                >
                  {isEditing
                    ? "Actualizar Cliente"
                    : "Guardar Cliente"}
                </button>

              </div>

            </div>

          </div>
        )}

      </div>
    </DashboardLayout>
  );
}