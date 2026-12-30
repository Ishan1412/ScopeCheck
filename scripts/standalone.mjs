// Include the bundle and licence texts so the same build can run from disk.
import { readFileSync as read, writeFileSync as write } from "node:fs";
let html = read("dist/index.html", "utf8");
const asset = (path) => read("dist/" + path.replace(/^\//, ""), "utf8");
const notices = [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "tailwindcss",
]
  .map((p) => p + "\n" + read("node_modules/" + p + "/LICENSE", "utf8"))
  .join("\n\n");
const script = html.match(/<script[^>]*src="([^"]+)"[^>]*><\/script>/);
if (!script) throw Error("Missing JS bundle");
html = html
  .replace(script[0], "")
  .replace(
    /<link[^>]*stylesheet[^>]*href="([^"]+)"[^>]*>/,
    (_, path) => "<style>" + asset(path) + "</style>",
  );
const js = asset(script[1]).replace(/<\/script/gi, "<\\/script");
html = html
  .replace("</body>", () => "<script>" + js + "</script></body>")
  .replace(
    "</html>",
    () => "<!--\n" + notices.replace(/--/g, "—") + "\n--></html>",
  );
write("dist/index.html", html);
write("dist/THIRD-PARTY.txt", notices);
