// Serveur du mode en ligne : donne la page et relie les joueurs d'un même salon. Aucune installation, Node suffit.
const http = require("http"), fs = require("fs"), path = require("path"), { createHash } = require("crypto");
const PORT = process.env.PORT || 3000, PAGE = path.join(__dirname, "bagarre.html");
const salons = new Map();
let numero = 0;

// Statut Discord : échange le code du joueur contre un jeton. Le secret vient de l'environnement, jamais du code.
const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } = process.env;
function jeton(req, res) {
  if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET) return res.writeHead(503).end();
  if (req.method === "GET") return res.writeHead(204).end();
  if (req.method !== "POST") return res.writeHead(405).end();
  let corps = "";
  req.on("data", d => { corps += d; if (corps.length > 2000) req.destroy(); });
  req.on("end", async () => {
    try {
      const { code } = JSON.parse(corps);
      if (typeof code !== "string") return res.writeHead(400).end();
      const rep = await fetch("https://discord.com/api/oauth2/token", {
        method: "POST",
        body: new URLSearchParams({ client_id: DISCORD_CLIENT_ID, client_secret: DISCORD_CLIENT_SECRET, grant_type: "authorization_code", code }),
        signal: AbortSignal.timeout(10000)
      });
      const { access_token } = await rep.json();
      if (!rep.ok || !access_token) return res.writeHead(502).end();
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify({ access_token }));
    } catch { res.writeHead(400).end(); }
  });
}

const serveur = http.createServer((req, res) => {
  const chemin = req.url.split("?")[0].replace(/^\/\.proxy/, "");
  if (chemin === "/api/token") return jeton(req, res);
  if (chemin !== "/") return res.writeHead(404).end();
  fs.readFile(PAGE, (err, page) => {
    if (err) return res.writeHead(500).end("bagarre.html est introuvable à côté de serveur.js");
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" }).end(page);
  });
});

function trame(texte, op = 1) {
  const d = Buffer.from(texte), n = d.length;
  const tete = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : null;
  return tete && Buffer.concat([tete, d]);
}
const envoie = (c, texte) => { const t = trame(texte); if (t && !c.s.destroyed && c.s.writableLength < 200000) c.s.write(t); };

// Les premiers du salon jouent (2 en duel, 3 en coop), les autres regardent. Le premier calcule le combat.
function roles(salon) {
  const p = salon.slice(0, salon.places).map(c => c.id).join("-");
  salon.forEach((c, i) => envoie(c, JSON.stringify({ t: "r", i, n: salon.length, k: salon.places, p })));
}
function recoit(c, salon, texte) {
  const i = salon.indexOf(c);
  let m;
  try { m = JSON.parse(texte); } catch { return; }
  if (!m || typeof m !== "object") return;
  if (m.t === "place" && i < salon.places && salon.length > salon.places) { salon.splice(i, 1); salon.push(c); roles(salon); }
  else if (m.t === "s" && i === 0) for (let k = 1; k < salon.length; k++) envoie(salon[k], texte);
  else if ((m.t === "i" || m.t === "a") && i > 0 && i < salon.places) envoie(salon[0], JSON.stringify({ ...m, j: i }));
}

serveur.on("upgrade", (req, s) => {
  const url = new URL(req.url, "http://x"), cle = req.headers["sec-websocket-key"];
  const coop = url.searchParams.get("mode") === "coop";
  const nom = (coop ? "coop:" : "duel:") + (url.searchParams.get("salon") || "salon").slice(0, 100);
  if (!cle || !/^(\/\.proxy)?\/ws$/.test(url.pathname)) return s.destroy();
  const salon = salons.get(nom) || Object.assign([], { places: coop ? 3 : 2 });
  if (salon.length >= 50) return s.destroy();
  s.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " +
    createHash("sha1").update(cle + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").digest("base64") + "\r\n\r\n");
  s.setNoDelay(true);
  const c = { s, id: ++numero, vivant: true };
  salons.set(nom, salon);
  salon.push(c);
  roles(salon);

  let tampon = Buffer.alloc(0);
  s.on("data", d => {
    c.vivant = true;
    tampon = Buffer.concat([tampon, d]);
    while (tampon.length >= 6) {
      const op = tampon[0] & 15;
      let n = tampon[1] & 127, o = 2;
      if (n === 127 || !(tampon[1] & 128) || !(tampon[0] & 128)) return s.destroy();
      if (n === 126) { if (tampon.length < 8) return; n = tampon.readUInt16BE(2); o = 4; }
      if (n > 16000) return s.destroy();
      if (tampon.length < o + 4 + n) return;
      const masque = tampon.subarray(o, o + 4), corps = Buffer.from(tampon.subarray(o + 4, o + 4 + n));
      for (let k = 0; k < n; k++) corps[k] ^= masque[k & 3];
      tampon = tampon.subarray(o + 4 + n);
      if (op === 8) return s.end(trame("", 8));
      if (op === 9) s.write(trame(corps, 10));
      if (op === 1) recoit(c, salon, corps.toString());
    }
  });
  const veille = setInterval(() => { if (!c.vivant) return s.destroy(); c.vivant = false; s.write(trame("", 9)); }, 20000);
  s.on("error", () => s.destroy());
  s.on("close", () => {
    clearInterval(veille);
    const i = salon.indexOf(c);
    if (i >= 0) salon.splice(i, 1);
    if (salon.length) roles(salon); else salons.delete(nom);
  });
});
serveur.listen(PORT, () => console.log("Bagarre de Peluches : http://localhost:" + PORT));
