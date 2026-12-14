import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {StreetNetwork, freePorts, feasibilityText} from '../demo/src/network.mjs';
import {DemoProvider} from '../demo/src/provider.mjs';
const data = JSON.parse(await readFile(new URL('../demo/data/network.json', import.meta.url)));
const network = new StreetNetwork(data);

test('ordena pelo percurso: CTO a 10 m exige 210 m e perde para a rota de 60 m', () => {
  const routes = network.routes({x:0,y:0}, data.ctos);
  assert.equal(routes[0].cto.id, 'CTO-DEMO-1002-01');
  assert.equal(routes[0].metres, 60);
  const near = routes.find(r => r.cto.id === 'CTO-DEMO-1001-01');
  assert.equal(near.straight, 10); assert.equal(near.metres, 210);
});
test('pontos na mesma aresta usam o trecho direto e incluem acessos', () => {
  const data={unit:'metres',bounds:[-30,-30,200,200],nodes:[[0,0],[100,0]],edges:[[0,1,'A']]};
  const route=new StreetNetwork(data).routes({x:20,y:10},[{id:'CTO-DEMO',x:80,y:20}])[0];
  assert.equal(route.street,60);assert.equal(route.metres,90);
});
test('a posição exata da CTO tem percurso zero', () => {
  const routes=network.routes({x:-60,y:0},data.ctos);
  assert.equal(routes[0].metres,0);
});
test('trecho isolado não cria ligação artificial', () => {
  assert.deepEqual(network.routes({x:330,y:50},data.ctos),[]);
});
test('o raio filtra candidatas pela distância em linha reta', () => {
  const routes=network.routes({x:0,y:0},data.ctos,15);
  assert.equal(routes.length,1);assert.equal(routes[0].cto.id,'CTO-DEMO-1001-01');
});
test('rejeita coordenadas inválidas, fora do recorte e raio inválido', () => {
  for(const point of [{x:NaN,y:0},{x:Infinity,y:0},{x:'0',y:0},{x:10000,y:0}])assert.throws(()=>network.routes(point,data.ctos));
  for(const radius of [0,-1,2001,NaN,'500'])assert.throws(()=>network.routes({x:0,y:0},data.ctos,radius));
});
test('rejeita arestas inválidas e com comprimento zero', () => {
  assert.throws(()=>new StreetNetwork({unit:'metres',nodes:[[0,0]],edges:[[0,2,'A']]}));
  assert.throws(()=>new StreetNetwork({unit:'metres',nodes:[[0,0]],edges:[[0,0,'A']]}));
});
test('estado desconhecido não é considerado livre', () => {
  assert.deepEqual(freePorts([{number:1,status:'unknown'},{number:2,status:'free'},{number:3,status:'occupied'}]).map(p=>p.number),[2]);
});
test('numeração duplicada ou inválida não confirma disponibilidade', () => {
  assert.throws(()=>freePorts([{number:1,status:'free'},{number:1,status:'free'}]));
  assert.throws(()=>freePorts([{number:0,status:'free'}]));
});
test('nova consulta detecta que a porta escolhida ficou ocupada', async () => {
  const provider=new DemoProvider(data),id='CTO-DEMO-1002-01';
  assert.equal((await provider.getPorts(id)).free[0].number,2);
  provider.toggleTestPort(id,2);
  const next=await provider.getPorts(id);
  assert.equal(next.free[0].number,4);assert.equal(next.reserved,false);
});
test('uma CTO pode ficar sem nenhuma porta livre confirmada', async () => {
  const provider=new DemoProvider(data),id='CTO-DEMO-1002-01';
  for(const port of (await provider.getPorts(id)).free)provider.toggleTestPort(id,port.number);
  assert.deepEqual((await provider.getPorts(id)).free,[]);
});
test('alterar e restaurar uma aba não muda a base original', async () => {
  const first=new DemoProvider(data),second=new DemoProvider(data),id='CTO-DEMO-1002-01';
  first.toggleTestPort(id,2);assert.equal((await second.getPorts(id)).free.length,2);
  first.reset();assert.equal((await first.getPorts(id)).free.length,2);
});
test('provedor recusa dados que não estejam marcados como sintéticos', () => {
  assert.throws(()=>new DemoProvider({...data,synthetic:false}));
});
test('a ficha possui cinco campos e identifica coordenadas fictícias', () => {
  const route=network.routes({x:0,y:0},data.ctos)[0];
  const lines=feasibilityText(route,{number:2}).split('\n');
  assert.equal(lines.length,5);assert.match(lines[0],/CTO-DEMO/);assert.match(lines[3],/60 m/);assert.match(lines[4],/fictícia/);
});
