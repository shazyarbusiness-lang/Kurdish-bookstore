import { Router, type IRouter } from "express";
import healthRouter from "./health";
import booksRouter from "./books";
import authRouter from "./auth";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

router.use(healthRouter);
router.use(booksRouter);
router.use(authRouter);

router.use("/admin/books", requireAdminAuth);

export default router;
