export function measure(label, run, repeat = 1) {
  const start = performance.now();

  let result;

  for (let i = 0; i < repeat; i++) {
    result = run();
  }

  const ms = (performance.now() - start) / repeat;

  console.log(
    `${label.padEnd(22)} ${ms.toFixed(2).padStart(9)} ms`
  );

  return result;
}