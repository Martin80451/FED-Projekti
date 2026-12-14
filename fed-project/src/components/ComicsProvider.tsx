"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { initialComics, type Comic } from "@/lib/comics";

type NewComic = Omit<Comic, "BookId">;

type ComicsContextValue = {
  comics: Comic[];
  addComic: (comic: NewComic) => void;
  updateComic: (comic: Comic) => void;
  removeComic: (bookId: number) => void;
};

const ComicsContext = createContext<ComicsContextValue | null>(null);

export function ComicsProvider({ children }: { children: ReactNode }) {
  const [comics, setComics] = useState(initialComics);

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
      value={{ comics, addComic, updateComic, removeComic }}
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
