#!/usr/bin/env node
"use strict";

// Drives an isolated Node-RED with the packed checkout installed. Run without
// arguments for the command list; SKILL.md explains when to use which command.
const { execFile, spawn } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const net = require("node:net");
const os = require("node:os");
const path = require("node:path");
const { createRequire } = require("node:module");
const { promisify, parseArgs } = require("node:util");
const { setTimeout: delay } = require("node:timers/promises");
const { baselineFlow, ACCOUNT_ID } = require("./baseline-flow");

const run = promisify(execFile);
const repoRoot = path.resolve(__dirname, "../../../..");
const MODULE = "@compeso/node-red-contrib-imap-email";
const NODE_TYPES = ["imap-email account", "imap-email in", "imap-email ack"];
const PLAYWRIGHT = "playwright-core@1.66.0";
const BASE_DIR = path.join(os.tmpdir(), "verify-imap-email");

const USAGE = `verify.js <command>

Instance (every command but launch needs VERIFY_RUN=<run directory>)
  launch [--node-red 4|5|<version>] [--installed <npm spec or .tgz>|none]
  doctor
  restart                               stop and start Node-RED; flows and mailbox stay
  flow-file --node N --field F --value V
                                        change a saved node in flows.json, as by hand, and restart
  cleanup

Mailbox, as the server sees it (add --server tls for the TLS listener)
  mailbox seed --subject S [--mailbox M] [--count N] [--bytes N] [--flag '\\Seen']... [--attachment name]
  mailbox show [--mailbox M]
  mailbox commands [--since N]
  mailbox fail --operation 'UID MOVE' [--status NO] [--text T]
  mailbox heal

Flow output
  mark                                  remember this moment for --since mark
  messages [--kind mail|error|stats|ack-ok|ack-error|ack-stats] [--since N]
           [--wait N]                   wait until N of them exist, at most 30 s
           [--pick msg.topic,msg.imapAck]  show only these paths
  log [--since N]
  (--since takes a count, or "mark"; also for mailbox commands)

Editor, by visible node name
  editor open [--hash '#flow/id']       load or reload the editor
  editor edit <node name>               double-click a node
  editor account <account name>         open an account from the config nodes sidebar
  editor inject <node name>             press the button of an Inject node
  editor deploy                         press Deploy and wait for the result
  editor status [<node name>] [--wait T] status text below the nodes of the open tab;
                                        --wait: until it contains T, at most 30 s
  editor marks                          nodes of the open tab with a red triangle or blue dot
  editor debug                          text of the debug sidebar

Browser primitives (target: --role R --name N | --label L | --text T | --css S)
  browser click <target> [--double]
  browser fill <target> --value V       also selects an option and ticks a checkbox (true|false)
                                        {plainPort}, {tlsPort}, {tarball} are replaced
  browser press --key K
  browser upload --css S --file F
  browser wait <target> [--gone]
  browser read <target>                 text, value, checked, visible, class of every match
  browser snapshot --path F             ARIA snapshot, relative to the evidence directory
  browser screenshot --path F           relative to the evidence directory`;

class UsageError extends Error {}

// ---------------------------------------------------------------- run state

