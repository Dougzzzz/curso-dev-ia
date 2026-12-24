import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
const HOME_TITLE = "Titulo Inexistente";
const NOT_FOUND_PATH = "/rota-que-nao-existe-smoke-test";

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else
        reject(
          new Error(`${command} ${args.join(" ")} falhou (código ${code})`),
        );
    });
  });
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

async function waitForServer(baseUrl, server, logs) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(
        `Servidor encerrou antes de ficar pronto:\n${logs.join("")}`,
      );
    }
    try {
      const response = await fetch(baseUrl, {
        signal: AbortSignal.timeout(1000),
      });
      if (response.status > 0) return;
    } catch {
      // Servidor ainda está subindo.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Tempo esgotado aguardando o servidor:\n${logs.join("")}`);
}

async function stopServer(server) {
  if (server.exitCode !== null || server.killed) return;
  const exited = new Promise((resolve) => server.once("exit", resolve));
  server.kill("SIGTERM");
  const timeout = setTimeout(() => server.kill("SIGKILL"), 5000);
  await exited;
  clearTimeout(timeout);
}

async function main() {
  await run("npm", ["run", "build"]);

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const logs = [];
  const server = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    {
      cwd: root,
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  server.stdout.on("data", (chunk) => logs.push(chunk.toString()));
  server.stderr.on("data", (chunk) => logs.push(chunk.toString()));

  process.once("SIGINT", () => {
    void stopServer(server).finally(() => process.exit(130));
  });
  process.once("SIGTERM", () => {
    void stopServer(server).finally(() => process.exit(143));
  });

  try {
    await waitForServer(baseUrl, server, logs);

    const home = await fetch(baseUrl);
    const html = await home.text();
    const title = html.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
    if (home.status !== 200) {
      throw new Error(`GET / esperava 200, recebeu ${home.status}`);
    }
    if (!title.includes(HOME_TITLE)) {
      throw new Error(
        `GET / esperava título contendo "${HOME_TITLE}", recebeu "${title}"`,
      );
    }
    console.log(`✔ GET / → ${home.status}, título: "${title}"`);

    const missing = await fetch(`${baseUrl}${NOT_FOUND_PATH}`);
    if (missing.status !== 404) {
      throw new Error(
        `GET ${NOT_FOUND_PATH} esperava 404, recebeu ${missing.status}`,
      );
    }
    console.log(`✔ GET ${NOT_FOUND_PATH} → ${missing.status}`);

    console.log("Todos os checks passaram.");
  } finally {
    await stopServer(server);
    console.log("Servidor de teste desligado.");
  }
}

main().catch((error) => {
  console.error(`✖ ${error.message}`);
  process.exitCode = 1;
});
