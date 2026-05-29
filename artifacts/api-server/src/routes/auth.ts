import { Router } from "express";
import { AdminLoginBody } from "@workspace/api-zod";

const router = Router();

router.post("/admin/auth/login", (req, res) => {
  try {
    const body = AdminLoginBody.parse(req.body);

    const expectedUsername = process.env.ADMIN_USERNAME;
    const expectedPassword = process.env.ADMIN_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
      req.log.error("ADMIN_USERNAME or ADMIN_PASSWORD env vars not set");
      res.status(500).json({ error: "Server misconfiguration" });
      return;
    }

    if (body.username === expectedUsername && body.password === expectedPassword) {
      req.session.adminAuthenticated = true;
      res.json({ authenticated: true });
    } else {
      res.status(401).json({ authenticated: false });
    }
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(400).json({ error: "Invalid request" });
  }
});

router.post("/admin/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ authenticated: false });
  });
});

router.get("/admin/auth/me", (req, res) => {
  res.json({ authenticated: req.session.adminAuthenticated === true });
});

export default router;