function loadRun() {
  const dir = process.env.VERIFY_RUN;
  if (!dir) throw new UsageError("VERIFY_RUN is not set; use the value that launch printed");
  const file = path.join(dir, "run.json");
  if (!fs.existsSync(file)) throw new UsageError(`${file} does not exist; the run was cleaned up or never launched`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function saveRun(state) {
  fs.writeFileSync(path.join(state.dir, "run.json"), JSON.stringify(state, null, 2));
}

// A PID can be reused, and Node-RED overwrites its process title. Every process
// of a run is started with the run directory as its working directory.
async function isOurs(state, pid) {
  if (!pid) return false;
  try {
    const { stdout } = await run("lsof", ["-a", "-p", String(pid), "-d", "cwd", "-Fn"]);
    return stdout.split("\n").includes(`n${state.dir}`);
  } catch {
    return false; // lsof exits with 1 when the process does not exist
  }
}

function start(state, name, command, args, options = {}) {
  const log = fs.openSync(path.join(state.dir, "logs", `${name}.log`), "a");
  const child = spawn(command, args, { cwd: state.dir, detached: true, stdio: ["ignore", log, log], ...options });
  child.on("error", () => {}); // reported by the readiness check that follows
  child.unref();
  fs.closeSync(log);
  state.pids[name] = child.pid;
  saveRun(state);
}

async function waitFor(check, description, timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  let last;
  while (Date.now() < deadline) {
    try {
      const value = await check();
      if (value) return value;
    } catch (error) {
      last = error;
    }
    await delay(150);
  }
  throw new Error(`timed out after ${timeoutMs} ms waiting for ${description}${last ? `: ${last.message.split("\n")[0]}` : ""}`);
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function api(state, route, options = {}) {
  const response = await fetch(`${state.url}${route}`, {
    ...options,
    headers: { accept: "application/json", "content-type": "application/json", "Node-RED-API-Version": "v2", ...options.headers }
  });
  if (!response.ok) throw new Error(`${options.method || "GET"} ${route}: ${response.status} ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

async function fixture(state, method, route, server = "plain", body) {
  const response = await fetch(`http://127.0.0.1:${state.fixture.controlPort}${route}?server=${server}`, {
    method, body: body && JSON.stringify(body)
  });
  const value = await response.json();
  if (!response.ok) throw new Error(`fixture ${route}: ${value.error}`);
  return value;
}

// ------------------------------------------------------------------- launch

// The CI matrix is the one place that names the supported Node-RED versions.
function nodeRedVersion(wanted = "5") {
  if (/^\d+\.\d+\.\d+/.test(wanted)) return wanted;
  const workflow = fs.readFileSync(path.join(repoRoot, ".github/workflows/test.yml"), "utf8");
  const block = /node-red-version:\s*\n((?:\s*- [\d.]+\s*\n)+)/.exec(workflow);
  const pinned = block ? block[1].match(/\d+\.\d+\.\d+/g) : [];
  const version = pinned.find((entry) => entry.startsWith(`${wanted}.`));
  if (!version) throw new UsageError(`no Node-RED ${wanted}.x pin in .github/workflows/test.yml; pass a full version`);
  return version;
}

function findChrome() {
  const cache = process.platform === "darwin" ? "Library/Caches/ms-playwright" : ".cache/ms-playwright";
  const cacheDir = path.join(os.homedir(), cache);
  const cached = fs.existsSync(cacheDir) ? fs.readdirSync(cacheDir).filter((name) => /^chromium-\d+$/.test(name)).sort().reverse()
    .flatMap((name) => ["chrome-linux/chrome", "chrome-linux64/chrome", "chrome-mac/Chromium.app/Contents/MacOS/Chromium"]
      .map((file) => path.join(cacheDir, name, file))) : [];
  const found = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", ...cached
  ].find((file) => file && fs.existsSync(file));
  if (!found) throw new Error("no Chrome or Chromium found; set CHROME_PATH to its executable");
  return found;
}

async function startNodeRed(state) {
  const log = path.join(state.dir, "logs/node-red.log");
  const before = lines(log).length;
  // Node-RED reads NODE_RED_* variables; a caller's must not redirect this instance.
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("NODE_RED_")));
  start(state, "node-red", process.execPath, [
    path.join(state.dir, "runtime/node_modules/node-red/red.js"),
    "--settings", path.join(state.dir, "settings.js"), "--userDir", path.join(state.dir, "user")
  ], { env });
  await waitFor(() => api(state, "/settings"), "the Node-RED admin API", 60000);
  // The HTTP server answers before the runtime has loaded its flows.
  await waitFor(() => lines(log).slice(before).some((line) => line.endsWith("Started flows")), "Started flows in node-red.log");
}

