"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import CreateBookForm from "./createBookForm";
import { BookCardSkeleton } from "@/components/Skeleton";
import { useToast } from "@/lib/toast";
import { BookOpen, Search, Filter, Trash2, Eye, User } from "lucide-react";

type Props = {
  initialAuthors: { id: string; name: string }[];
  initialGenres: string[];
};

type Book = {
  id: string;
  title: string;
  publishedYear?: number | null;
  genre?: string | null;
  author?: { id: string; name: string } | null;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export default function BooksClient({ initialAuthors, initialGenres }: Props) {
  const { showToast } = useToast();
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [sortBy, setSortBy] = useState<"title" | "publishedYear" | "createdAt">("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Book[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });

  async function runSearch() {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (genre) params.set("genre", genre);
    if (authorId) params.set("authorId", authorId);
    params.set("page", String(page));
    params.set("limit", String(limit));
    params.set("sortBy", sortBy);
    params.set("order", order);

    const endpoint = `/api/books/search?${params.toString()}`;
    const res = await fetch(endpoint, { cache: "no-store" });
    const json = await res.json();
    setData(json.data ?? []);
    setPagination(json.pagination ?? {});
    setLoading(false);
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (genre) params.set("genre", genre);
      if (authorId) params.set("authorId", authorId);
      params.set("page", String(page));
      params.set("limit", String(limit));
      params.set("sortBy", sortBy);
      params.set("order", order);

      const endpoint = `/api/books/search?${params.toString()}`;
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        const json = await res.json();
        if (mounted) {
          setData(json.data ?? []);
          setPagination(json.pagination ?? {});
        }
      } catch (error) {
        console.error("Error fetching books:", error);
        if (mounted) setData([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [q, genre, authorId, sortBy, order, page, limit]);

  async function handleDeleteBook(bookId: string) {
    if (!confirm("¿Estás seguro de eliminar este libro?")) return;
    const res = await fetch(`/api/books/${bookId}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Libro eliminado exitosamente", "success");
      runSearch();
    } else {
      showToast("Error al eliminar libro", "error");
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-gray-800">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        
        {/* Encabezado */}
        <header className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen className="w-10 h-10 text-amber-700" />
            <h1 className="text-3xl font-serif text-amber-800">Catálogo de Libros</h1>
          </div>
          <Link
            href="/"
            className="text-sm text-gray-600 hover:text-amber-700 transition border border-gray-300 px-4 py-2 rounded-lg hover:border-amber-700"
          >
            ← Volver al inicio
          </Link>
        </header>

        {/* Formulario de creación */}
        <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4 text-amber-800">
            Registrar nuevo libro
          </h2>
          <CreateBookForm authors={initialAuthors} onSuccess={runSearch} />
        </section>

        {/* Filtros de búsqueda */}
        <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-amber-700" />
            <h2 className="text-lg font-semibold text-amber-800">Filtros de búsqueda</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Buscar por título</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => {
                    setPage(1);
                    setQ(e.target.value);
                  }}
                  placeholder="Escribe el título..."
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Género</label>
              <select
                value={genre}
                onChange={(e) => {
                  setPage(1);
                  setGenre(e.target.value);
                }}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-500"
              >
                <option value="">Todos los géneros</option>
                {initialGenres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Autor</label>
              <select
                value={authorId}
                onChange={(e) => {
                  setPage(1);
                  setAuthorId(e.target.value);
                }}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-amber-500"
              >
                <option value="">Todos los autores</option>
                {initialAuthors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Ordenar por</label>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "title" | "publishedYear" | "createdAt")
                }
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                <option value="createdAt">Fecha de creación</option>
                <option value="title">Título</option>
                <option value="publishedYear">Año de publicación</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Orden</label>
              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as "asc" | "desc")}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                <option value="desc">Descendente</option>
                <option value="asc">Ascendente</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">Resultados por página</label>
              <select
                value={limit}
                onChange={(e) => {
                  setPage(1);
                  setLimit(parseInt(e.target.value));
                }}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                {[5, 10, 20, 50].map((n) => (
                  <option key={n} value={n}>
                    {n} libros
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Lista de libros */}
        <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-amber-800">
              Libros encontrados
            </h2>
            <span className="text-sm text-gray-600">
              Total: {pagination.total ?? 0} libros
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <BookCardSkeleton key={i} />
              ))}
            </div>
          ) : data.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {data.map((b: Book) => (
                <div
                  key={b.id}
                  className="border border-gray-200 rounded-lg p-4 flex justify-between items-center hover:bg-amber-50 transition"
                >
                  <div className="flex-1">
                    <div className="font-medium text-gray-800 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-amber-700" />
                      {b.title}
                      {b.publishedYear && (
                        <span className="text-sm text-gray-500">({b.publishedYear})</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600 mt-1 flex items-center gap-2">
                      {b.genre && <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded">{b.genre}</span>}
                      {b.author && (
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {b.author.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/books/${b.id}`}
                      className="p-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-700"
                      title="Ver detalles"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    {b.author && (
                      <Link
                        href={`/authors/${b.author.id}`}
                        className="p-1 rounded bg-blue-100 hover:bg-blue-200 text-blue-700"
                        title="Ver autor"
                      >
                        <User className="w-4 h-4" />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteBook(b.id)}
                      className="p-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                      title="Eliminar libro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12">
              <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No se encontraron libros</p>
            </div>
          )}
        </section>

        {/* Paginación */}
        {data.length > 0 && (
          <section className="flex justify-center items-center gap-4">
            <button
              type="button"
              disabled={!pagination.hasPrev}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-800 transition"
            >
              ← Anterior
            </button>

            <div className="text-sm text-gray-700">
              Página <span className="font-semibold">{pagination.page ?? page}</span> de{" "}
              <span className="font-semibold">{pagination.totalPages ?? 1}</span>
            </div>

            <button
              type="button"
              disabled={!pagination.hasNext}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-amber-800 transition"
            >
              Siguiente →
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
