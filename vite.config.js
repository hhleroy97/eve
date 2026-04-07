import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function unit01ApiPlugin(mode) {
  const env = loadEnv(mode, process.cwd(), "");
  const apiKey = env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY;

  return {
    name: "unit01-api",
    configureServer(server) {
      server.middlewares.use("/api/unit-01", async (req, res) => {
        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        if (!apiKey) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Missing ANTHROPIC_API_KEY in .env" }));
          return;
        }

        let body = "";

        req.on("data", (chunk) => {
          body += chunk;
        });

        req.on("end", async () => {
          try {
            const payload = JSON.parse(body || "{}");
            const anthropicResponse = await fetch("https://api.anthropic.com/v1/messages", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-api-key": apiKey,
                "anthropic-version": "2023-06-01",
              },
              body: JSON.stringify({
                model: payload.model || "claude-sonnet-4-20250514",
                max_tokens: payload.maxTokens || 1000,
                system: payload.systemPrompt,
                messages: payload.messages || [],
              }),
            });

            if (!anthropicResponse.ok) {
              const errorText = await anthropicResponse.text();
              res.statusCode = anthropicResponse.status;
              res.setHeader("Content-Type", "application/json");
              res.end(
                JSON.stringify({
                  error: "Anthropic request failed",
                  details: errorText,
                })
              );
              return;
            }

            const data = await anthropicResponse.json();
            const reply =
              data.content?.find((block) => block.type === "text")?.text?.trim() || "...";

            res.statusCode = 200;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ reply }));
          } catch (error) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: "UNIT-01 local API error",
                details: error instanceof Error ? error.message : "Unknown error",
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), unit01ApiPlugin(mode)],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
}));