async function launch(values) {
  const version = nodeRedVersion(values["node-red"]);
  const chrome = findChrome();
  await run("lsof", ["-v"]).catch(() => { throw new Error("lsof is required to tell this run's processes from others"); });
  fs.mkdirSync(BASE_DIR, { recursive: true });
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(BASE_DIR, `${new Date().toISOString().slice(0, 19).replace(/[-:]/g, "")}-`)));
  const state = { dir, evidence: path.join(dir, "evidence"), nodeRed: version, pids: {} };
  for (const name of ["evidence", "logs", "pack", "runtime", "user"]) fs.mkdirSync(path.join(dir, name));
  saveRun(state);
  process.env.VERIFY_RUN = dir;
  try {
    const npm = (args) => run("npm", [...args, "--no-audit", "--no-fund"], { cwd: repoRoot, maxBuffer: 1e7 });
    await npm(["pack", "--silent", "--pack-destination", path.join(dir, "pack")]);
    state.tarball = path.join(dir, "pack", fs.readdirSync(path.join(dir, "pack"))[0]);
    state.sha256 = crypto.createHash("sha256").update(fs.readFileSync(state.tarball)).digest("hex");
    state.installed = values.installed || "checkout";
    await npm(["install", "--loglevel=error", "--prefix", path.join(dir, "runtime"), `node-red@${version}`, PLAYWRIGHT]);
    fs.writeFileSync(path.join(dir, "user", "package.json"), JSON.stringify({ name: "verify-user-dir", version: "0.0.1", private: true }));
    if (state.installed !== "none") {
      const spec = state.installed === "checkout" ? state.tarball
        : state.installed.endsWith(".tgz") ? path.resolve(state.installed) : `${MODULE}@${state.installed}`;
      await npm(["install", "--loglevel=error", "--prefix", path.join(dir, "user"), spec]);
    }

    start(state, "fixture", process.execPath, [path.join(__dirname, "fixture.js"), dir]);
    state.fixture = await waitFor(() => JSON.parse(fs.readFileSync(path.join(dir, "fixture.json"), "utf8")), "the IMAP fixture");

    const port = await freePort();
    state.url = `http://127.0.0.1:${port}`;
    const settings = path.join(dir, "settings.js");
    fs.writeFileSync(settings, `module.exports = ${JSON.stringify({
      uiHost: "127.0.0.1", uiPort: port, flowFile: "flows.json", credentialSecret: "verify-only",
      telemetry: { enabled: false, updateNotification: false },
      editorTheme: { tours: false, projects: { enabled: false } },
      logging: { console: { level: "info", metrics: false, audit: false } }
    }, null, 2)};\n`);
    await startNodeRed(state);

    if (state.installed !== "none") {
      await api(state, "/flows", {
        method: "POST", headers: { "Node-RED-Deployment-Type": "full" },
        body: JSON.stringify({ flows: baselineFlow({
          host: "127.0.0.1", port: state.fixture.plainPort, messagesFile: path.join(dir, "messages.jsonl")
        }) })
      });
    }

    start(state, "chrome", chrome, [
      "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${path.join(dir, "chrome")}`,
      "--no-first-run", "--no-default-browser-check", "--window-size=1600,1000", "--lang=en-US", "--accept-lang=en-US", "about:blank"
    ]);
    state.cdp = await waitFor(() => {
      const [debugPort] = fs.readFileSync(path.join(dir, "chrome/DevToolsActivePort"), "utf8").split("\n");
      return debugPort && `http://127.0.0.1:${debugPort}`;
    }, "the Chrome debug port");
    saveRun(state);
    await withPage(state, (page) => openEditor(state, page));
    const health = await doctor(state);
    if (!health.ok) throw new Error(`the instance is not healthy: ${JSON.stringify(health.checks)}`);
  } catch (error) {
    await cleanup(state);
    error.message += `\nlogs: ${path.join(state.evidence, "logs")}`;
    throw error;
  }
  return {
    VERIFY_RUN: dir, url: state.url, nodeRed: version, tarball: state.tarball, sha256: state.sha256,
    installed: state.installed, fixture: state.fixture, evidence: state.evidence
  };
}

// ------------------------------------------------------------------- doctor

function moduleFiles(root) {
  const list = (dir) => fs.readdirSync(path.join(root, dir)).map((name) => path.join(dir, name));
  return ["package.json", ...list("nodes"), ...list("lib")]
    .map((file) => `${file} ${crypto.createHash("sha256").update(fs.readFileSync(path.join(root, file))).digest("hex")}`).join("\n");
}

