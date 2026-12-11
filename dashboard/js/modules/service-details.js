// ═════ DETALHE DO APP: fatos rápidos, endpoints, quem chama quem, Kafka ═════
const norm = t => String(t).toLowerCase().replace(/\$\{[^}]*\}/g, "").replace(/[^a-z0-9]/g, "");
function relacoes(s) {
  const alvo = n => { const k = norm(n); return k && SERVICES.find(o => o !== s && (norm(o.name) === k || (k.length >= 5 && norm(o.name).includes(k)))); };
  const chama = s.calls.map(n => ({ n, svc: alvo(n) }));
  const chamadoPor = SERVICES.filter(o => o !== s && o.calls.some(n => { const k = norm(n), me = norm(s.name); return k && (me === k || (k.length >= 5 && me.includes(k))); }));
  return { chama, chamadoPor };
}
function nomeChip(x) { return `<button class="rel-chip" onclick="openPanel('${x.replace(/'/g, "\\'")}')">${esc(x)}</button>`; }
function quickFacts(s) {
  const obs = [/actuator/i.test(s.deps) && "Actuator (health)", /springdoc|swagger/i.test(s.deps) && "Swagger/OpenAPI", /opentelemetry/i.test(s.deps) && "OpenTelemetry"].filter(Boolean).join(", ");
  const f = [["runtime", s.runtime], ["porta", s.port], ["observabilidade", obs], ["branch", s.gitBranch], ["último commit", s.gitCommit]].filter(x => x[1]);
  let g = f.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  return g ? `<div class="psec"><div class="psec-title">ambiente e repositório</div><dl class="facts">${g}</dl></div>` : "";
}
function depthSections(s) {
  let o = "";
  const { chama, chamadoPor } = relacoes(s);
  if (chama.length || chamadoPor.length) {
    o += `<div class="psec"><div class="psec-title">relações</div>`;
    const listaRelacoes = (titulo, itens, chip) => itens.length
      ? `<div class="relation-group"><div class="rel-lbl">${titulo} (${itens.length})</div><div class="relation-items">${itens.map(chip).join("")}</div></div>`
      : "";
    o += listaRelacoes("chama", chama, c => c.svc ? nomeChip(c.svc.name) : `<span class="rel-chip" title="não é um dos repos analisados">${esc(c.n)}</span>`);
    o += listaRelacoes("chamado por", chamadoPor, c => nomeChip(c.name));
    o += `</div>`;
  }
  if (s.epList.length) {
    const ep = e => { const [m, ...r] = e.split(" "); return `<div class="ep"><span class="ep-m ep-${esc(m)}">${esc(m)}</span><span>${esc(r.join(" "))}</span></div>`; };
    o += `<div class="psec"><div class="psec-title">endpoints (${s.epList.length})</div>${s.epList.map(ep).join("")}</div>`;
  }
  return o;
}
