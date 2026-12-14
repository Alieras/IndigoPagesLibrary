
import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { getBookById } from "../services/bookService";
import type { Book } from "../types/book";

function BookDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [book, setBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) {
      setError("No se proporcionó un identificador de libro.");
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    const loadBook = async () => {
      try {
        setIsLoading(true);
        setError("");

        const data = await getBookById(id);

        if (isMounted) {
          setBook(data);
        }
      } catch (error) {
        console.error("Error al cargar el libro:", error);

        if (isMounted) {
          setError("No se pudo cargar la información del libro.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadBook();

    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <section className="p-6 lg:p-8">
      <button
        type="button"
        onClick={() => navigate("/catalogo")}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-text)]"
      >
        <ArrowLeft size={17} />
        Volver al catálogo
      </button>

      {isLoading ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            Cargando información del libro...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-12 text-center">
          <p className="font-medium text-[var(--color-text)]">
            {error}
          </p>

          <button
            type="button"
            onClick={() => navigate("/catalogo")}
            className="mt-4 rounded-xl bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            Regresar al catálogo
          </button>
        </div>
      ) : book ? (
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-card)] lg:p-8">
          <div className="flex flex-col gap-8 lg:flex-row">
            {/* Cover */}
            <div className="flex h-80 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[var(--color-surface-elevated)] lg:w-56">
              {book.coverImageUrl ? (
                <img
                  src={book.coverImageUrl}
                  alt={`Portada de ${book.title}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-48 w-36 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-primary)] shadow-md">
                  <BookOpen
                    size={52}
                    strokeWidth={1.5}
                    className="text-[var(--color-secondary)]"
                  />
                </div>
              )}
            </div>

            {/* Information */}
            <div className="min-w-0 flex-1">
              <span className="inline-flex rounded-full bg-[var(--color-secondary)]/15 px-3 py-1 text-xs font-medium text-[var(--color-secondary)]">
                {book.formatName || "Libro"}
              </span>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-[var(--color-text)] lg:text-3xl">
                {book.title}
              </h1>

              <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                {book.authors.length > 0
                  ? book.authors
                      .map((author) => `${author.firstName} ${author.lastName}`)
                      .join(", ")
                  : "Autor no registrado"}
              </p>

              {/* Categories */}
              <div className="mt-5 flex flex-wrap gap-2">
                {book.categories.map((category) => (
                  <span
                    key={category.id}
                    className="rounded-full bg-[var(--color-secondary)]/15 px-3 py-1 text-xs font-medium text-[var(--color-secondary)]"
                  >
                    {category.name}
                  </span>
                ))}
              </div>

              {/* Book details */}
              <div className="mt-8 grid gap-x-8 gap-y-6 border-t border-[var(--color-border)] pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    ISBN
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.isbn}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Editorial
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.publisherName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Formato
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.formatName}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Idioma
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.language}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Año de publicación
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.publicationYear}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    Número de páginas
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">
                    {book.pageCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="mt-10 border-t border-[var(--color-border)] pt-8">
            <h2 className="text-lg font-semibold text-[var(--color-text)]">
              Descripción
            </h2>

            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--color-text-muted)]">
              {book.description || "No hay una descripción registrada para este libro."}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default BookDetailsPage;
