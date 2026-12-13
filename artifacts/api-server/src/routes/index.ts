import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import productRouter from "./products";
import orderRouter from "./orders";
import storageRouter from "./storage";
import stylistRouter from "./stylist";
import undertoneColorsRouter from "./undertone-colors";
import discountsRouter from "./discounts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(productRouter);
router.use(orderRouter);
router.use(storageRouter);
router.use(stylistRouter);
router.use(undertoneColorsRouter);
router.use(discountsRouter);

export default router;