async function doctor(state) {
  const checks = {};
  const check = async (name, test) => {
    try {
      checks[name] = { ok: true, detail: await test() };
    } catch (error) {
      checks[name] = { ok: false, detail: error.message.split("\n")[0] };
    }
  };
  const need = (condition, message) => { if (!condition) throw new Error(message); };

  for (const name of ["fixture", "node-red", "chrome"]) {
    await check(`process ${name}`, async () => {
      need(await isOurs(state, state.pids[name]), `PID ${state.pids[name]} is gone or is not a process of this run`);
      return `PID ${state.pids[name]}`;
    });
  }
  await check("port owner", async () => {
    const { port } = new URL(state.url);
    const { stdout } = await run("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-t"]);
    need(stdout.trim() === String(state.pids["node-red"]), `port ${port} belongs to PID ${stdout.trim()}`);
    return `${state.url} is served by PID ${state.pids["node-red"]}`;
  });
  await check("node-red version", async () => {
    const { version } = await api(state, "/settings");
    need(version === state.nodeRed, `expected ${state.nodeRed}, running ${version}`);
    return version;
  });
  await check("package", async () => {
    const entry = (await api(state, "/nodes")).filter((set) => set.module === MODULE);
    if (state.installed === "none" && !entry.length) return "not installed, as launched";
    const bad = entry.filter((set) => set.err || !set.enabled);
    need(!bad.length, `not loaded: ${bad.map((set) => `${set.name} ${set.err || "disabled"}`).join(", ")}`);
    const types = entry.flatMap((set) => set.types);
    need(NODE_TYPES.every((type) => types.includes(type)), `registered types: ${types.join(", ") || "none"}`);
    const onDisk = JSON.parse(fs.readFileSync(path.join(state.dir, "user/node_modules", MODULE, "package.json"), "utf8")).version;
    need(onDisk === entry[0].version, `Node-RED runs ${entry[0].version}, but ${onDisk} is installed; run restart`);
    const same = moduleFiles(path.join(state.dir, "user/node_modules", MODULE)) === moduleFiles(repoRoot);
    need(same || state.installed !== "checkout", "the installed nodes/ and lib/ differ from the checkout; launch a new run");
    return `${entry[0].version}, ${same ? "identical to the checkout" : `not the checkout (launched with ${state.installed})`}`;
  });
  await check("fixture", async () => {
    const health = await fixture(state, "GET", "/health");
    need(health.runDir === state.dir, "the control port belongs to another run");
    return `cleartext ${health.ports.plain}, TLS ${health.ports.tls}`;
  });
  if (state.installed !== "none") {
    await check("credentials", async () => {
      const stored = await api(state, `/credentials/imap-email-account/${ACCOUNT_ID}`);
      need(stored.username === "fixture-user" && stored.has_password, "the baseline account has no or other credentials");
      return "fixture-user with password";
    });
  }
  await check("editor", () => withPage(state, async (page) => {
    need(page.url().startsWith(state.url), `the browser shows ${page.url()}`);
    await page.locator("#red-ui-header-button-deploy").waitFor({ timeout: 3000 });
    return page.url();
  }));
  const ok = Object.values(checks).every((entry) => entry.ok);
  if (!ok) process.exitCode = 1;
  return { ok, checks };
}

// ------------------------------------------------------------------ cleanup

async function stop(state, name) {
  const pid = state.pids[name];
  if (!await isOurs(state, pid)) return "not running";
  process.kill(pid, "SIGTERM");
  try {
    await waitFor(async () => !await isOurs(state, pid), `${name} to stop`, 15000);
    return "stopped";
  } catch {
    process.kill(pid, "SIGKILL");
    return "killed after 15 s";
  }
}

async function stopAll(state) {
  const result = {};
  for (const name of ["chrome", "node-red", "fixture"]) result[name] = await stop(state, name);
  return result;
}

// For settings that the editor cannot enter, such as ${NAME} in a number field.
function editFlowFile(state, values) {
  const file = path.join(state.dir, "user/flows.json");
  const flows = JSON.parse(fs.readFileSync(file, "utf8"));
  const nodes = flows.filter((node) => node.name === values.node);
  if (nodes.length !== 1) throw new UsageError(`flows.json has ${nodes.length} nodes named "${values.node}"`);
  if (!Object.hasOwn(nodes[0], values.field || "")) throw new UsageError(`the node has no field "${values.field}"`);
  nodes[0][values.field] = values.value;
  fs.writeFileSync(file, JSON.stringify(flows, null, 4));
}

async function restart(state, change = () => {}) {
  const nodeRed = await stop(state, "node-red");
  change();
  await startNodeRed(state);
  await withPage(state, (page) => openEditor(state, page));
  return { "node-red": nodeRed, restarted: state.url };
}

