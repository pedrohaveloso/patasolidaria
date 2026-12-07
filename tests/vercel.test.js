import { expect, it } from "vite-plus/test";
import handler from "../api/index.js";
import { app } from "../server/app.js";

it("exports the Express app as the Vercel function handler", () => {
  expect(handler).toBe(app);
});
