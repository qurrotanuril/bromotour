import "dotenv/config";
import * as readline from "node:readline";
import * as bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma";

interface CliArgs {
  name?: string;
  username?: string;
  email?: string;
  phone?: string;
  update: boolean;
  help: boolean;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 100;
const BCRYPT_ROUNDS = 10;

function printHelp(): void {
  console.log(`
Mount Bromo Trip — Super Admin Bootstrap CLI

Usage:
  npx tsx scripts/bootstrap-superadmin.ts [options]

Options:
  --name <name>      Full name for the Super Admin account
  --email <email>    Login email address for the Super Admin account
  --phone <phone>    Optional phone / WhatsApp number
  --update           Update an existing SUPER_ADMIN matching --email (never touches ADMIN/other roles)
  -h, --help         Show this help message

Security notes:
  - Do NOT pass passwords via CLI flags; enter the password at the hidden terminal prompt
    (or via BOOTSTRAP_SUPERADMIN_PASSWORD for non-interactive runs).
  - Existing ADMIN and other non-SUPER_ADMIN accounts are never modified or deleted.
`);
}

function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { update: false, help: false };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];

    if (token === "-h" || token === "--help") {
      args.help = true;
      continue;
    }

    if (token === "--update") {
      args.update = true;
      continue;
    }

    if (token === "--password" || token.startsWith("--password=") || token === "-p") {
      throw new Error(
        "Passing passwords via CLI flags is disabled for security. Use the hidden terminal prompt instead."
      );
    }

    if (token.startsWith("--name=")) {
      args.name = token.slice("--name=".length);
      continue;
    }
    if (token === "--name" && argv[i + 1]) {
      args.name = argv[++i];
      continue;
    }

    if (token.startsWith("--username=")) {
      args.username = token.slice("--username=".length);
      continue;
    }
    if (token === "--username" && argv[i + 1]) {
      args.username = argv[++i];
      continue;
    }

    if (token.startsWith("--email=")) {
      args.email = token.slice("--email=".length);
      continue;
    }
    if (token === "--email" && argv[i + 1]) {
      args.email = argv[++i];
      continue;
    }

    if (token.startsWith("--phone=")) {
      args.phone = token.slice("--phone=".length);
      continue;
    }
    if (token === "--phone" && argv[i + 1]) {
      args.phone = argv[++i];
      continue;
    }

    throw new Error(`Unknown or incomplete option: ${token}. Run with --help for usage.`);
  }

  return args;
}

class TerminalPrompt {
  private pipedIterator: AsyncIterator<string> | null = null;
  private pipedRl: readline.Interface | null = null;

  private readRawLine(question: string, hidden: boolean): Promise<string> {
    return new Promise((resolve, reject) => {
      const stdin = process.stdin;
      const wasRaw = Boolean(stdin.isRaw);
      let buffer = "";
      let ignoreNextLf = false;

      process.stdout.write(question);
      stdin.setRawMode(true);
      stdin.resume();
      stdin.setEncoding("utf8");

      const cleanup = () => {
        stdin.removeListener("data", onData);
        try {
          stdin.setRawMode(wasRaw);
        } catch {
          // Ignore if stream closed
        }
        stdin.pause();
      };

      const onData = (chunk: string) => {
        for (let idx = 0; idx < chunk.length; idx += 1) {
          const ch = chunk[idx];

          if (ignoreNextLf && ch === "\n") {
            ignoreNextLf = false;
            continue;
          }
          ignoreNextLf = false;

          // Ctrl+C
          if (ch === "\u0003") {
            cleanup();
            process.stdout.write("\n");
            reject(new Error("Operation cancelled by user."));
            return;
          }

          // Enter (\r or \n)
          if (ch === "\r" || ch === "\n") {
            if (ch === "\r" && chunk[idx + 1] === "\n") {
              ignoreNextLf = true;
            }
            cleanup();
            process.stdout.write("\n");
            resolve(buffer);
            return;
          }

          // Backspace / DEL
          if (ch === "\u007f" || ch === "\b") {
            if (buffer.length > 0) {
              buffer = buffer.slice(0, -1);
              if (!hidden) {
                process.stdout.write("\b \b");
              }
            }
            continue;
          }

          // Ignore other control characters (e.g. escape sequences)
          if (ch.charCodeAt(0) < 32) {
            continue;
          }

          buffer += ch;
          if (!hidden) {
            process.stdout.write(ch);
          }
        }
      };

      stdin.on("data", onData);
    });
  }

  private async readPipedLine(question: string): Promise<string> {
    if (!this.pipedRl) {
      this.pipedRl = readline.createInterface({
        input: process.stdin,
        terminal: false,
      });
      this.pipedIterator = this.pipedRl[Symbol.asyncIterator]();
    }
    process.stdout.write(question);
    const next = await this.pipedIterator!.next();
    if (next.done) {
      throw new Error("Unexpected end of input stream.");
    }
    return next.value;
  }

  async ask(question: string, hidden = false): Promise<string> {
    if (process.stdin.isTTY) {
      return await this.readRawLine(question, hidden);
    }
    return await this.readPipedLine(question);
  }

  close(): void {
    if (this.pipedRl) {
      this.pipedRl.close();
      this.pipedRl = null;
      this.pipedIterator = null;
    }
  }
}

