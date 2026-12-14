/** Grafo métrico do laboratório. Não contém geolocalização ou rede de operadora. */
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function validatePoint(point) {
  if (!point || typeof point.x !== 'number' || typeof point.y !== 'number' ||
      !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
    throw new Error('Informe coordenadas X e Y numéricas.');
  }
}
export function freePorts(ports) {
  const seen = new Set();
  for (const p of ports) {
    if (!Number.isInteger(p.number) || p.number < 1 || seen.has(p.number)) {
      throw new Error('Cadastro de portas inconsistente.');
    }
    seen.add(p.number);
  }
  return ports.filter(p => p.status === 'free').sort((a, b) => a.number - b.number);
}
export class StreetNetwork {
  constructor(data) {
    if (data.unit !== 'metres' || !Array.isArray(data.nodes) || !data.nodes.length || !data.edges?.length) {
      throw new Error('Grafo inválido.');
    }
    this.data = data;
    this.adjacency = data.nodes.map(() => []);
    this.edges = data.edges.map(([a, b, name], index) => {
      const start = data.nodes[a], end = data.nodes[b];
      if (!start || !end || !start.every(Number.isFinite) || !end.every(Number.isFinite)) throw new Error('Aresta inválida.');
      const metres = length(start, end);
      if (metres === 0) throw new Error('Aresta de comprimento zero.');
      this.adjacency[a].push([b, metres]);
      this.adjacency[b].push([a, metres]);
      return {a, b, name, index, start, end, metres};
    });
  }
  contains(point) {
    validatePoint(point);
    const [west, south, east, north] = this.data.bounds;
    return point.x >= west && point.x <= east && point.y >= south && point.y <= north;
  }
  snap(point) {
    validatePoint(point);
    let best;
    for (const edge of this.edges) {
      const [x, y] = edge.start;
      const dx = edge.end[0] - x, dy = edge.end[1] - y;
      const t = Math.max(0, Math.min(1, ((point.x - x) * dx + (point.y - y) * dy) / edge.metres ** 2));
      const xy = [x + t * dx, y + t * dy];
      const access = length([point.x, point.y], xy);
      if (!best || access < best.access) best = {edge, xy, access, along: t * edge.metres};
    }
    return best;
  }
  routes(point, ctos, radius = 500) {
    if (!this.contains(point)) throw new Error('Ponto fora do cenário.');
    if (typeof radius !== 'number' || !Number.isFinite(radius) || radius <= 0 || radius > 2000) throw new Error('O raio deve estar entre 1 e 2.000 m.');
    const origin = this.snap(point);
    const costs = this.data.nodes.map(() => Infinity), previous = this.data.nodes.map(() => -1);
    costs[origin.edge.a] = origin.along;
    costs[origin.edge.b] = origin.edge.metres - origin.along;
    const open = new Set([origin.edge.a, origin.edge.b]);
    while (open.size) {
      let current = -1;
      for (const id of open) if (current < 0 || costs[id] < costs[current]) current = id;
      open.delete(current);
      for (const [next, weight] of this.adjacency[current]) {
        const candidate = costs[current] + weight;
        if (candidate >= costs[next]) continue;
        costs[next] = candidate;
        previous[next] = current;
        open.add(next);
      }
    }
    const routes = [];
    for (const cto of ctos) {
      validatePoint(cto);
      const straight = length([point.x, point.y], [cto.x, cto.y]);
      if (!this.contains(cto) || straight > radius) continue;
      const destination = this.snap(cto), {a, b, metres} = destination.edge;
      const viaA = costs[a] + destination.along, viaB = costs[b] + metres - destination.along;
      let street = Math.min(viaA, viaB), end = viaA <= viaB ? a : b;
      if (origin.edge.index === destination.edge.index && Math.abs(origin.along - destination.along) <= street) {
        street = Math.abs(origin.along - destination.along);
        end = -1;
      }
      if (!Number.isFinite(street)) continue;
      const path = [];
      for (let id = end; id !== -1; id = previous[id]) path.push(this.data.nodes[id]);
      path.reverse();
      routes.push({cto, straight, street, metres: street + origin.access + destination.access,
        accessClient: origin.access, accessCto: destination.access,
        path: [[point.x, point.y], origin.xy, ...path, destination.xy, [cto.x, cto.y]]});
    }
    return routes.sort((a, b) => a.metres - b.metres || a.cto.id.localeCompare(b.cto.id));
  }
}
export function feasibilityText(route, port) {
  return [
    `CTO: ${route.cto.id}`,
    `PORTA: ${port.number}`,
    `VLAN: ${route.cto.vlan} (cenário fictício)`,
    `DISTÂNCIA Cliente/CTO: ~${Math.round(route.metres)} m (pelas ruas do cenário)`,
    `Localização da CTO: X ${route.cto.x} m, Y ${route.cto.y} m (fictícia)`
  ].join('\n');
}
