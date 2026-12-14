import {StreetNetwork, feasibilityText} from './network.mjs';
import {DemoProvider} from './provider.mjs';
const id = value => document.getElementById(value);
let data, network, provider, routes = [], selected = 0, point = {x: 0, y: 0}, chosenPort = null, generation = 0, transform;
const status = message => { id('status').textContent = message; };
function metrics() {
  id('countCtos').textContent = provider.data.ctos.length;
  id('countFree').textContent = provider.data.ctos.flatMap(c => c.ports).filter(p => p.status === 'free').length;
}
function clearResult() {
  generation++; routes = []; chosenPort = null;
  id('report').hidden = true; id('sheet').textContent = ''; id('copyStatus').textContent = '';
  id('copy').disabled = true;
}
function draw() {
  if (!data) return;
  const canvas = id('map'), rect = canvas.getBoundingClientRect(), ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * ratio); canvas.height = Math.round(rect.height * ratio);
  const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio);
  const [west, south, east, north] = data.bounds, padding = 35;
  const scale = Math.min((rect.width - padding * 2) / (east - west), (rect.height - padding * 2) / (north - south));
  const ox = (rect.width - (east - west) * scale) / 2, oy = (rect.height - (north - south) * scale) / 2;
  const xy = p => [ox + (p[0] - west) * scale, rect.height - oy - (p[1] - south) * scale];
  transform = (x, y) => ({x: west + (x - ox) / scale, y: south + (rect.height - oy - y) / scale});
  ctx.lineCap = 'round';
  for (const edge of network.edges) {
    const a = xy(edge.start), b = xy(edge.end);
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.strokeStyle = '#cdc4cf'; ctx.lineWidth = 11; ctx.stroke();
    ctx.strokeStyle = '#fffefa'; ctx.lineWidth = 8; ctx.stroke();
  }
  const route = routes[selected];
  if (route) {
    ctx.beginPath(); route.path.forEach((p, i) => i ? ctx.lineTo(...xy(p)) : ctx.moveTo(...xy(p)));
    ctx.lineWidth = 4; ctx.strokeStyle = '#b44e2c'; ctx.stroke();
  }
  for (const cto of provider.data.ctos) {
    const [x, y] = xy([cto.x, cto.y]); ctx.fillStyle = '#694b72';
    ctx.fillRect(x - 5, y - 5, 10, 10); ctx.font = '11px monospace'; ctx.textAlign = cto.x < 0 ? 'right' : 'left';
    const label = cto.id.split('-').slice(-2).join('-');
    const labelX = cto.x < 0 ? x - 10 : x + 10;
    ctx.fillText(label, labelX, y - 12);
  }
  const p = xy([point.x, point.y]); ctx.save(); ctx.translate(...p); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = '#b44e2c'; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  ctx.fillStyle = '#685d6b'; ctx.font = '10px system-ui'; ctx.textAlign = 'left';
  ctx.fillText('Ruas e posições inventadas para demonstração', 14, rect.height - 12);
}
async function checkPorts(preferred) {
  const route = routes[selected]; if (!route) return false;
  const version = generation, response = await provider.getPorts(route.cto.id);
  if (version !== generation) return false;
  chosenPort = response.free.find(p => p.number === preferred) || response.free[0] || null;
  id('ports').replaceChildren();
  for (const port of response.ports) {
    const span = document.createElement('span'); span.className = 'port ' + port.status;
    const state = {free: 'livre', occupied: 'ocupada', unknown: 'desconhecida'}[port.status] || 'desconhecida';
    span.textContent = port.number + ' · ' + ({free: 'L', occupied: 'O'}[port.status] || '?');
    span.title = `Porta ${port.number}: ${state}`; id('ports').append(span);
  }
  id('availability').textContent = response.free.length + ' livre(s)';
  id('sheet').textContent = chosenPort ? feasibilityText(route, chosenPort) : 'Nenhuma porta livre confirmada nesta CTO. Escolha outra candidata ou restaure o cenário.';
  id('copy').disabled = !chosenPort; id('occupy').disabled = !chosenPort; id('fill').disabled = !response.free.length;
  metrics(); return Boolean(chosenPort);
}
async function selectCandidate(index) {
  selected = index; chosenPort = null; id('copyStatus').textContent = ''; id('candidate').value = String(index);
  const route = routes[index];
  id('comparison').textContent = `Linha reta: ${Math.round(route.straight)} m · Percurso: ${Math.round(route.metres)} m, incluindo os acessos às ruas. VLAN cadastrada apenas no cenário.`;
  await checkPorts(); draw();
}
async function query() {
  clearResult();
  const x = id('x'), y = id('y'), radius = id('radius');
  if (![x, y, radius].every(c => c.value !== '' && c.validity.valid)) throw new Error('Confira as coordenadas e o raio informados.');
  point = {x: Number(x.value), y: Number(y.value)};
  const version = generation, candidates = await provider.listNearby(point, Number(radius.value));
  if (version !== generation) return;
  routes = network.routes(point, candidates, Number(radius.value)); selected = 0;
  id('candidate').replaceChildren();
  if (!routes.length) { draw(); status('Nenhuma rota mapeada até uma CTO neste recorte e raio. Confira o grafo; isso não comprova inviabilidade física.'); return; }
  for (let i = 0; i < routes.length; i++) {
    id('candidate').add(new Option(`${routes[i].cto.id} · ${Math.round(routes[i].metres)} m`, String(i)));
  }
  for (let i = 0; i < routes.length; i++) {
    const response = await provider.getPorts(routes[i].cto.id);
    if (version !== generation) return;
    if (response.free.length) { selected = i; break; }
  }
  id('report').hidden = false; await selectCandidate(selected);
  status(chosenPort ? 'CTO com porta livre no cenário. Compare o percurso e confira a ficha antes de copiar.' : 'Há percurso no grafo, mas nenhuma porta livre confirmada nas candidatas.');
}
async function runQuery() {
  id('query').disabled = true;
  try { await query(); } catch (e) { clearResult(); status(e.message); draw(); }
  finally { id('query').disabled = false; }
}
id('queryForm').onsubmit = e => { e.preventDefault(); runQuery(); };
for (const key of ['x', 'y', 'radius']) id(key).oninput = () => { clearResult(); status('Local alterado. Faça uma nova consulta.'); draw(); };
id('candidate').onchange = () => selectCandidate(Number(id('candidate').value));
id('recheck').onclick = async () => { await checkPorts(chosenPort?.number); id('copyStatus').textContent = 'Portas conferidas no cenário fictício. Nenhuma reserva realizada.'; };
id('copy').onclick = async () => {
  id('copy').disabled = true;
  const previous = chosenPort?.number, version = generation;
  try {
    if (!await checkPorts(previous)) throw new Error('Cópia bloqueada: não há porta livre confirmada nesta CTO. Escolha outra candidata.');
    if (version !== generation) return;
    const prefix = previous !== chosenPort.number ? `A porta ${previous} ficou ocupada. Selecionada a porta ${chosenPort.number}. ` : '';
    try { await navigator.clipboard.writeText(id('sheet').textContent); id('copyStatus').textContent = prefix + 'Ficha copiada. Disponibilidade conferida novamente; sem reserva.'; }
    catch { const range = document.createRange(); range.selectNodeContents(id('sheet')); const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range); id('copyStatus').textContent = prefix + 'Ficha conferida e selecionada. Pressione Ctrl+C para copiar.'; }
  } catch (e) { id('copyStatus').textContent = e.message; }
  finally { id('copy').disabled = !chosenPort; }
};
id('occupy').onclick = () => {
  if (!chosenPort) return;
  provider.toggleTestPort(routes[selected].cto.id, chosenPort.number); id('occupy').disabled = true;
  id('copyStatus').textContent = `A porta ${chosenPort.number} foi ocupada no cenário. Ao copiar, a ferramenta precisa consultar novamente.`; metrics();
};
id('fill').onclick = async () => {
  const route = routes[selected]; if (!route) return;
  const response = await provider.getPorts(route.cto.id);
  for (const port of response.free) provider.toggleTestPort(route.cto.id, port.number);
  id('occupy').disabled = true; id('fill').disabled = true;
  id('copyStatus').textContent = 'Todas as portas livres desta CTO foram ocupadas no cenário. Tente copiar a ficha para verificar o bloqueio.'; metrics();
};
function scenario() {
  const s = data.scenarios.find(s => s.id === id('scenario').value);
  id('x').value = s.point.x; id('y').value = s.point.y; id('scenarioDescription').textContent = s.description;
  runQuery();
}
id('scenario').onchange = scenario;
id('reset').onclick = () => { provider.reset(); id('scenario').value = 'detour'; id('radius').value = '500'; metrics(); scenario(); };
id('map').onclick = event => {
  if (!transform) return; const rect = id('map').getBoundingClientRect(), p = transform(event.clientX - rect.left, event.clientY - rect.top);
  if (!network.contains(p)) return;
  id('x').value = p.x.toFixed(1); id('y').value = p.y.toFixed(1); id('scenarioDescription').textContent = 'Ponto escolhido no mapa esquemático.'; runQuery();
};
window.addEventListener('resize', draw);
try {
  const response = await fetch(new URL('../data/network.json', import.meta.url));
  if (!response.ok) throw new Error(); data = await response.json();
  provider = new DemoProvider(data); network = new StreetNetwork(data); metrics(); id('reset').disabled = false;
  id('scenario').replaceChildren(); for (const s of data.scenarios) id('scenario').add(new Option(s.name, s.id));
  await runQuery(); id('scenarioDescription').textContent = data.scenarios[0].description;
} catch { status('Não foi possível abrir os dados locais. Inicie o servidor conforme o README; não abra o HTML por file://.'); }
