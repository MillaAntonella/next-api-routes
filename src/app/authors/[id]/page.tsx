// app/authors/[id]/page.tsx
import Link from "next/link";
import EditAuthor from "./EditAuthor";
import BooksList from "./BooksList";
import { prisma } from "@/lib/prisma";
import { BookOpen, TrendingUp, Calendar, FileText, Award } from "lucide-react";

export const revalidate = 60; // ISR
export const dynamic = 'force-dynamic'; // Forzar renderizado dinámico

async function getAuthor(id: string) {
  try {
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: { createdAt: 'desc' }
        },
      },
    });

    if (!author) throw new Error("Autor no encontrado");

    // Calcular estadísticas
    let stats = null;
    if (author.books.length > 0) {
      const booksWithPages = author.books.filter(b => b.pages);
      const avgPages = booksWithPages.length > 0
        ? Math.round(booksWithPages.reduce((sum, b) => sum + (b.pages || 0), 0) / booksWithPages.length)
        : 0;

      const sortedByYear = [...author.books].filter(b => b.publishedYear).sort((a, b) => (a.publishedYear || 0) - (b.publishedYear || 0));
      const sortedByPages = [...author.books].filter(b => b.pages).sort((a, b) => (a.pages || 0) - (b.pages || 0));
      
      const genres = Array.from(new Set(author.books.map(b => b.genre).filter(Boolean)));

      stats = {
        totalBooks: author.books.length,
        averagePages: avgPages,
        firstBook: sortedByYear.length > 0 ? { title: sortedByYear[0].title, year: sortedByYear[0].publishedYear } : null,
        latestBook: sortedByYear.length > 0 ? { title: sortedByYear[sortedByYear.length - 1].title, year: sortedByYear[sortedByYear.length - 1].publishedYear } : null,
        longestBook: sortedByPages.length > 0 ? { title: sortedByPages[sortedByPages.length - 1].title, pages: sortedByPages[sortedByPages.length - 1].pages } : null,
        shortestBook: sortedByPages.length > 0 ? { title: sortedByPages[0].title, pages: sortedByPages[0].pages } : null,
        genres,
      };
    }

    return {
      detail: author,
      stats,
    };
  } catch (error) {
    console.error('Error loading author:', error);
    throw error;
  }
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { detail, stats } = await getAuthor(id);

  return (
    <div className="min-h-screen bg-neutral-50 text-gray-800">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
        
        {/* Encabezado */}
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif text-amber-800">{detail.name}</h1>
            <p className="text-sm text-gray-600 mt-1">
              {detail.email} {detail.nationality && `• ${detail.nationality}`} 
              {detail.birthYear && ` • Nacido en ${detail.birthYear}`}
            </p>
          </div>
          <Link 
            href="/" 
            className="text-sm text-gray-600 hover:text-amber-700 transition border border-gray-300 px-4 py-2 rounded-lg hover:border-amber-700"
          >
            ← Volver al inicio
          </Link>
        </header>

        {/* Biografía */}
        {detail.bio && (
          <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-3 text-amber-800">Biografía</h2>
            <p className="text-sm text-gray-700 leading-relaxed">{detail.bio}</p>
          </section>
        )}

        {/* Formulario de edición */}
        <section>
          <EditAuthor author={detail} />
        </section>
        
        {/* Estadísticas */}
        {stats ? (
          <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-amber-800">
              <TrendingUp className="w-5 h-5 text-amber-700" />
              Estadísticas literarias
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-gray-200 p-4 rounded-lg bg-amber-50">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-4 h-4 text-amber-700" />
                  <p className="text-xs text-gray-600">Total de Libros</p>
                </div>
                <p className="text-3xl font-bold text-amber-800">{stats.totalBooks}</p>
              </div>
              
              <div className="border border-gray-200 p-4 rounded-lg bg-emerald-50">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-emerald-700" />
                  <p className="text-xs text-gray-600">Promedio de Páginas</p>
                </div>
                <p className="text-3xl font-bold text-emerald-700">{stats.averagePages}</p>
              </div>
              
              {stats.firstBook && (
                <div className="border border-gray-200 p-4 rounded-lg bg-purple-50">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-purple-700" />
                    <p className="text-xs text-gray-600">Primer Libro</p>
                  </div>
                  <p className="text-sm font-semibold text-purple-700">{stats.firstBook.title}</p>
                  <p className="text-xs text-gray-500 mt-1">Año {stats.firstBook.year}</p>
                </div>
              )}
              
              {stats.latestBook && (
                <div className="border border-gray-200 p-4 rounded-lg bg-blue-50">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar className="w-4 h-4 text-blue-700" />
                    <p className="text-xs text-gray-600">Último Libro</p>
                  </div>
                  <p className="text-sm font-semibold text-blue-700">{stats.latestBook.title}</p>
                  <p className="text-xs text-gray-500 mt-1">Año {stats.latestBook.year}</p>
                </div>
              )}
            </div>

            {stats.genres && stats.genres.length > 0 && (
              <div className="border border-gray-200 p-4 rounded-lg">
                <p className="text-sm text-gray-700 font-medium mb-3">Géneros literarios</p>
                <div className="flex flex-wrap gap-2">
                  {stats.genres.filter((g): g is string => g !== null).map((genre) => (
                    <span
                      key={genre}
                      className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-medium"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {stats.longestBook && stats.shortestBook && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-gray-200 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-amber-700" />
                    <p className="text-xs text-gray-600">Libro Más Extenso</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{stats.longestBook.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.longestBook.pages} páginas</p>
                </div>
                
                <div className="border border-gray-200 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Award className="w-4 h-4 text-teal-700" />
                    <p className="text-xs text-gray-600">Libro Más Breve</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-800">{stats.shortestBook.title}</p>
                  <p className="text-xs text-gray-500 mt-1">{stats.shortestBook.pages} páginas</p>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="bg-amber-50 border border-amber-200 p-6 rounded-xl">
            <p className="text-amber-800 text-sm">
              📚 Este autor aún no tiene libros registrados. Agrega el primer libro para ver las estadísticas.
            </p>
          </section>
        )}

        {/* Lista de libros */}
        <BooksList books={detail.books.map(b => ({
          ...b,
          publishedYear: b.publishedYear ?? undefined,
          description: b.description ?? undefined,
          genre: b.genre ?? undefined,
          pages: b.pages ?? undefined,
        }))} />
      </div>
    </div>
  );
}