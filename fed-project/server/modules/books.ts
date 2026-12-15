import { Router, Request, Response, NextFunction } from "express";
import { sendOk, sendCreated, sendNoContent } from "../response";
import { requireAuth } from "../middleware/requireAuth";
import {
  getComicBookQuery,
  getComicBooksQuery,
  addComicBookQuery,
  modifyComicBookQuery,
  deleteComicBookQuery,
} from "../queries/booksQueries";
import { faker } from "@faker-js/faker";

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

    sendOk(res, await getComicBooksQuery(req.params));
  } catch (err) {
    next(err);
  }
}

async function getComicBook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    sendOk(res, await getComicBookQuery(req.body.isbn));
  } catch (err) {
    next(err);
  }
}

async function addComicBook(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    sendCreated(
      res,
      await addComicBookQuery(req.body),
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
    const isbn = req.params.isbn as string;
    const comicBook = getComicBookQuery(isbn);
    if (!comicBook) {
      return void res
        .status(404)
        .json({ error: "Comic book not found", statusCode: 404 });
    }
    sendOk(
      res,
      modifyComicBookQuery(req.body, isbn),
      "Comic book updated successfully!",
    );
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
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    const isbn = req.params.isbn as string;
    const comicBook = getComicBookQuery(isbn);
    if (!comicBook) {
      return void res
        .status(404)
        .json({ error: "Comic book not found", statusCode: 404 });
    }
    await deleteComicBookQuery(isbn);
    sendNoContent(res);
  } catch (err) {
    next(err);
  }
}
