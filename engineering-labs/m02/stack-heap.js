// The stack: one frame for each function call that is running.
// The heap: objects and arrays, kept until nothing uses them.

console.log('1. The stack has a limit');

function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n - 1); // one more frame for each call
}

console.log('sumTo(1,000) =', sumTo(1000));


try {
  sumTo(1_000_000);
} catch (error) {
  console.log(
    'sumTo(1,000,000):',
    error.name,
    '-',
    error.message
  );
}


let depth = 0;

function dive() {
  depth++;
  dive();
}

try {
  dive();
} catch {
  /* the stack is full */
}

console.log(
  'Frames before the stack was full: about',
  Math.round(depth / 1000) * 1000
);

console.log('\n2. A loop uses one frame');

function sumLoop(n) {
  let total = 0;

  for (let i = 1; i <= n; i++) {
    total += i;
  }

  return total;
}

console.log(
  'sumLoop(1,000,000) =',
  sumLoop(1_000_000)
);


console.log('\n3. Values are copied. Objects are shared.');

let a = 10;
let b = a; // a copy of the value

b = 20;

console.log('numbers:', { a, b });



const task = {
  title: 'Write tests',
  tags: ['work']
};

const same = task; // the same object on the heap

same.title = 'Changed!';

console.log('same object:', task.title);



const shallow = { ...task }; // new object, but tags is shared

shallow.tags.push('urgent');

console.log(
  'shallow copy shares tags:',
  task.tags
);


const deep = structuredClone(task); // a full copy

deep.tags.push('later');

console.log(
  'deep copy does not:',
  task.tags
);