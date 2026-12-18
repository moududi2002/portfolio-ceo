// pm2 start deploy/ecosystem.config.cjs
const { join } = require("node:path");
const root = join(__dirname, "..");

module.exports = {
  apps: [
    {
      name: "anichur-portfolio-api", // port 4029
      cwd: join(root, "apps/api"),
      script: "dist/main.js",
      max_memory_restart: "400M",
    },
    {
      name: "anichur-portfolio-web", // port 3029
      cwd: join(root, "apps/web"),
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3029 -H 127.0.0.1",
      env: { NODE_ENV: "production" },
      max_memory_restart: "600M",
    },
  ],
};
