// A small helper that we use in the whole module.
export function measure(label, run) {
  const start = performance.now();
  const result = run();
  const ms = performance.now() - start;
  console.log(`${label.padEnd(34)} ${ms.toFixed(2).padStart(9)} ms`);
  return result;
}