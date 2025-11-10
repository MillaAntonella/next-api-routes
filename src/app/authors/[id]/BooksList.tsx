"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/lib/toast";
import { BookOpen, Trash2, Info } from "lucide-react";

type Book = {
  id: string;
  title: string;
  publishedYear?: number;
  genre?: string;
  pages?: number;
  description?: string;
};

export default function BooksList({ books }: { books: Book[] }) {
  const router = useRouter();
  const { showToast } = useToast();

  async function handleDeleteBook(bookId: string, bookTitle: string) {
    if (!confirm(`¿Estás seguro de eliminar "${bookTitle}"?`)) return;

    const res = await fetch(`/api/books/${bookId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      showToast("Libro eliminado exitosamente", "success");
      router.refresh();
    } else {
      showToast("Error al eliminar libro", "error");
    }
  }

  if (books.length === 0)
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 shadow-sm text-amber-800 text-sm">
        📚 No hay libros registrados para este autor.
      </div>
    );

  return (
    <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2 text-amber-800">
        <BookOpen className="w-5 h-5 text-amber-700" />
        Libros del Autor
      </h2>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        {books.map((book) => (
          <div
            key={book.id}
            className="border border-gray-200 rounded-lg p-4 flex justify-between items-start hover:bg-amber-50 transition"
          >
            {/* Información del libro */}
            <div className="flex-1">
              <h3 className="font-medium text-gray-800 text-base">{book.title}</h3>

              <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-600">
                {book.publishedYear && (
                  <span className="bg-gray-100 border border-gray-200 px-2 py-1 rounded">
                    <strong>Año:</strong> {book.publishedYear}
                  </span>
                )}
                {book.genre && (
                  <span className="bg-gray-100 border border-gray-200 px-2 py-1 rounded">
                    {book.genre}
                  </span>
                )}
                {book.pages && (
                  <span className="bg-gray-100 border border-gray-200 px-2 py-1 rounded">
                    {book.pages} páginas
                  </span>
                )}
              </div>

              {book.description && (
                <p className="text-gray-600 text-sm mt-3 line-clamp-3">
                  {book.description}
                </p>
              )}
            </div>

            {/* Acciones */}
            <div className="flex gap-2 ml-4">
              <Link
                href={`/books/${book.id}`}
                className="p-2 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700 transition"
                title="Ver detalles"
              >
                <Info className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => handleDeleteBook(book.id, book.title)}
                className="p-2 rounded bg-red-100 hover:bg-red-200 text-red-700 transition"
                title="Eliminar libro"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
