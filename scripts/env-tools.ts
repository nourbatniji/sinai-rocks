import fs from "node:fs";
import readline from "node:readline/promises";
import { Writable } from "node:stream";

// Shared by the scripts that ask for a secret and write it to .env.

const FILE = ".env";

// Asks a question in the terminal. With "secret", what is typed does not show.
export async function ask(question: string, secret = false): Promise<string> {
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const rl = readline.createInterface({
    input: process.stdin,
    output: secret ? silent : process.stdout,
    terminal: true,
  });
  if (secret) process.stdout.write(question);
  const answer = await rl.question(secret ? "" : question);
  rl.close();
  if (secret) process.stdout.write("\n");
  return answer;
}

// Sets these lines in .env and leaves the others as they are.
export function writeEnv(values: Record<string, string>) {
  let env = fs.existsSync(FILE) ? fs.readFileSync(FILE, "utf8") : "";
  for (const [name, value] of Object.entries(values)) {
    const line = `${name}=${value}`;
    const existing = new RegExp(`^${name}=.*$`, "m");
    if (existing.test(env)) env = env.replace(existing, () => line);
    else env = `${env}${env && !env.endsWith("\n") ? "\n" : ""}${line}\n`;
  }
  fs.writeFileSync(FILE, env);
}
