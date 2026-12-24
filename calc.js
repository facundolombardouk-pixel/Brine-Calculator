// Lógica pura, sin interfaz. Convención: 1 % p/v = 10 g de sal por litro de solución final.
const SOLUBILITY_NOTICE = 30; // %: umbral de AVISO, no de bloqueo (depende de temperatura y tipo de sal)
function num(s){s=String(s).trim().replace(',','.');return /^(\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN}
// Validación matemática: es la única que impide calcular
function calc(mode,c1,c2,v){
  const need = mode==='a' ? [c1,c2,v] : [c2,v];
  if(need.some(x=>!Number.isFinite(x))) return {error:'Completá todos los campos con números.'};
  if(need.some(x=>x<=0)) return {error:'Los valores tienen que ser mayores que cero.'};
  if(mode==='a'){
    if(c2>c1) return {error:'No se puede lograr agregando solo agua: la concentración final es mayor que la original.'};
    return {base:c2*v/c1};
  }
  return {salt:v*c2*10};
}
// Advertencia de solubilidad, independiente del cálculo
function solubilityWarning(mode,c1,c2){
  const top = mode==='a' ? Math.max(c1,c2) : c2;
  return top>SOLUBILITY_NOTICE ? 'Atención: concentración cercana o superior a la saturación. Puede quedar sal sin disolver; el límite depende de la temperatura y del tipo de sal.' : '';
}
if(typeof module!=='undefined') module.exports={num,calc,solubilityWarning};
