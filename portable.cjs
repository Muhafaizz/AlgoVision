// Run with Node.js to create a standalone HTML edition from the same source.
const fs = require("node:fs");
const path = require("node:path");
const read = (name) => fs.readFileSync(path.join(__dirname, name), "utf8");
const page = read("index.html")
  .replace(
    '<link rel="stylesheet" href="style.css" />',
    () => "<style>\n" + read("style.css") + "\n</style>",
  )
  .replace(
    /<script src="(algorithms|app)\.js"><\/script>/g,
    (_, name) => "<script>\n" + read(name + ".js") + "\n</script>",
  );
if (/<script src=|<link rel="stylesheet"/.test(page))
  throw Error("Unexpected external reference");
fs.writeFileSync("AlgoVision.html", page);
