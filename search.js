const http = require("http");
const { execFile } = require("child_process");
const { promisify } = require("util");
const exec = promisify(execFile);

function decode(s) {
  return String(s || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
}
function plain(s) {
  return decode(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

async function bing(q) {
  const target = "https://www.bing.com/search?format=rss&q=" + encodeURIComponent(q) + "&setlang=en-US&cc=US";
  const { stdout } = await exec("curl", ["-s", "-L", "--max-time", "15", "-A", "Mozilla/5.0", target], {
    maxBuffer: 3 * 1024 * 1024,
  });
  const results = [];
  const re = /<item>\s*<title>([\s\S]*?)<\/title>\s*<link>([\s\S]*?)<\/link>\s*<description>([\s\S]*?)<\/description>/g;
  let m;
  while ((m = re.exec(stdout)) && results.length < 6) {
    results.push({ title: plain(m[1]), url: decode(m[2]).trim(), snippet: plain(m[3]) });
  }
  return results.filter(x => x.title && x.url);
}

async function wiki(q) {
  const target = "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
    encodeURIComponent(q) + "&format=json&srlimit=5";
  const { stdout } = await exec("curl", ["-s", "--max-time", "12", target], { maxBuffer: 1024 * 1024 });
  const data = JSON.parse(stdout);
  const lang = /[\u0600-\u06ff]/.test(q) ? "ar" : "en";
  return (data.query?.search || []).map(x => ({
    title: plain(x.title),
    url: `https://${lang}.wikipedia.org/wiki/` + encodeURIComponent(x.title.replace(/ /g, "_")),
    snippet: plain(x.snippet),
  }));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://127.0.0.1");
  if (url.pathname !== "/search") {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  const q = (url.searchParams.get("q") || "").trim().slice(0, 180);
  res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  if (!q) {
    res.end(JSON.stringify({ results: [] }));
    return;
  }
  let results = [];
  try { results = await bing(q); } catch (e) {}
  if (results.length < 2) {
    try { results = results.concat(wiki(q)); } catch (e) {}
  }
  const seen = new Set();
  results = results.filter(x => {
    if (!x.title || !x.url || seen.has(x.url)) return false;
    seen.add(x.url);
    return true;
  }).slice(0, 6);
  res.end(JSON.stringify({ results }));
});

server.listen(4097, "127.0.0.1", () => console.log("search ready on 4097"));
