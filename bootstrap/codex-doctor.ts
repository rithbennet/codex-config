import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Effect, Ref } from "effect";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const sourceConfig = path.join(repoRoot, "codex", "config.toml");
const sourceSkills = path.join(repoRoot, "skills");
const targetRoot = path.join(process.env.HOME ?? "", ".codex");
const targetConfig = path.join(targetRoot, "config.toml");
const targetSkills = path.join(targetRoot, "skills");

const log = (message: string) => Effect.sync(() => console.log(message));
const markFailure = (failures: Ref.Ref<number>) => Ref.update(failures, (count) => count + 1);

const checkExists = (failures: Ref.Ref<number>, target: string) =>
  Effect.sync(() => fs.existsSync(target)).pipe(
    Effect.flatMap((exists) =>
      exists
        ? log(`OK: found ${target}`)
        : Effect.zipRight(log(`FAIL: missing ${target}`), markFailure(failures))
    )
  );

const checkSymlink = (failures: Ref.Ref<number>, target: string, expected: string) =>
  Effect.try({
    try: () => fs.lstatSync(target),
    catch: (cause) => cause as NodeJS.ErrnoException
  }).pipe(
    Effect.matchEffect({
      onFailure: () => Effect.zipRight(log(`FAIL: ${target} is missing`), markFailure(failures)),
      onSuccess: (stat) => {
        if (!stat.isSymbolicLink()) {
          return Effect.zipRight(log(`FAIL: ${target} is not a symlink`), markFailure(failures));
        }
        return Effect.try({
          try: () => fs.readlinkSync(target),
          catch: (cause) => cause as Error
        }).pipe(
          Effect.flatMap((current) =>
            current === expected
              ? log(`OK: ${target} -> ${expected}`)
              : Effect.zipRight(
                  log(`FAIL: ${target} points to ${current}, expected ${expected}`),
                  markFailure(failures)
                )
          )
        );
      }
    })
  );

const checkOptionalEnv = (name: string) =>
  log(process.env[name] ? `OK: ${name} is set` : `INFO: ${name} is unset`);

const findCodex = () =>
  Effect.sync(() => {
    const entries = (process.env.PATH ?? "").split(path.delimiter).filter(Boolean);
    return entries
      .map((entry) => path.join(entry, process.platform === "win32" ? "codex.cmd" : "codex"))
      .find((candidate) => fs.existsSync(candidate));
  });

const program = Ref.make(0).pipe(
  Effect.flatMap((failures) =>
    Effect.all([
      checkExists(failures, path.join(repoRoot, "bootstrap", "codex-link.ts")),
      checkExists(failures, path.join(repoRoot, "bootstrap", "codex-doctor.ts")),
      checkExists(failures, sourceConfig),
      checkExists(failures, path.join(repoRoot, "codex", "mcp", "servers.toml")),
      checkExists(failures, path.join(repoRoot, "skills", "starter-skill", "SKILL.md"))
    ]).pipe(
      Effect.zipRight(
        findCodex().pipe(
          Effect.flatMap((codexPath) =>
            codexPath
              ? log(`OK: codex CLI found at ${codexPath}`)
              : Effect.zipRight(log("FAIL: codex CLI is not installed or not on PATH"), markFailure(failures))
          )
        )
      ),
      Effect.zipRight(checkSymlink(failures, targetConfig, sourceConfig)),
      Effect.zipRight(checkSymlink(failures, targetSkills, sourceSkills)),
      Effect.zipRight(checkOptionalEnv("EXAMPLE_API_KEY")),
      Effect.zipRight(checkOptionalEnv("OPENAI_API_KEY")),
      Effect.zipRight(
        Ref.get(failures).pipe(
          Effect.flatMap((count) =>
            count === 0
              ? log("Doctor checks passed.")
              : Effect.zipRight(log("Doctor finished with failures."), Effect.fail(new Error("Doctor checks failed")))
          )
        )
      )
    )
  )
);

Effect.runPromise(program).catch(() => {
  process.exit(1);
});
