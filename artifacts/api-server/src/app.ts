import express, { type Express } from "express";
import pinoHttp from "pino-http";
import router from "./routes";
import { logger } from "./lib/logger";
import { parseCookies, loadSession } from "./lib/auth";
import { ZodError } from "zod";
import { rateLimit } from "express-rate-limit";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use("/api", rateLimit({ windowMs: 60000, limit: 300, standardHeaders: "draft-7", legacyHeaders: false, message: { error: "Please slow down.", errorAr: "جرّبي مرة ثانية بعد شوي." } }));
app.use((req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.get("origin");
    const host = req.get("x-forwarded-host") || req.get("host");
    if (origin && new URL(origin).host !== host) {
      res.status(403).json({ error: "Request origin is not allowed.", errorAr: "مصدر الطلب غير مسموح." }); return;
    }
    if (req.get("sec-fetch-site") === "cross-site") {
      res.status(403).json({ error: "Cross-site requests are not allowed.", errorAr: "الطلب من موقع آخر غير مسموح." }); return;
    }
  }
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use(parseCookies);
app.use(loadSession);

app.use("/api", router);
app.use("/api", (_req, res) => { res.status(404).json({ error: "Not found.", errorAr: "الصفحة غير موجودة." }); });
app.use((err: unknown, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof ZodError || (err instanceof Error && err.name === "ZodError")) {
    if (err instanceof ZodError) req.log.warn({ issues: err.issues.map((issue) => ({ path: issue.path, code: issue.code })) }, "Request validation failed");
    res.status(400).json({ error: "Please check the form fields and try again.", errorAr: "راجعي البيانات المدخلة وحاولي مرة ثانية." }); return;
  }
  const e = err as {status?:number;code?:string};
  if (e.code === "23505") { res.status(409).json({error:"This entry already exists. Please refresh and try again.",errorAr:"هذه البيانات موجودة، حدّثي الصفحة وحاولي مرة ثانية."}); return; }
  req.log.error({ err }, "Request failed");
  res.status(e.status && e.status >= 400 && e.status < 500 ? e.status : 500).json({ error: "We couldn't complete this request. Please try again.", errorAr: "ما قدرنا نكمل الطلب، جرّبي مرة ثانية." });
});

export default app;