async function cleanup(state) {
  const processes = await stopAll(state);
  // Keep what a reader needs to judge the proof, then drop the instance.
  for (const [from, to] of [["logs", "logs"], ["messages.jsonl", "messages.jsonl"], ["run.json", "run.json"]]) {
    const source = path.join(state.dir, from);
    if (fs.existsSync(source)) fs.cpSync(source, path.join(state.evidence, to), { recursive: true });
  }
  for (const name of fs.readdirSync(state.dir)) {
    if (name !== "evidence") fs.rmSync(path.join(state.dir, name), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
  return { processes, evidence: state.evidence, files: fs.readdirSync(state.evidence) };
}

// ------------------------------------------------------------------ browser

async function withPage(state, action) {
  const { chromium } = createRequire(path.join(state.dir, "runtime/package.json"))("playwright-core");
  const browser = await chromium.connectOverCDP(state.cdp);
  try {
    const page = browser.contexts()[0].pages()[0];
    page.setDefaultTimeout(10000);
    return await action(page);
  } finally {
    await browser.close(); // disconnects; Chrome keeps running with the page as it is
  }
}

async function openEditor(state, page, hash = "") {
  // A changed hash alone does not reload the page, and unsaved changes would ask.
  page.once("dialog", (dialog) => dialog.accept());
  await page.goto("about:blank");
  await page.goto(`${state.url}/${hash}`);
  await page.locator("#red-ui-header-button-deploy").waitFor();
  await page.waitForFunction(() => !document.querySelector("#red-ui-loading-progress")?.offsetParent
    && document.querySelectorAll(".red-ui-palette-node").length > 0);
  return { url: page.url(), title: await page.title() };
}

function locate(page, values) {
  if (values.role) return page.getByRole(values.role, { name: values.name, exact: true });
  if (values.css) return page.locator(values.css);
  if (values.label) return page.getByLabel(values.label, { exact: true });
  if (values.text) return page.getByText(values.text, { exact: true });
  throw new UsageError("a target is required: --role with --name, --label, --text or --css");
}

// Reads the editor's own model only to translate a visible name into the element
// on the canvas, and brings its tab to the front the way a user does.
async function findNode(page, name) {
  const matches = await page.evaluate((wanted) => {
    const found = [];
    window.RED.nodes.eachNode((node) => {
      if (node.name === wanted) found.push({ id: node.id, tab: window.RED.nodes.workspace(node.z)?.label, active: node.z === window.RED.workspaces.active() });
    });
    return found;
  }, name);
  const active = matches.filter((match) => match.active);
  const [match, ...others] = active.length ? active : matches;
  if (!match) throw new Error(`the editor has no node named "${name}"`);
  if (others.length) throw new Error(`${others.length + 1} nodes are named "${name}"; open the tab you mean first`);
  if (!match.active) await page.locator(".red-ui-tab-label", { hasText: match.tab }).first().click();
  return page.locator(`[id="${match.id}"]`);
}

const editor = {
  open: (state, page, values) => openEditor(state, page, values.hash),
  async edit(state, page, values, name) {
    await (await findNode(page, name)).locator(".red-ui-flow-node").first().dblclick();
    await page.locator("#node-dialog-ok").waitFor();
    return { dialog: await page.locator(".red-ui-tray-titlebar").last().innerText() };
  },
  async account(state, page, values, name) {
    await page.locator("#red-ui-header-button-sidemenu").click();
    await page.locator("#menu-item-config-nodes").click();
    await page.locator(".red-ui-sidebar-node-config .red-ui-palette-label", { hasText: name }).first().dblclick();
    await page.locator("#node-config-dialog-ok").waitFor();
    return { dialog: await page.locator(".red-ui-tray-titlebar").last().innerText() };
  },
  async inject(state, page, values, name) {
    await (await findNode(page, name)).locator(".red-ui-flow-node-button-button").click();
    return { pressed: name };
  },
  async deploy(state, page) {
    const button = page.locator("#red-ui-header-button-deploy");
    if (/\bdisabled\b/.test(await button.getAttribute("class"))) throw new Error("Deploy is disabled: the editor has no undeployed change");
    // Node-RED asks first when a node is invalid or not connected to an account.
    const question = page.locator(".red-ui-notification button").first();
    const answer = page.waitForResponse((response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/flows");
    answer.catch(() => {});
    await button.click();
    const response = await Promise.race([answer, question.waitFor().then(() => null, () => answer)]);
    const notifications = await page.locator(".red-ui-notification").allInnerTexts();
    if (!response) return { deployed: false, question: notifications };
    if (!response.ok()) throw new Error(`deploy failed: ${response.status()} ${await response.text()}`);
    return { deployed: true };
  },
  async status(state, page, values, name) {
    if (name) await findNode(page, name);
    const read = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll("g.red-ui-flow-node-group")]
      .map((group) => [window.RED.nodes.node(group.id)?.name || group.id, group.querySelector(".red-ui-flow-node-status-label")?.textContent || ""])
      .filter(([, text]) => text)));
    let statuses = await read();
    if (values.wait !== undefined) {
      if (!name) throw new UsageError("--wait needs a node name");
      try {
        await waitFor(async () => { statuses = await read(); return (statuses[name] || "").includes(values.wait); }, "");
      } catch {
        throw new Error(`"${name}" shows "${statuses[name] || ""}", not "${values.wait}"`);
      }
    }
    return name ? { [name]: statuses[name] || "" } : statuses;
  },
  // The badges on a node are always in the page; Node-RED marks an unused one
  // with the class "hide", which does not make an SVG element count as hidden.
  marks: (state, page) => page.evaluate(() => {
    const named = (selector) => [...document.querySelectorAll(`g.red-ui-flow-node-group ${selector}:not(.hide)`)]
      .map((badge) => window.RED.nodes.node(badge.closest("g.red-ui-flow-node-group").id)?.name);
    return { invalid: named(".red-ui-flow-node-error"), undeployed: named(".red-ui-flow-node-changed") };
  }),
  async debug(state, page) {
    return (await page.locator(".red-ui-debug-msg").allInnerTexts()).map((text) => text.replace(/\s+/g, " "));
  }
};

const evidenceFile = (state, values) => {
  if (!values.path) throw new UsageError("--path is required");
  const file = path.resolve(state.evidence, values.path);
  if (!file.startsWith(state.evidence + path.sep)) throw new UsageError("--path must stay inside the evidence directory");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
};

// Lets a recipe name what differs in every run.
function expand(state, text) {
  const known = { plainPort: state.fixture.plainPort, tlsPort: state.fixture.tlsPort, tarball: state.tarball };
  return text.replace(/\{(\w+)\}/g, (match, name) => known[name] ?? match);
}

const browserCommands = {
  async click(state, page, values) {
    await locate(page, values).filter({ visible: true }).click({ clickCount: values.double ? 2 : 1 });
  },
  async fill(state, page, values) {
    const target = locate(page, values).filter({ visible: true });
    if (values.value === undefined) throw new UsageError("--value is required");
    const kind = await target.evaluate((element) => element.tagName === "SELECT" ? "select" : element.type);
    if (kind === "select") await target.selectOption(values.value);
    else if (kind === "checkbox") await target.setChecked(values.value === "true");
    else {
      await target.fill(expand(state, values.value));
      await target.blur(); // the editor checks a field when the user leaves it
    }
  },
  async press(state, page, values) {
    await page.keyboard.press(values.key);
  },
  async upload(state, page, values) {
    await page.locator(values.css).setInputFiles(path.resolve(expand(state, values.file)));
  },
  async wait(state, page, values) {
    await locate(page, values).filter({ visible: true }).first().waitFor({ state: values.gone ? "detached" : "attached", timeout: 120000 });
  },
  read: (state, page, values) => locate(page, values).evaluateAll((elements) => elements.map((element) => ({
    text: element.innerText?.trim(), value: element.value, checked: element.type === "checkbox" ? element.checked : undefined,
    visible: element.checkVisibility(), class: element.getAttribute("class") || undefined
  }))),
  async snapshot(state, page, values) {
    const file = evidenceFile(state, values);
    fs.writeFileSync(file, `${page.url()}\n${await page.locator("body").ariaSnapshot()}\n`);
    return { file };
  },
  async screenshot(state, page, values) {
    const file = evidenceFile(state, values);
    await page.screenshot({ path: file });
    return { file };
  }
};

// -------------------------------------------------------- mailbox and output

async function mailbox(state, action, values) {
  const server = values.server;
  const number = (value) => value === undefined ? undefined : Number(value);
  switch (action) {
    case "seed":
      return fixture(state, "POST", "/append", server, {
        subject: values.subject, mailbox: values.mailbox, count: number(values.count), bytes: number(values.bytes),
        flags: values.flag, attachment: values.attachment
      });
    case "show": {
      const all = await fixture(state, "GET", "/mailboxes", server);
      return values.mailbox ? { [values.mailbox]: all[values.mailbox] || null } : all;
    }
    case "commands": {
      const seen = await fixture(state, "GET", "/commands", server);
      return {
        sinceLaunch: {
          connections: seen.connections,
          acceptedLogins: seen.logins.filter((login) => login.accepted).length,
          rejectedLogins: seen.logins.filter((login) => !login.accepted).length,
          commands: seen.commands.length
        },
        commands: seen.commands.slice(since(state, values, `commands-${server || "plain"}`)).map((entry) => `${entry.connectionId} ${entry.operation} ${entry.args}`.trim())
      };
    }
    case "fail":
      return fixture(state, "POST", "/fail", server, { operation: values.operation, status: values.status, text: values.text });
    case "heal":
      return fixture(state, "POST", "/heal", server, {});
    default:
      throw new UsageError(`unknown mailbox command: ${action}`);
  }
}

function lines(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean) : [];
}

