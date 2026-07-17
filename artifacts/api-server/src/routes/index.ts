import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import transactionsRouter from "./transactions";
import goalsRouter from "./goals";
import investmentsRouter from "./investments";
import assistantRouter from "./assistant";
import rewardsRouter from "./rewards";
import accountsRouter from "./accounts";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(transactionsRouter);
router.use(goalsRouter);
router.use(investmentsRouter);
router.use(assistantRouter);
router.use(rewardsRouter);
router.use(accountsRouter);

export default router;
