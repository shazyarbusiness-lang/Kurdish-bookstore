import { Router } from "express";
import { db, booksTable } from "@workspace/db";
import { eq, ilike, or, and, sql, desc } from "drizzle-orm";
import {
  ListBooksQueryParams,
  AdminListBooksQueryParams,
  CreateBookBody,
  UpdateBookBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/books/stats", async (req, res) => {
  try {
    const rows = await db
      .select({ type: booksTable.type, count: sql<number>`count(*)::int` })
      .from(booksTable)
      .groupBy(booksTable.type);

    const total = rows.reduce((sum, r) => sum + r.count, 0);
    const physical = rows.find((r) => r.type === "physical")?.count ?? 0;
    const pdf = rows.find((r) => r.type === "pdf")?.count ?? 0;

    res.json({ total, physical, pdf });
  } catch (err) {
    req.log.error({ err }, "Failed to get book stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/books", async (req, res) => {
  try {
    const params = ListBooksQueryParams.parse(req.query);
    const { category, search } = params;

    const filters = [];

    if (category && category !== "all") {
      filters.push(eq(booksTable.type, category));
    }

    if (search) {
      filters.push(
        or(
          ilike(booksTable.title, `%${search}%`),
          ilike(booksTable.author, `%${search}%`),
        )!,
      );
    }

    const rows = await db
      .select()
      .from(booksTable)
      .where(filters.length > 0 ? and(...filters) : undefined)
      .orderBy(desc(booksTable.createdAt));

    const books = rows.map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      description: b.description,
      type: b.type,
      coverImage: b.coverImage,
      pdfUrl: b.pdfUrl ?? null,
      createdAt: b.createdAt.toISOString(),
    }));

    res.json(books);
  } catch (err) {
    req.log.error({ err }, "Failed to list books");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/books/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [book] = await db.select().from(booksTable).where(eq(booksTable.id, id));
    if (!book) { res.status(404).json({ error: "Book not found" }); return; }

    res.json({
      id: book.id,
      title: book.title,
      author: book.author,
      description: book.description,
      type: book.type,
      coverImage: book.coverImage,
      pdfUrl: book.pdfUrl ?? null,
      createdAt: book.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get book");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/admin/books", async (req, res) => {
  try {
    const params = AdminListBooksQueryParams.parse(req.query);
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const offset = (page - 1) * limit;

    const [rows, [{ count }]] = await Promise.all([
      db.select().from(booksTable).orderBy(desc(booksTable.createdAt)).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)::int` }).from(booksTable),
    ]);

    const books = rows.map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      description: b.description,
      type: b.type,
      coverImage: b.coverImage,
      pdfUrl: b.pdfUrl ?? null,
      createdAt: b.createdAt.toISOString(),
    }));

    res.json({ books, total: count, page, limit });
  } catch (err) {
    req.log.error({ err }, "Failed to admin list books");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/admin/books", async (req, res) => {
  try {
    const input = CreateBookBody.parse(req.body);

    const [book] = await db
      .insert(booksTable)
      .values({
        title: input.title,
        author: input.author,
        description: input.description,
        type: input.type,
        coverImage: input.coverImage,
        pdfUrl: input.pdfUrl ?? null,
      })
      .returning();

    res.status(201).json({
      id: book.id,
      title: book.title,
      author: book.author,
      description: book.description,
      type: book.type,
      coverImage: book.coverImage,
      pdfUrl: book.pdfUrl ?? null,
      createdAt: book.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create book");
    res.status(400).json({ error: "Validation error" });
  }
});

router.put("/admin/books/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const input = UpdateBookBody.parse(req.body);

    const updateData: Partial<typeof booksTable.$inferInsert> = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.author !== undefined) updateData.author = input.author;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.type !== undefined) updateData.type = input.type;
    if (input.coverImage !== undefined) updateData.coverImage = input.coverImage;
    if (input.pdfUrl !== undefined) updateData.pdfUrl = input.pdfUrl;

    const [book] = await db
      .update(booksTable)
      .set(updateData)
      .where(eq(booksTable.id, id))
      .returning();

    if (!book) { res.status(404).json({ error: "Book not found" }); return; }

    res.json({
      id: book.id,
      title: book.title,
      author: book.author,
      description: book.description,
      type: book.type,
      coverImage: book.coverImage,
      pdfUrl: book.pdfUrl ?? null,
      createdAt: book.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update book");
    res.status(400).json({ error: "Validation error" });
  }
});

router.delete("/admin/books/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

    const [deleted] = await db.delete(booksTable).where(eq(booksTable.id, id)).returning();
    if (!deleted) { res.status(404).json({ error: "Book not found" }); return; }

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete book");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
