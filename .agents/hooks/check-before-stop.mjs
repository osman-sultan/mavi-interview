// Type checks and lints the side that changed before the agent finishes a turn.
// Sends the agent back once. After that, or after 20 seconds, it lets the turn end and says so.
// Used by Claude Code (.claude/settings.json) and Antigravity (.agents/hooks.json), which expect different replies.
import { execFile, execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../..", import.meta.url))
const input = JSON.parse(readFileSync(0, "utf8"))
const antigravity = "continuationActive" in input
const alreadySentBack = antigravity ? input.continuationActive : input.stop_hook_active
const commands = {
  frontend: [["bun", "run", "typecheck"], ["bun", "run", "lint"]],
  backend: [["uv", "run", "ruff", "check"], ["uv", "run", "ty", "check"]],
}

const sha = (value) => createHash("sha256").update(value).digest("hex")

function fingerprint(side) {
  const list = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z", side], { cwd: root, encoding: "utf8" })
  const files = list.split("\0").filter((file) => file && existsSync(join(root, file)))
  return sha(files.map((file) => file + sha(readFileSync(join(root, file)))).join())
}

function run(side, [command, ...args]) {
  return new Promise((resolve) => {
    execFile(command, args, { cwd: join(root, side), encoding: "utf8", timeout: 20_000 }, (error, stdout, stderr) => {
      const name = `${side}: ${[command, ...args].join(" ")}`
      resolve({ name, ok: !error, timedOut: Boolean(error?.killed), output: `${stdout}${stderr}`.trim() })
    })
  })
}

const say = (message) => {
  if (antigravity) console.error(message)
  else console.log(JSON.stringify({ systemMessage: message }))
}

function sendBack(message) {
  if (antigravity) {
    console.log(JSON.stringify({ decision: "continue", reason: message }))
    process.exit(0)
  }
  console.error(message)
  process.exit(2)
}

const changed = Object.keys(commands)
  .map((side) => ({ side, print: fingerprint(side), record: join(tmpdir(), `checked-${sha(root + side).slice(0, 12)}`) }))
  .filter(({ print, record }) => !existsSync(record) || readFileSync(record, "utf8") !== print)

const results = await Promise.all(
  changed.map(async (entry) => {
    const runs = await Promise.all(commands[entry.side].map((command) => run(entry.side, command)))
    if (runs.every((result) => result.ok)) writeFileSync(entry.record, entry.print)
    return runs
  }),
)

const bad = results.flat().filter((result) => !result.ok)
const failed = bad.filter((result) => !result.timedOut)

if (failed.length > 0 && !alreadySentBack) {
  const details = failed.map(({ name, output }) => `${name}\n${output.split("\n").slice(-30).join("\n")}`).join("\n\n")
  sendBack(`These checks failed. Fix them, or say what is blocking you.\n\n${details}`)
}
if (failed.length > 0) say(`Still failing: ${failed.map((result) => result.name).join(", ")}`)
else if (bad.length > 0) say(`Not checked, took over 20 seconds: ${bad.map((result) => result.name).join(", ")}`)
if (antigravity) console.log(JSON.stringify({ decision: "stop" }))
