import { Effect } from "effect";

const exportsMap = {
  OPENAI_API_KEY: "replace-me",
  EXAMPLE_API_KEY: "replace-me"
};

const program = Effect.all(
  Object.entries(exportsMap).map(([key, value]) =>
    Effect.sync(() => {
      console.log(`export ${key}=${JSON.stringify(value)}`);
    })
  )
).pipe(
  Effect.zipRight(
    Effect.sync(() => {
      console.error("Copy this file to bootstrap/load-secrets.local.ts and keep the real loader untracked.");
      console.error("Use with: eval \"$(npx tsx ./bootstrap/load-secrets.local.ts)\"");
    })
  )
);

Effect.runPromise(program);
