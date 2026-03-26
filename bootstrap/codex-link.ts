import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { Effect } from "effect";

const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const sourceConfig = path.join(repoRoot, "codex", "config.toml");
const sourceSkills = path.join(repoRoot, "skills");
const targetRoot = path.join(process.env.HOME ?? "", ".codex");
const targetConfig = path.join(targetRoot, "config.toml");
const targetSkills = path.join(targetRoot, "skills");

const log = (message: string) => Effect.sync(() => console.log(message));

const warnConflict = (target: string, source: string) =>
  Effect.all([
    log(`Conflict: ${target} already exists and is not the expected symlink.`),
    log(`Expected link target: ${source}`),
    log("Next action: move the existing path aside manually, then re-run this command.")
  ], { concurrency: "unbounded" }).pipe(Effect.as(false));

const ensureSourceExists = (source: string) =>
  Effect.sync(() => fs.existsSync(source)).pipe(
    Effect.flatMap((exists) =>
      exists
        ? Effect.void
        : Effect.fail(new Error(`Missing source: ${source}`))
    )
  );

const ensureLink = (source: string, target: string): Effect.Effect<boolean, Error> =>
  ensureSourceExists(source).pipe(
    Effect.flatMap(() =>
      Effect.try({
        try: () => fs.lstatSync(target),
        catch: (error) => error as NodeJS.ErrnoException
      }).pipe(
        Effect.matchEffect({
          onFailure: (error) => {
            if (error.code === "ENOENT") {
              return Effect.try({
                try: () => {
                  fs.symlinkSync(source, target);
                },
                catch: (cause) => cause as Error
              }).pipe(
                Effect.flatMap(() => log(`Linked: ${target} -> ${source}`)),
                Effect.as(true)
              );
            }
            return Effect.fail(error);
          },
          onSuccess: (stat) => {
            if (stat.isSymbolicLink()) {
              return Effect.try({
                try: () => fs.readlinkSync(target),
                catch: (cause) => cause as Error
              }).pipe(
                Effect.flatMap((current) =>
                  current === source
                    ? log(`OK: ${target} -> ${source}`).pipe(Effect.as(true))
                    : warnConflict(target, source)
                )
              );
            }
            return warnConflict(target, source);
          }
        })
      )
    )
  );

const program = Effect.try({
  try: () => fs.mkdirSync(targetRoot, { recursive: true }),
  catch: (cause) => cause as Error
}).pipe(
  Effect.flatMap(() =>
    Effect.all([
      ensureLink(sourceConfig, targetConfig),
      ensureLink(sourceSkills, targetSkills)
    ])
  ),
  Effect.flatMap(([configOk, skillsOk]) =>
    configOk && skillsOk
      ? Effect.all([
          log("Codex config links are in place."),
          log("Next: run npx tsx ./bootstrap/codex-doctor.ts")
        ])
      : log("Finished with conflicts. No existing files were overwritten.").pipe(
          Effect.flatMap(() => Effect.fail(new Error("Link conflicts detected")))
        )
  )
);

Effect.runPromise(program).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
