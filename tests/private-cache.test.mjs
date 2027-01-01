import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const origin = "https://site.example";
const source = readFileSync(new URL("../public/service-worker.js", import.meta.url), "utf8");

function runtime(caches, fetch) {
  let handler;
  vm.runInNewContext(source, {
    URL, Request, Response, Headers, fetch, caches,
    self: { location: new URL(origin), addEventListener(type, fn) { if (type === "fetch") handler = fn; } },
  });
  return async (path, mode) => {
    const tasks = [];
    let response;
    handler({
      request: { url: origin + path, mode, method: "GET", headers: new Headers() },
      waitUntil(task) { tasks.push(task); },
      respondWith(task) { response = task; },
    });
    await Promise.all(tasks);
    return response;
  };
}

test("private WebKit recovers one silent write with no second download", async () => {
  let empty = true, network = 0, resets = 0;
  const files = new Map();
  const cache = {
    keys: async path => [...files.keys()].filter(k => !path || k === path),
    match: async path => files.get(path)?.clone(),
    put: async (key, response) => { if (!empty) files.set(key, response); },
  };
  const visit = runtime({
    open: async () => cache,
    delete: async () => { empty = false; resets++; return true; },
  }, async () => { network++; return new Response("icon"); });
  for (let i = 0; i < 2; i++) assert.equal(await (await visit("/home.svg", "cors")).text(), "icon");
  assert.equal(network, 1);
  assert.equal(resets, 1);
});

test("unavailable storage preserves online use and private requests bypass the cache", async () => {
  const visit = runtime({ open: async () => { throw Error("denied"); } }, async () => new Response("online"));
  assert.equal(await (await visit("/home.svg", "cors")).text(), "online");
  for (const path of ["/api/me", "/profile", "/login?code=test", "/home.svg?token=test"]) {
    assert.equal(await visit(path, "cors"), undefined);
  }
});