function since(state, values, source) {
  if (values.since !== "mark") return Number(values.since) || 0;
  if (!state.mark) throw new UsageError("run mark first");
  return state.mark[source];
}

async function mark(state) {
  state.mark = {
    messages: lines(path.join(state.dir, "messages.jsonl")).length,
    log: lines(path.join(state.dir, "logs/node-red.log")).length,
    "commands-plain": (await fixture(state, "GET", "/commands", "plain")).commands.length,
    "commands-tls": (await fixture(state, "GET", "/commands", "tls")).commands.length
  };
  saveRun(state);
  return state.mark;
}

async function messages(state, values) {
  const read = () => {
    const all = lines(path.join(state.dir, "messages.jsonl")).map((line) => JSON.parse(line));
    return {
      total: all.length,
      messages: all.slice(since(state, values, "messages")).filter((entry) => !values.kind || entry.kind === values.kind)
    };
  };
  const wanted = Number(values.wait) || 0;
  await waitFor(() => read().messages.length >= wanted, `${wanted} ${values.kind || ""} messages, ${read().messages.length} so far`);
  const result = read();
  if (values.pick) {
    const pick = (entry, keys) => keys.split(".").reduce((value, key) => value?.[key], entry);
    result.messages = result.messages.map((entry) => ({
      kind: entry.kind, ...Object.fromEntries(values.pick.split(",").map((keys) => [keys, pick(entry, keys)]))
    }));
  }
  return result;
}