function getSanitizedDatabaseTarget(): string {
  const rawUrl = process.env.DATABASE_URL;
  if (!rawUrl) {
    throw new Error("DATABASE_URL is not configured. Please check your .env file.");
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error("DATABASE_URL is not a valid PostgreSQL connection URL.");
  }

  if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
    throw new Error(
      `Refusing to run against local host (${parsed.hostname}). Configure .env to point to your Supabase database.`
    );
  }

  return `${parsed.hostname}${parsed.port ? `:${parsed.port}` : ""}${parsed.pathname}`;
}

function validateName(raw: string): string {
  const clean = raw.trim();
  if (clean.length < 2) {
    throw new Error("Name must be at least 2 characters.");
  }
  if (clean.length > 120) {
    throw new Error("Name must not exceed 120 characters.");
  }
  return clean;
}

function validateEmail(raw: string): string {
  const clean = raw.trim().toLowerCase();
  if (!EMAIL_REGEX.test(clean)) {
    throw new Error("Invalid email format.");
  }
  return clean;
}

function validatePassword(raw: string): string {
  if (raw.length < MIN_PASSWORD_LENGTH || raw.length > MAX_PASSWORD_LENGTH) {
    throw new Error(
      `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters.`
    );
  }
  return raw;
}

async function promptUntilValid(
  prompter: TerminalPrompt,
  label: string,
  validator: (val: string) => string,
  hidden = false
): Promise<string> {
  while (true) {
    const answer = await prompter.ask(label, hidden);
    try {
      return validator(answer);
    } catch (err) {
      console.error(`  ! ${err instanceof Error ? err.message : String(err)}`);
    }
  }
}

async function main(): Promise<void> {
  const cli = parseArgs(process.argv.slice(2));
  if (cli.help) {
    printHelp();
    return;
  }

  const dbTarget = getSanitizedDatabaseTarget();
  console.log("=== Mount Bromo Trip — Super Admin Bootstrap ===");
  console.log(`Target database: ${dbTarget}`);
  console.log("Note: Staff sign-in (/admin/login) uses Email + Password.\n");

  const prompter = new TerminalPrompt();

  try {
    const rawName = cli.name ?? process.env.BOOTSTRAP_SUPERADMIN_NAME ?? cli.username;
    const rawEmail = cli.email ?? process.env.BOOTSTRAP_SUPERADMIN_EMAIL;
    const rawPhone = cli.phone ?? process.env.BOOTSTRAP_SUPERADMIN_PHONE;
    const rawEnvPassword = process.env.BOOTSTRAP_SUPERADMIN_PASSWORD;

    if (cli.username) {
      console.log(
        "Info: User schema stores `name` and `email` (no `username` column); login uses Email + Password."
      );
    }

    const name = rawName
      ? validateName(rawName)
      : await promptUntilValid(prompter, "Full Name               : ", validateName);

    const email = rawEmail
      ? validateEmail(rawEmail)
      : await promptUntilValid(prompter, "Email                   : ", validateEmail);

    let phone: string | null = null;
    if (rawPhone !== undefined) {
      phone = rawPhone.trim() || null;
    } else if (!cli.email || !cli.name) {
      const phoneInput = await prompter.ask("Phone / WhatsApp (opt)  : ");
      phone = phoneInput.trim() || null;
    }

    // Check existing user BEFORE asking for password when running idempotently without --update
    const existing = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (existing && existing.role !== "SUPER_ADMIN") {
      throw new Error(
        `Refused: Email "${existing.email}" is already registered with role "${existing.role}". Existing Admin/User accounts cannot be modified by bootstrap.`
      );
    }

    if (existing && existing.role === "SUPER_ADMIN" && !cli.update) {
      console.log("\nIdempotent check: SUPER_ADMIN account already exists. No changes made.");
      console.log(
        JSON.stringify(
          {
            status: "already_exists",
            user: existing,
          },
          null,
          2
        )
      );
      return;
    }

    let password: string;
    if (rawEnvPassword !== undefined) {
      password = validatePassword(rawEnvPassword);
    } else {
      while (true) {
        const pw1 = await promptUntilValid(
          prompter,
          "Password (input hidden) : ",
          validatePassword,
          true
        );
        const pw2 = await prompter.ask("Confirm Password        : ", true);
        if (pw1 !== pw2) {
          console.error("  ! Passwords do not match. Please try again.");
          continue;
        }
        password = pw1;
        break;
      }
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    if (existing && existing.role === "SUPER_ADMIN" && cli.update) {
      const updated = await prisma.user.update({
        where: { id: existing.id },
        data: {
          name,
          phone,
          passwordHash,
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          updatedAt: true,
        },
      });

      console.log("\nExisting SUPER_ADMIN account updated successfully.");
      console.log(JSON.stringify({ status: "updated", user: updated }, null, 2));
      return;
    }

    const created = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "SUPER_ADMIN",
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    console.log("\nSUPER_ADMIN account created successfully.");
    console.log(JSON.stringify({ status: "created", user: created }, null, 2));
  } finally {
    prompter.close();
  }
}

main()
  .catch((error) => {
    console.error(
      "\nBootstrap failed:",
      error instanceof Error ? error.message : String(error)
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
