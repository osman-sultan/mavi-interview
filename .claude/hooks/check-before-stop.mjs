// Type checks and lints the side that changed before the agent finishes a turn.
// Sends the agent back once. After that, or after 20 seconds, it lets the turn end and says so.
import { execFile, execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const root = process.env.CLAUDE_PROJECT_DIR
const input = JSON.parse(readFileSync(0, "utf8"))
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

const say = (systemMessage) => console.log(JSON.stringify({ systemMessage }))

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

if (failed.length > 0 && !input.stop_hook_active) {
  const details = failed.map(({ name, output }) => `${name}\n${output.split("\n").slice(-30).join("\n")}`).join("\n\n")
  console.error(`These checks failed. Fix them, or say what is blocking you.\n\n${details}`)
  process.exit(2)
}
if (failed.length > 0) say(`Still failing: ${failed.map((result) => result.name).join(", ")}`)
else if (bad.length > 0) say(`Not checked, took over 20 seconds: ${bad.map((result) => result.name).join(", ")}`)
