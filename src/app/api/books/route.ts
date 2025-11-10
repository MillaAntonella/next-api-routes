import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/books - Crear un nuevo libro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, isbn, publishedYear, genre, pages, authorId } = body;

    // Validaciones
    if (!title || !authorId) {
      return NextResponse.json(
        { error: "El título y el autor son obligatorios" },
        { status: 400 }
      );
    }

    // Crear el libro
    const book = await prisma.book.create({
      data: {
        title,
        description: description || null,
        isbn: isbn || null,
        publishedYear: publishedYear ? parseInt(publishedYear) : null,
        genre: genre || null,
        pages: pages ? parseInt(pages) : null,
        authorId,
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

    return NextResponse.json(book, { status: 201 });
  } catch (error: unknown) {
    console.error("Error creating book:", error);

    // Manejar error de clave foránea (autor no existe)
    if (error && typeof error === "object" && "code" in error && error.code === "P2003") {
      return NextResponse.json(
        { error: "El autor especificado no existe" },
        { status: 400 }
      );
    }

    // Manejar error de ISBN único
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
      return NextResponse.json(
        { error: "El ISBN ya está registrado" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Error al crear el libro" },
      { status: 500 }
    );
  }
}

// GET /api/books - Obtener todos los libros (opcional)
export async function GET() {
  try {
    const books = await prisma.book.findMany({
      include: {
        author: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(books);
  } catch (error: unknown) {
    console.error("Error fetching books:", error);
    return NextResponse.json(
      { error: "Error al obtener los libros" },
      { status: 500 }
    );
  }
}
