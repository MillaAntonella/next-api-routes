"use client";

import { useEffect, useState } from "react";
import { BookOpen, Users, Plus, Trash2, Eye, Mail } from "lucide-react";
import Link from "next/link";

// Tipo para Author
type Author = {
  id: string;
  name: string;
  email: string;
  bio?: string | null;
  nationality?: string | null;
  birthYear?: number | null;
  _count?: { books: number };
  books?: unknown[];
};

// Mock toast
const showToast = (message: string, type: string) => {
  console.log(`${type}: ${message}`);
};

export default function LibraryDashboard() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  async function loadAuthors() {
    setLoading(true);
    try {
      const res = await fetch("/api/authors");
      if (res.ok) {
        const json = await res.json();
        setAuthors(Array.isArray(json) ? json : []);
      } else {
        showToast("Error al cargar autores", "error");
        setAuthors([]);
      }
    } catch {
      showToast("Error de conexión", "error");
      setAuthors([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAuthors();
  }, []);

  async function onCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormErrors({});

    const form = e.currentTarget as HTMLFormElement & {
      name: { value: string };
      email: { value: string };
      bio: { value: string };
      nationality: { value: string };
      birthYear: { value: string };
    };

    const errors: Record<string, string> = {};

    if (!form.name.value.trim()) errors.name = "El nombre es requerido";
    if (!form.email.value.trim()) {
      errors.email = "El email es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) {
      errors.email = "Email inválido";
    }

    if (form.birthYear.value && (isNaN(Number(form.birthYear.value)) || Number(form.birthYear.value) < 1000)) {
      errors.birthYear = "Año inválido";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const body = {
      name: form.name.value,
      email: form.email.value,
      bio: form.bio.value || null,
      nationality: form.nationality.value || null,
      birthYear: form.birthYear.value || null,
    };

    const res = await fetch("/api/authors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      form.reset();
      loadAuthors();
      showToast("Autor creado exitosamente", "success");
    } else {
      showToast("Error al crear autor", "error");
    }
  }

  async function onDelete(id: string, name: string) {
    if (!confirm(`¿Eliminar autor "${name}"?`)) return;

    const res = await fetch(`/api/authors/${id}`, { method: "DELETE" });
    if (res.ok) {
      loadAuthors();
      showToast("Autor eliminado", "success");
    } else {
      showToast("No se pudo eliminar", "error");
    }
  }

  const totalAuthors = authors.length;
  const totalBooks = authors.reduce(
    (acc, a) => acc + (a._count?.books ?? a.books?.length ?? 0),
    0
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-gray-800">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">

        {/* Encabezado */}
        <header className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <BookOpen className="w-10 h-10 text-amber-700" />
            <h1 className="text-3xl font-serif text-amber-800">Biblioteca Central</h1>
          </div>
          <p className="text-gray-600 text-sm">
            Administración de autores y libros — Archivo literario digital
          </p>
        </header>

        {/* Estadísticas */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4 text-center shadow-sm">
            <Users className="w-6 h-6 mx-auto text-amber-700 mb-1" />
            <div className="text-xl font-semibold">{totalAuthors}</div>
            <p className="text-sm text-gray-600">Autores registrados</p>
          </div>
          <div className="bg-white border border-gray-200 rounded-xl p-4 text-center shadow-sm">
            <BookOpen className="w-6 h-6 mx-auto text-amber-700 mb-1" />
            <div className="text-xl font-semibold">{totalBooks}</div>
            <p className="text-sm text-gray-600">Libros en colección</p>
          </div>
          <Link 
            href="/books"
            className="bg-white border border-gray-200 rounded-xl p-4 text-center shadow-sm hover:bg-amber-50 hover:border-amber-700 transition cursor-pointer group"
          >
            <Eye className="w-6 h-6 mx-auto text-amber-700 mb-1 group-hover:scale-110 transition" />
            <p className="text-sm text-gray-800 font-medium">Explorar catálogo</p>
            <p className="text-xs text-gray-500 mt-1">Ver todos los libros →</p>
          </Link>
        </div>

        {/* Formulario + Lista */}
        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Formulario */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-amber-700" />
              Nuevo Autor
            </h2>

            <form onSubmit={onCreate} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Nombre completo *</label>
                <input
                  name="name"
                  className={`w-full border rounded-lg p-2 text-sm ${
                    formErrors.name ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.name && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Correo electrónico *</label>
                <input
                  name="email"
                  type="email"
                  className={`w-full border rounded-lg p-2 text-sm ${
                    formErrors.email ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {formErrors.email && (
                  <p className="text-xs text-red-600 mt-1">{formErrors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Biografía</label>
                <textarea
                  name="bio"
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg p-2 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Nacionalidad</label>
                  <input
                    name="nationality"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Año nacimiento</label>
                  <input
                    name="birthYear"
                    type="number"
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-amber-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-amber-800 transition"
              >
                Guardar autor
              </button>
            </form>
          </div>

          {/* Lista */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-700" />
              Autores registrados
            </h2>

            {loading ? (
              <p className="text-gray-500 text-sm">Cargando...</p>
            ) : authors.length === 0 ? (
              <p className="text-gray-500 text-sm italic">No hay autores aún.</p>
            ) : (
              <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
                {authors.map((a) => (
                  <div
                    key={a.id}
                    className="border border-gray-200 rounded-lg p-3 text-sm flex justify-between items-center hover:bg-amber-50 transition"
                  >
                    <div>
                      <div className="font-medium text-gray-800">{a.name}</div>
                      <div className="text-gray-500 text-xs flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {a.email}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => (window.location.href = `/authors/${a.id}`)}
                        className="p-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(a.id, a.name)}
                        className="p-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
