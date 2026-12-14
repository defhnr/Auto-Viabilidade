import {freePorts, validatePoint} from './network.mjs';
/** Provedor explicitamente fictício. O estado é isolado na aba e nunca sai dela. */
export class DemoProvider {
  constructor(data) {
    if (data.synthetic !== true) throw new Error('O laboratório aceita somente dados fictícios.');
    this.original = structuredClone(data);
    this.reset();
  }
  reset() { this.data = structuredClone(this.original); this.revision = 1; }
  async listNearby(point, radius) {
    validatePoint(point);
    if (typeof radius !== 'number' || !Number.isFinite(radius) || radius <= 0 || radius > 2000) throw new Error('Raio inválido.');
    return this.data.ctos.filter(c => Math.hypot(c.x - point.x, c.y - point.y) <= radius).map(c => {
      const {ports, ...publicCto} = c;
      return {...publicCto};
    });
  }
  async getPorts(id) {
    const cto = this.data.ctos.find(c => c.id === id);
    if (!cto) throw new Error('CTO não encontrada no cenário.');
    const ports = structuredClone(cto.ports);
    return {ports, free: freePorts(ports), revision: this.revision, source: 'Dados fictícios locais', reserved: false};
  }
  toggleTestPort(id, number) {
    const port = this.data.ctos.find(c => c.id === id)?.ports.find(p => p.number === number);
    if (!port || port.status === 'unknown') throw new Error('Porta indisponível para alteração no cenário.');
    port.status = port.status === 'free' ? 'occupied' : 'free';
    this.revision += 1;
  }
}
