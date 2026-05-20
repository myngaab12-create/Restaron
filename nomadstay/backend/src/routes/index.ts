import { Router, type IRouter } from "express";
import healthRouter from "./health";
import roomsRouter from "./rooms";
import bookingsRouter from "./bookings";
import foodRouter from "./food";
import reviewsRouter from "./reviews";
import openaiRouter from "./openai-conversations";
import authRouter from "./auth";
import adminRouter from "./admin";
import userRouter from "./user";
import barmenRouter from "./barmen";
import { requireAdmin, requireAuth, requireBarmen } from "../middlewares/auth";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(authRouter);
router.use("/admin", requireAdmin, adminRouter);
router.use("/user", requireAuth, userRouter);
router.use("/barmen", requireBarmen, barmenRouter);
router.use(healthRouter);
router.use(roomsRouter);
router.use(bookingsRouter);
router.use(foodRouter);
router.use(reviewsRouter);
router.use("/openai", openaiRouter);
router.use(chatRouter);

export default router;
