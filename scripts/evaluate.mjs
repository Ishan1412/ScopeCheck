import { analyse, tasks } from "../src/engine.ts";
import { requests } from "../tests/requests.mjs";
const rows = requests.map(([text, expected], index) => {
  const proposed = tasks(analyse(text)).map((x) => x.id);
  const captured = expected.filter((key) => proposed.includes(key));
  return {
    request: index + 1,
    expected: expected.length,
    captured: captured.length,
    missing: expected.filter((x) => !proposed.includes(x)),
    extra: proposed.filter((x) => !expected.includes(x)),
  };
});
const sum = (fn) => rows.reduce((n, row) => n + fn(row), 0);
const result = {
  labelledRequests: rows.length,
  expected: sum((r) => r.expected),
  captured: sum((r) => r.captured),
  unsupported: sum((r) => r.extra.length),
};
console.log(JSON.stringify({ result, rows }, null, 2));
if (result.captured !== result.expected || result.unsupported)
  process.exitCode = 1;
