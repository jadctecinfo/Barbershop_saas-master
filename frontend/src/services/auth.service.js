const API_URL = "http://localhost:5000/api/auth"; // Ajusta el puerto según tu backend

export async function registerBarbershopService(formData) {
  // Transformamos el estado plano del formulario a la estructura anidada { barbershop, admin }
  const payload = {
    barbershop: {
      nombre: formData.barbershopName,
      nit: formData.nit,
      telefono: formData.barbershopPhone,
      whatsapp: formData.whatsapp || null
    },
    admin: {
      nombre: formData.adminName,
      apellido: formData.adminLastName,
      email: formData.adminEmail,
      telefono: formData.adminPhone,
      password: formData.password
    }
  };

  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Error al registrar la barbería");
  }

  return data;
}