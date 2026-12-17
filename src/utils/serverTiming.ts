import type { ServerResponse } from "node:http";

const sanitizeToken = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, "-");

export const appendServerTiming = (
  response: ServerResponse | undefined,
  name: string,
  durationMs: number,
) => {
  if (!response || response.headersSent) return;

  const metric = `${sanitizeToken(name)};dur=${Math.max(0, durationMs).toFixed(1)}`;
  const current = response.getHeader("Server-Timing");
  const values = Array.isArray(current)
    ? current.map(String)
    : current
      ? [String(current)]
      : [];

  response.setHeader("Server-Timing", [...values, metric].join(", "));
};