// --------------------------------------------------------------------- main

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: Object.fromEntries([
      ...["node-red", "installed", "server", "subject", "mailbox", "count", "bytes", "attachment", "since", "wait", "pick", "operation",
        "status", "text", "kind", "hash", "node", "field", "role", "name", "label", "css", "value", "key", "file", "path"].map((name) => [name, { type: "string" }]),
      ...["double", "gone", "help"].map((name) => [name, { type: "boolean" }]),
      ["flag", { type: "string", multiple: true }]
    ])
  });
  const [command, action, argument] = positionals;
  if (!command || values.help) return console.log(USAGE);

  let state;
  let result;
  let failure;
  try {
    if (command === "launch") {
      result = await launch(values);
      state = loadRun();
    } else {
      state = loadRun();
      if (command === "doctor") result = await doctor(state);
      else if (command === "restart") result = await restart(state);
      else if (command === "flow-file") result = await restart(state, () => editFlowFile(state, values));
      else if (command === "cleanup") result = await cleanup(state);
      else if (command === "mark") result = await mark(state);
      else if (command === "mailbox") result = await mailbox(state, action, values);
      else if (command === "messages") result = await messages(state, values);
      else if (command === "log") result = lines(path.join(state.dir, "logs/node-red.log")).slice(since(state, values, "log"));
      else {
        const table = { editor, browser: browserCommands }[command];
        if (!table || !Object.hasOwn(table, action || "")) throw new UsageError(`unknown command: ${positionals.join(" ")}`);
        if (["edit", "account", "inject"].includes(action) && !argument) throw new UsageError(`editor ${action} needs a name`);
        result = await withPage(state, (page) => table[action](state, page, values, argument));
      }
    }
  } catch (error) {
    failure = error;
  }
  if (failure) process.exitCode = failure instanceof UsageError ? 2 : 1;
  const output = failure ? { error: failure.message } : result ?? { ok: true };
  if (state && fs.existsSync(state.evidence)) {
    fs.appendFileSync(path.join(state.evidence, "transcript.jsonl"), `${JSON.stringify({
      at: new Date().toISOString(), command: process.argv.slice(2), exitCode: process.exitCode || 0, output
    })}\n`);
  }
  (failure ? console.error : console.log)(JSON.stringify(output, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 2;
});
