"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/lib/toast";

type CreateBookFormProps = {
  authors: { id: string; name: string }[];
  onSuccess?: () => void;
};

export default function CreateBookForm({ authors, onSuccess }: CreateBookFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isbn: "",
    publishedYear: "",
    genre: "",
    pages: "",
    authorId: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});

    const validationErrors: Record<string, string> = {};

    if (!formData.title.trim()) validationErrors.title = "El título es requerido";
    if (!formData.description.trim()) validationErrors.description = "La descripción es requerida";
    if (!formData.isbn.trim()) validationErrors.isbn = "El ISBN es requerido";

    if (!formData.publishedYear) {
      validationErrors.publishedYear = "El año de publicación es requerido";
    } else {
      const year = Number(formData.publishedYear);
      if (isNaN(year) || year < 1000 || year > new Date().getFullYear()) {
        validationErrors.publishedYear = "Año inválido";
      }
    }

    if (!formData.genre.trim()) validationErrors.genre = "El género es requerido";

    if (!formData.pages) {
      validationErrors.pages = "El número de páginas es requerido";
    } else {
      const pages = Number(formData.pages);
      if (isNaN(pages) || pages < 1) validationErrors.pages = "Número de páginas inválido";
    }

    if (!formData.authorId) validationErrors.authorId = "Debes seleccionar un autor";

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast("Por favor completa todos los campos correctamente", "error");
      return;
    }

    const res = await fetch("/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: formData.title,
        description: formData.description,
        isbn: formData.isbn,
        publishedYear: Number(formData.publishedYear),
        genre: formData.genre,
        pages: Number(formData.pages),
        authorId: formData.authorId,
      }),
    });

    if (res.ok) {
      setFormData({
        title: "",
        description: "",
        isbn: "",
        publishedYear: "",
        genre: "",
        pages: "",
        authorId: "",
      });
      router.refresh();
      showToast("Libro creado exitosamente", "success");
      if (onSuccess) onSuccess();
    } else {
      // Mostrar mensaje de error específico del servidor
      const errorData = await res.json().catch(() => ({ error: "Error desconocido" }));
      showToast(errorData.error || "Error al crear libro", "error");
      
      // Si es un error de ISBN duplicado, marcar el campo
      if (res.status === 409 && errorData.error?.includes("ISBN")) {
        setErrors({ isbn: errorData.error });
      }
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-gray-700 mb-1">Título *</label>
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Título del libro"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.title ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.title && <p className="text-red-600 text-xs mt-1">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">ISBN *</label>
          <input
            name="isbn"
            value={formData.isbn}
            onChange={handleChange}
            placeholder="978-3-16-148410-0"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.isbn ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.isbn && <p className="text-red-600 text-xs mt-1">{errors.isbn}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-700 mb-1">Descripción *</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={2}
          placeholder="Breve descripción del libro..."
          className={`w-full border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 ${
            errors.description ? "border-red-500" : "border-gray-300"
          }`}
        />
        {errors.description && <p className="text-red-600 text-xs mt-1">{errors.description}</p>}
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm text-gray-700 mb-1">Año publicación *</label>
          <input
            name="publishedYear"
            type="number"
            value={formData.publishedYear}
            onChange={handleChange}
            placeholder="1985"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.publishedYear ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.publishedYear && (
            <p className="text-red-600 text-xs mt-1">{errors.publishedYear}</p>
          )}
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">Género *</label>
          <input
            name="genre"
            value={formData.genre}
            onChange={handleChange}
            placeholder="Ficción, Novela..."
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.genre ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.genre && <p className="text-red-600 text-xs mt-1">{errors.genre}</p>}
        </div>

        <div>
          <label className="block text-sm text-gray-700 mb-1">Páginas *</label>
          <input
            name="pages"
            type="number"
            value={formData.pages}
            onChange={handleChange}
            placeholder="350"
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.pages ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.pages && <p className="text-red-600 text-xs mt-1">{errors.pages}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-700 mb-1">Autor *</label>
        <select
          name="authorId"
          value={formData.authorId}
          onChange={handleChange}
          className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
            errors.authorId ? "border-red-500" : "border-gray-300"
          }`}
        >
          <option value="">Seleccionar autor</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        {errors.authorId && <p className="text-red-600 text-xs mt-1">{errors.authorId}</p>}
      </div>

      <button
        type="submit"
        className="w-full bg-amber-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-amber-800 transition"
      >
        Guardar libro
      </button>
    </form>
  );
}
