import { Router, Request, Response, NextFunction } from "express";
import { sendOk, sendCreated, sendNoContent } from "../response";
import { requireAuth } from "../middleware/requireAuth";
import { requireEmployee } from "../middleware/requireEmployee";
import { faker } from "@faker-js/faker";

import db from "@/../../server/data/createDatabase";

const router = Router();

router.get("/", requireAuth, getComicBooks);
router.get("/:id", requireAuth, getComicBook);
router.post("/", requireAuth, addComicBook);
router.post("/:id", requireAuth, modifyComicBook);
router.delete("/:id", requireAuth, deleteComicBook);

export default router;

async function getComicBooks(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const comicBooksQuery = db.prepare(
      "SELECT * FROM ComicBooks WHERE BookId = (?)",
    );

    sendOk(res, await comicBooksQuery.all(req.body.BookId));
  } catch (err) {
    next(err);
  }
}

async function getComicBook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const comicBookQuery = db.prepare(
      "SELECT * FROM ComicBooks WHERE ISBN = (?)",
    );

    sendOk(res, await comicBookQuery.get(req.body.ISBN));
  } catch (err) {
    next(err);
  }
}

async function addComicBook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const bookId = faker.string.uuid({ version: 7 });
    const isbn = faker.commerce.isbn();
    const data = { isbn, ...req.body, bookId };
    const comicBookAddQuery = db.prepare(
      "INSERT INTO ComicBooks VALUES (@ISBN, @Format, @Publisher, @PublicationYear, @Condition, @Language, @Status, @BookId)",
    );
    sendCreated(
      res,
      await comicBookAddQuery.run(data),
      "Comic book added successfully!",
    );
  } catch (err) {
    next(err);
  }
}

async function modifyComicBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const { ...fields } = req.params;
  } catch (err) {
    next(err);
  }
}

async function deleteComicBook(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const isbn = req.params.isbn as string;
    const comicBookQuery = db.prepare(
      "SELECT * FROM ComicBooks WHERE ISBN = (?)",
    );
    const comicBook = comicBookQuery.run(isbn);
    if (!comicBook) {
      return void res
        .status(404)
        .json({ error: "Comic book not found", statusCode: 404 });
    }
    const deleteBookQuery = db.prepare(
      "DELETE FROM ComicBooks WHERE ISBN = (?)",
    );
    await deleteBookQuery.run();
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
}
