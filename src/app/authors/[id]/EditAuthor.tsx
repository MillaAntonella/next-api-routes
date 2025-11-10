"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/lib/toast";
import { useState } from "react";
import { Save } from "lucide-react";

type Author = {
  id: string;
  name: string;
  email: string;
  bio?: string | null;
  nationality?: string | null;
  birthYear?: number | null;
};

export default function EditAuthor({ author }: { author: Author }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});

    const form = e.currentTarget as HTMLFormElement & {
      name: { value: string };
      email: { value: string };
      bio: { value: string };
      nationality: { value: string };
      birthYear: { value: string };
    };

    // Validación
    const validationErrors: Record<string, string> = {};

    if (!form.name.value.trim()) validationErrors.name = "El nombre es requerido";
    if (!form.email.value.trim()) {
      validationErrors.email = "El email es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) {
      validationErrors.email = "Email inválido";
    }

    if (
      form.birthYear.value &&
      (isNaN(Number(form.birthYear.value)) ||
        Number(form.birthYear.value) < 1000 ||
        Number(form.birthYear.value) > new Date().getFullYear())
    ) {
      validationErrors.birthYear = "Año inválido";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast("Por favor corrige los errores del formulario", "error");
      return;
    }

    const body = {
      name: form.name.value,
      email: form.email.value,
      bio: form.bio.value || null,
      nationality: form.nationality.value || null,
      birthYear: form.birthYear.value || null,
    };

    const res = await fetch(`/api/authors/${author.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.refresh();
      showToast("Autor actualizado exitosamente", "success");
    } else {
      showToast("Error al actualizar autor", "error");
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-amber-800">
        <Save className="w-5 h-5 text-amber-700" />
        Editar información del autor
      </h2>

      <form onSubmit={onSave} className="space-y-4">
        {/* Nombre */}
        <div>
          <label className="block text-sm text-gray-700 mb-1">Nombre completo *</label>
          <input
            name="name"
            defaultValue={author.name}
            placeholder="Nombre"
            className={`w-full border rounded-lg p-2 text-sm ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm text-gray-700 mb-1">Correo electrónico *</label>
          <input
            name="email"
            type="email"
            defaultValue={author.email}
            placeholder="Email"
            className={`w-full border rounded-lg p-2 text-sm ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
        </div>

        {/* Bio */}
        <div>
          <label className="block text-sm text-gray-700 mb-1">Biografía</label>
          <textarea
            name="bio"
            defaultValue={author.bio ?? ""}
            rows={2}
            placeholder="Escribe una breve biografía..."
            className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-none"
          />
        </div>

        {/* Nacionalidad y Año */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-gray-700 mb-1">Nacionalidad</label>
            <input
              name="nationality"
              defaultValue={author.nationality ?? ""}
              placeholder="Ej. Perú"
              className="w-full border border-gray-300 rounded-lg p-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-700 mb-1">Año de nacimiento</label>
            <input
              name="birthYear"
              defaultValue={author.birthYear ?? ""}
              type="number"
              placeholder="Ej. 1980"
              className={`w-full border rounded-lg p-2 text-sm ${
                errors.birthYear ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.birthYear && (
              <p className="text-xs text-red-600 mt-1">{errors.birthYear}</p>
            )}
          </div>
        </div>

        {/* Botón guardar */}
        <button
          type="submit"
          className="w-full bg-amber-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-amber-800 transition"
        >
          Guardar cambios
        </button>
      </form>
    </div>
  );
}
