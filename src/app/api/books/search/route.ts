import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// GET /api/books/search - Buscar libros con paginación y filtros
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // Parámetros de búsqueda
    const search = searchParams.get("search") || "";
    const genre = searchParams.get("genre") || "";
    const authorId = searchParams.get("authorId") || "";

    // Parámetros de paginación
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Parámetros de ordenamiento
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const order = searchParams.get("order") || "desc";

    // Construir filtros
    const where: Prisma.BookWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { isbn: { contains: search, mode: "insensitive" } },
      ];
    }

    if (genre) {
      where.genre = { contains: genre, mode: "insensitive" };
    }

    if (authorId) {
      where.authorId = authorId;
    }

    // Obtener total de registros
    const total = await prisma.book.count({ where });

    // Obtener libros con paginación
    const books = await prisma.book.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: order,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    // Calcular información de paginación
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrev = page > 1;

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    });
  } catch (error: unknown) {
    console.error("Error searching books:", error);
    return NextResponse.json(
      { error: "Error al buscar libros" },
      { status: 500 }
    );
  }
}
