import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { Pool } from "pg";
import { createSeed } from "./seed";
import type { Data, Media } from "./types";

/**
 * Persistence. With DATABASE_URL set, the venue's data lives in Postgres (one JSON document plus one row per uploaded
 * image). Without it, it is kept in files under DATA_DIR (default ./data), which suits a single server with a disk.
 * The document is cached in memory and every change is written through, one write at a time.
 */
type Backend = {
  load(): Promise<Data | null>;
  save(data: Data): Promise<void>;
  getMedia(id: string): Promise<Media | null>;
  putMedia(media: Media): Promise<void>;
  deleteMedia(id: string): Promise<void>;
  close?(): Promise<void>;
};

function postgresBackend(url: string): Backend {
  const pool = new Pool({
    connectionString: url,
    ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false },
    max: 4,
  });
  // An idle connection that drops (database restart, maintenance) must not crash the server.
  pool.on("error", (error) => console.error("[levenue] database connection error", error));
  let ready: Promise<unknown> | null = null;
  const init = () =>
    (ready ??= pool.query(
      `create table if not exists levenue_store (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
       create table if not exists levenue_media (id text primary key, mime text not null, data bytea not null, created_at timestamptz not null default now());`,
    ));
  return {
    async load() {
      await init();
      const result = await pool.query("select value from levenue_store where key = 'data'");
      return (result.rows[0]?.value as Data | undefined) ?? null;
    },
    async save(data) {
      await init();
      await pool.query(
        "insert into levenue_store (key, value, updated_at) values ('data', $1, now()) on conflict (key) do update set value = excluded.value, updated_at = now()",
        [JSON.stringify(data)],
      );
    },
    async getMedia(id) {
      await init();
      const result = await pool.query("select id, mime, data from levenue_media where id = $1", [id]);
      const row = result.rows[0];
      return row ? { id: row.id, mime: row.mime, data: (row.data as Buffer).toString("base64") } : null;
    },
    async putMedia(media) {
      await init();
      await pool.query("insert into levenue_media (id, mime, data) values ($1, $2, $3)", [media.id, media.mime, Buffer.from(media.data, "base64")]);
    },
    async deleteMedia(id) {
      await init();
      await pool.query("delete from levenue_media where id = $1", [id]);
    },
    async close() {
      await pool.end();
    },
  };
}

function fileBackend(directory: string): Backend {
  const dataFile = path.join(directory, "levenue.json");
  const mediaDirectory = path.join(directory, "media");
  return {
    async load() {
      try {
        return JSON.parse(await readFile(dataFile, "utf8")) as Data;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
          return null;
        }
        throw error;
      }
    },
    async save(data) {
      await mkdir(directory, { recursive: true });
      const temporary = `${dataFile}.tmp`;
      await writeFile(temporary, JSON.stringify(data, null, 2));
      await rename(temporary, dataFile);
    },
    async getMedia(id) {
      try {
        const raw = JSON.parse(await readFile(path.join(mediaDirectory, `${id}.json`), "utf8")) as Media;
        return raw;
      } catch {
        return null;
      }
    },
    async putMedia(media) {
      await mkdir(mediaDirectory, { recursive: true });
      await writeFile(path.join(mediaDirectory, `${media.id}.json`), JSON.stringify(media));
    },
    async deleteMedia(id) {
      const { rm } = await import("node:fs/promises");
      await rm(path.join(mediaDirectory, `${id}.json`), { force: true });
    },
  };
}

const globalStore = globalThis as unknown as {
  __levenue?: { backend: Backend; data: Promise<Data>; queue: Promise<unknown> };
};

/** Adds fields that newer versions introduced, so an older saved document keeps working. */
function upgrade(saved: Data): Data {
  const seed = createSeed();
  return {
    ...seed,
    ...saved,
    settings: { ...seed.settings, ...saved.settings },
    pricing: { ...seed.pricing, ...saved.pricing },
  };
}

function state() {
  if (!globalStore.__levenue) {
    const backend = process.env.DATABASE_URL
      ? postgresBackend(process.env.DATABASE_URL)
      : fileBackend(path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || path.join(process.cwd(), "data")));
    const data = backend.load().then(async (saved) => {
      if (saved) {
        return upgrade(saved);
      }
      const seed = createSeed();
      await backend.save(seed);
      return seed;
    });
    data.catch((error) => {
      console.error("[levenue] could not load data", error);
      globalStore.__levenue = undefined;
      backend.close?.().catch(() => undefined);
    });
    globalStore.__levenue = { backend, data, queue: Promise.resolve() };
  }
  return globalStore.__levenue;
}

/** The current data. Treat it as read-only: change it through `mutate`. */
export async function readData(): Promise<Data> {
  return state().data;
}

/**
 * Runs a change against a copy of the data and saves the result; changes run one after another, so two requests
 * can never book the same slot. If the change throws, nothing is saved.
 */
export async function mutate<T>(change: (data: Data) => T): Promise<T> {
  const current = state();
  const run = current.queue.then(async () => {
    const data = await current.data;
    const draft = structuredClone(data);
    const result = change(draft);
    await current.backend.save(draft);
    current.data = Promise.resolve(draft);
    return result;
  });
  current.queue = run.catch(() => undefined);
  return run;
}

export async function getMedia(id: string): Promise<Media | null> {
  return state().backend.getMedia(id);
}

export async function putMedia(media: Media): Promise<void> {
  await state().backend.putMedia(media);
}

export async function deleteMedia(id: string): Promise<void> {
  await state().backend.deleteMedia(id);
}
