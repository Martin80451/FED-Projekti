"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { initialComics, type Comic } from "@/lib/comics";
import { useAuth } from "@/components/AuthProvider";
import fetchHandler from "@/utils/fetchHandler";

type NewComic = Omit<Comic, "BookId">;

type BackendComic = {
  bookId: string;
  category: string;
  price: number;
  title: string;
  authors: string;
  publisher: string;
  publicationYear: number | null;
  condition: string | null;
};

type ComicsContextValue = {
  comics: Comic[];
  isLoading: boolean;
  error: Error | null;
  addComic: (comic: NewComic) => void;
  updateComic: (comic: Comic) => void;
  removeComic: (bookId: number) => void;
};

const ComicsContext = createContext<ComicsContextValue | null>(null);

export function ComicsProvider({ children }: { children: ReactNode }) {
  const [comics, setComics] = useState(initialComics);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();

    fetchHandler<{ data: BackendComic[] }>("/api/comics", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((response) => {
        const uniqueComics = response.data.filter(
          (comic, index, comics) =>
            comics.findIndex((item) => item.bookId === comic.bookId) === index,
        );

        setComics(
          uniqueComics.map((comic) => ({
            BookId: Number(comic.bookId.match(/\d+$/)?.[0] ?? 0),
            BackendId: comic.bookId,
            Category: comic.category,
            Price: comic.price,
            Title: comic.title,
            Authors: comic.authors,
            Publisher: comic.publisher,
            PublicationYear: comic.publicationYear ?? 0,
            Condition: comic.condition ?? "Unknown",
          })),
        );
        setError(null);
      })
      .catch((fetchError: unknown) => {
        if (fetchError instanceof Error && fetchError.name === "AbortError") {
          return;
        }
        setError(
          fetchError instanceof Error
            ? fetchError
            : new Error("Failed to load comics."),
        );
      })
      .finally(() => setIsLoading(false));

    return () => controller.abort();
  }, [token]);

  function addComic(comic: NewComic) {
    setComics((currentComics) => [
      ...currentComics,
      {
        ...comic,
        BookId: Math.max(0, ...currentComics.map((item) => item.BookId)) + 1, // These are automatically added in the backend and are string uuids
      },
    ]);
  }

  function updateComic(updatedComic: Comic) {
    setComics((currentComics) =>
      currentComics.map((comic) =>
        comic.BookId === updatedComic.BookId ? updatedComic : comic,
      ),
    );
  }

  function removeComic(bookId: number) {
    setComics((currentComics) =>
      currentComics.filter((comic) => comic.BookId !== bookId),
    );
  }

  return (
    <ComicsContext.Provider
      value={{ comics, isLoading, error, addComic, updateComic, removeComic }}
    >
      {children}
    </ComicsContext.Provider>
  );
}

export function useComics() {
  const context = useContext(ComicsContext);

  if (!context) {
    throw new Error("useComics must be used within a ComicsProvider.");
  }

  return context;
}
