// node_modules/unist-util-is/lib/index.js
var convert = (
  // Note: overloads in JSDoc can’t yet use different `@template`s.
  /**
   * @type {(
   *   (<Condition extends string>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & {type: Condition}) &
   *   (<Condition extends Props>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Condition) &
   *   (<Condition extends TestFunction>(test: Condition) => (node: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node & Predicate<Condition, Node>) &
   *   ((test?: null | undefined) => (node?: unknown, index?: number | null | undefined, parent?: Parent | null | undefined, context?: unknown) => node is Node) &
   *   ((test?: Test) => Check)
   * )}
   */
  /**
   * @param {Test} [test]
   * @returns {Check}
   */
  (function(test) {
    if (test === null || test === void 0) {
      return ok;
    }
    if (typeof test === "function") {
      return castFactory(test);
    }
    if (typeof test === "object") {
      return Array.isArray(test) ? anyFactory(test) : (
        // Cast because `ReadonlyArray` goes into the above but `isArray`
        // narrows to `Array`.
        propertiesFactory(
          /** @type {Props} */
          test
        )
      );
    }
    if (typeof test === "string") {
      return typeFactory(test);
    }
    throw new Error("Expected function, string, or object as test");
  })
);
function anyFactory(tests) {
  const checks = [];
  let index = -1;
  while (++index < tests.length) {
    checks[index] = convert(tests[index]);
  }
  return castFactory(any);
  function any(...parameters) {
    let index2 = -1;
    while (++index2 < checks.length) {
      if (checks[index2].apply(this, parameters)) return true;
    }
    return false;
  }
}
function propertiesFactory(check) {
  const checkAsRecord = (
    /** @type {Record<string, unknown>} */
    check
  );
  return castFactory(all);
  function all(node) {
    const nodeAsRecord = (
      /** @type {Record<string, unknown>} */
      /** @type {unknown} */
      node
    );
    let key;
    for (key in check) {
      if (nodeAsRecord[key] !== checkAsRecord[key]) return false;
    }
    return true;
  }
}
function typeFactory(check) {
  return castFactory(type);
  function type(node) {
    return node && node.type === check;
  }
}
function castFactory(testFunction) {
  return check;
  function check(value, index, parent) {
    return Boolean(
      looksLikeANode(value) && testFunction.call(
        this,
        value,
        typeof index === "number" ? index : void 0,
        parent || void 0
      )
    );
  }
}
function ok() {
  return true;
}
function looksLikeANode(value) {
  return value !== null && typeof value === "object" && "type" in value;
}

// node_modules/unist-util-visit-parents/lib/color.node.js
function color(d) {
  return "\x1B[33m" + d + "\x1B[39m";
}

// node_modules/unist-util-visit-parents/lib/index.js
var empty = [];
var CONTINUE = true;
var EXIT = false;
var SKIP = "skip";
function visitParents(tree, testOrEnterOrVisitors, enterOrVisitorsOrReverse, reverse) {
  if (!tree || typeof tree !== "object") {
    throw new Error("Unexpected value `" + tree + "` for `tree`, expected node");
  }
  let preorder = true;
  let check;
  let visitors;
  let enter;
  let exit;
  if (typeof enterOrVisitorsOrReverse === "function" || enterOrVisitorsOrReverse && typeof enterOrVisitorsOrReverse === "object") {
    check = /** @type {Test} */
    testOrEnterOrVisitors;
    visitors = enterOrVisitorsOrReverse;
    if (reverse) preorder = false;
  } else {
    visitors = /** @type {Visitors | Visitor} */
    testOrEnterOrVisitors;
    if (enterOrVisitorsOrReverse) preorder = false;
  }
  if (typeof visitors === "function") {
    enter = visitors;
  } else if (visitors && typeof visitors === "object") {
    if (visitors.enter === null || visitors.enter === void 0) {
    } else if (typeof visitors.enter === "function") {
      enter = visitors.enter;
    } else {
      throw new Error(
        "Unexpected value `" + visitors.enter + "` for `visitors.enter`, expected optional visitor"
      );
    }
    if (typeof visitors.exit === "function") {
      exit = visitors.exit;
    } else {
      throw new Error(
        "Unexpected value `" + visitors.exit + "` for `visitors.exit`, expected visitor (pass a visitor directly if you only want an enter visitor)"
      );
    }
  } else {
    throw new Error(
      "Unexpected value `" + visitors + "` for `enter` or `visitors`, expected visitor or object with visitors"
    );
  }
  const is2 = convert(check);
  const step = preorder ? 1 : -1;
  factory(tree, void 0, [])();
  function factory(node, index, parents) {
    const value = (
      /** @type {Record<string, unknown>} */
      node && typeof node === "object" ? node : {}
    );
    if (typeof value.type === "string") {
      const name = (
        // `hast`
        typeof value.tagName === "string" ? value.tagName : (
          // `xast`
          typeof value.name === "string" ? value.name : void 0
        )
      );
      Object.defineProperty(visit2, "name", {
        value: "node (" + color(node.type + (name ? "<" + name + ">" : "")) + ")"
      });
    }
    return visit2;
    function visit2() {
      const matches = !check || is2(node, index, parents[parents.length - 1] || void 0);
      let result = empty;
      if (enter && matches) {
        result = toResult(enter(node, parents, index));
        if (result[0] === EXIT) {
          return result;
        }
      }
      if ("children" in node && node.children) {
        const nodeAsParent = (
          /** @type {UnistParent} */
          node
        );
        if (nodeAsParent.children && result[0] !== SKIP) {
          let offset = (preorder ? -1 : nodeAsParent.children.length) + step;
          const grandparents = [...parents, nodeAsParent];
          while (offset > -1 && offset < nodeAsParent.children.length) {
            const child = nodeAsParent.children[offset];
            const subresult = factory(child, offset, grandparents)();
            if (subresult[0] === EXIT) {
              return subresult;
            }
            offset = typeof subresult[1] === "number" ? subresult[1] : offset + step;
          }
        }
      }
      if (exit && matches) {
        const exitResult = toResult(exit(node, parents, index));
        if (exitResult[0] === SKIP) {
          throw new Error(
            "Unexpected value `" + exitResult[0] + "` from `exit`, expected `CONTINUE`, `EXIT`, index, or nothing"
          );
        }
        if (exitResult[0] === EXIT || typeof exitResult[1] === "number") {
          return exitResult;
        }
      }
      return result;
    }
  }
}
function toResult(value) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === "number") {
    return [CONTINUE, value];
  }
  return value === null || value === void 0 ? empty : [value];
}

// node_modules/unist-util-visit/lib/index.js
function visit(tree, testOrEnterOrVisitors, enterOrVisitorsOrReverse, maybeReverse) {
  let check;
  let visitors;
  let reverse;
  if (typeof enterOrVisitorsOrReverse === "function" || enterOrVisitorsOrReverse && typeof enterOrVisitorsOrReverse === "object") {
    check = /** @type {Test} */
    testOrEnterOrVisitors;
    visitors = enterOrVisitorsOrReverse;
    reverse = maybeReverse;
  } else {
    visitors = /** @type {Visitor | Visitors} */
    testOrEnterOrVisitors;
    reverse = enterOrVisitorsOrReverse;
  }
  if (typeof visitors === "function") {
    visitParents(tree, check, wrap(visitors), reverse);
  } else {
    visitParents(tree, check, wrapVisitors(visitors), reverse);
  }
}
function wrapVisitors(visitors) {
  if (!visitors || typeof visitors !== "object") return visitors;
  return {
    enter: typeof visitors.enter === "function" ? wrap(visitors.enter) : visitors.enter,
    exit: typeof visitors.exit === "function" ? wrap(visitors.exit) : visitors.exit
  };
}
function wrap(visitor) {
  return overload;
  function overload(node, parents, index) {
    return visitor(node, index, parents[parents.length - 1]);
  }
}

// src/core/extract/spec.ts
function newSpec(functions) {
  return {
    series: [],
    parameters: {},
    variable: "x",
    variable2: null,
    x: null,
    y: null,
    z: null,
    title: null,
    xLabel: null,
    yLabel: null,
    zLabel: null,
    view: null,
    resolution: null,
    grid: true,
    legend: null,
    thickness: null,
    colors: null,
    exactColors: false,
    functions,
    fills: [],
    marks: [],
    paths: [],
    xLog: false,
    yLog: false,
    implicits: [],
    paths3d: [],
    fields: [],
    density: null,
    arrows: "scaled",
    dimensions: 2,
    contour: "off",
    levels: null,
    splane: false,
    gradient: "viridis",
    notes: []
  };
}
var ExtractError = class extends Error {
  line;
  /** The text that failed and the place in it, for a caret under the error. */
  detail;
  constructor(message, line, detail) {
    super(message);
    this.line = line;
    this.detail = detail;
  }
};
function withLine(line, fn) {
  try {
    return fn();
  } catch (e) {
    if (e instanceof ExtractError || !(e instanceof Error)) throw e;
    throw new ExtractError(e.message, line);
  }
}

// src/core/errors.ts
var LineError = class extends Error {
  line;
  constructor(message, line) {
    super(message);
    this.line = line;
  }
};
function toProblem(e) {
  return e instanceof ExtractError ? { line: e.line, message: e.message, detail: e.detail } : { line: e.line, message: e.message };
}
function attemptLine(problems, step) {
  try {
    return step();
  } catch (e) {
    if (e instanceof LineError || e instanceof ExtractError) {
      problems.push(toProblem(e));
      return null;
    }
    throw e;
  }
}

// src/core/math/ast.ts
function variablesOf(node, found = []) {
  switch (node.kind) {
    case "variable":
      if (!found.includes(node.name)) found.push(node.name);
      break;
    case "unary":
      variablesOf(node.arg, found);
      break;
    case "binary":
      variablesOf(node.left, found);
      variablesOf(node.right, found);
      break;
    case "call":
      node.args.forEach((arg) => variablesOf(arg, found));
      break;
  }
  return found;
}
function substitute(node, values) {
  switch (node.kind) {
    case "variable":
      return values[node.name] ?? node;
    case "unary":
      return { ...node, arg: substitute(node.arg, values) };
    case "binary":
      return { ...node, left: substitute(node.left, values), right: substitute(node.right, values) };
    case "call":
      return { ...node, args: node.args.map((a) => substitute(a, values)) };
    default:
      return node;
  }
}

// src/core/math/builtins.ts
var heaviside = (t) => t >= 0 ? 1 : 0;
var FUNCTIONS = {
  sin: { arity: [1, 1], fn: Math.sin, bare: true, inverse: "asin" },
  cos: { arity: [1, 1], fn: Math.cos, bare: true, inverse: "acos" },
  tan: { arity: [1, 1], fn: Math.tan, bare: true, inverse: "atan" },
  sec: { arity: [1, 1], fn: (x) => 1 / Math.cos(x), bare: true },
  csc: { arity: [1, 1], fn: (x) => 1 / Math.sin(x), bare: true },
  cot: { arity: [1, 1], fn: (x) => 1 / Math.tan(x), bare: true },
  asin: { arity: [1, 1], fn: Math.asin, bare: true },
  acos: { arity: [1, 1], fn: Math.acos, bare: true },
  atan: { arity: [1, 1], fn: Math.atan, bare: true },
  arcsin: { arity: [1, 1], fn: Math.asin, bare: true },
  arccos: { arity: [1, 1], fn: Math.acos, bare: true },
  arctan: { arity: [1, 1], fn: Math.atan, bare: true },
  sinh: { arity: [1, 1], fn: Math.sinh, bare: true },
  cosh: { arity: [1, 1], fn: Math.cosh, bare: true },
  tanh: { arity: [1, 1], fn: Math.tanh, bare: true },
  exp: { arity: [1, 1], fn: Math.exp, bare: true },
  ln: { arity: [1, 1], fn: Math.log, bare: true },
  log: { arity: [1, 1], fn: Math.log10, bare: true },
  log2: { arity: [1, 1], fn: Math.log2, bare: true },
  sqrt: { arity: [1, 1], fn: Math.sqrt, bare: true },
  cbrt: { arity: [1, 1], fn: Math.cbrt, bare: true },
  abs: { arity: [1, 1], fn: Math.abs },
  sign: { arity: [1, 1], fn: Math.sign },
  sgn: { arity: [1, 1], fn: Math.sign },
  floor: { arity: [1, 1], fn: Math.floor },
  ceil: { arity: [1, 1], fn: Math.ceil },
  round: { arity: [1, 1], fn: Math.round },
  min: { arity: [1, Infinity], fn: Math.min },
  max: { arity: [1, Infinity], fn: Math.max },
  // Signals: unit step (u(0) = 1), rectangle of width 1, normalised sinc, and
  // the Dirac impulse. An impulse has no value to sample (it is 0 here);
  // impulse.ts draws it as an arrow instead.
  u: { arity: [1, 1], fn: heaviside },
  step: { arity: [1, 1], fn: heaviside },
  heaviside: { arity: [1, 1], fn: heaviside },
  rect: { arity: [1, 1], fn: (t) => Math.abs(t) <= 0.5 ? 1 : 0 },
  sinc: { arity: [1, 1], fn: (t) => t === 0 ? 1 : Math.sin(Math.PI * t) / (Math.PI * t) },
  dirac: { arity: [1, 1], fn: () => 0 },
  // The discrete impulse δ[n]: 1 at n = 0. A discrete plot uses it in place of
  // dirac; it isn't written directly.
  kronecker: { arity: [1, 1], fn: (n) => Math.abs(n) < 1e-9 ? 1 : 0 },
  // Complex numbers (see complex.ts). On a real value these are trivial.
  Re: { arity: [1, 1], fn: (x) => x, bare: true },
  Im: { arity: [1, 1], fn: () => 0, bare: true },
  arg: { arity: [1, 1], fn: (x) => x < 0 ? Math.PI : x >= 0 ? 0 : NaN, bare: true },
  angle: { arity: [1, 1], fn: (x) => x < 0 ? Math.PI : x >= 0 ? 0 : NaN },
  conj: { arity: [1, 1], fn: (x) => x },
  // Decibels of a magnitude, and radians to degrees, for Bode plots.
  dB: { arity: [1, 1], fn: (x) => 20 * Math.log10(Math.abs(x)) },
  db: { arity: [1, 1], fn: (x) => 20 * Math.log10(Math.abs(x)) },
  deg: { arity: [1, 1], fn: (x) => x * 180 / Math.PI }
};
var IMAGINARY_UNITS = ["j", "i"];
var CONSTANTS = {
  pi: Math.PI,
  e: Math.E
};
var GREEK = {
  alpha: "\u03B1",
  beta: "\u03B2",
  gamma: "\u03B3",
  delta: "\u03B4",
  epsilon: "\u03B5",
  zeta: "\u03B6",
  eta: "\u03B7",
  theta: "\u03B8",
  iota: "\u03B9",
  kappa: "\u03BA",
  lambda: "\u03BB",
  mu: "\u03BC",
  nu: "\u03BD",
  xi: "\u03BE",
  rho: "\u03C1",
  sigma: "\u03C3",
  tau: "\u03C4",
  upsilon: "\u03C5",
  phi: "\u03C6",
  chi: "\u03C7",
  psi: "\u03C8",
  omega: "\u03C9",
  Gamma: "\u0393",
  Delta: "\u0394",
  Theta: "\u0398",
  Lambda: "\u039B",
  Xi: "\u039E",
  Pi: "\u03A0",
  Sigma: "\u03A3",
  Upsilon: "\u03A5",
  Phi: "\u03A6",
  Psi: "\u03A8",
  Omega: "\u03A9"
};
var GREEK_VARIANTS = {
  varepsilon: "epsilon",
  vartheta: "theta",
  varphi: "phi",
  varrho: "rho",
  varsigma: "sigma"
};
var KNOWN_NAMES = [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS)].filter((name) => name.length > 1).sort((a, b) => b.length - a.length);

// src/core/math/imaginary.ts
function withImaginary(node, units) {
  switch (node.kind) {
    case "variable":
      return units.includes(node.name) && IMAGINARY_UNITS.includes(node.name) ? { kind: "constant", name: node.name } : node;
    case "unary":
      return { ...node, arg: withImaginary(node.arg, units) };
    case "binary":
      return { ...node, left: withImaginary(node.left, units), right: withImaginary(node.right, units) };
    case "call":
      return { ...node, args: node.args.map((a) => withImaginary(a, units)) };
    default:
      return node;
  }
}

// src/core/math/complex.ts
function usesImaginary(node) {
  switch (node.kind) {
    case "constant":
      return IMAGINARY_UNITS.includes(node.name);
    case "unary":
      return usesImaginary(node.arg);
    case "binary":
      return usesImaginary(node.left) || usesImaginary(node.right);
    case "call":
      return node.args.some(usesImaginary);
    default:
      return false;
  }
}
var add = ([a, b], [c, d]) => [a + c, b + d];
var sub = ([a, b], [c, d]) => [a - c, b - d];
var mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
function div([a, b], [c, d]) {
  const m = c * c + d * d;
  return [(a * c + b * d) / m, (b * c - a * d) / m];
}
var exp = ([a, b]) => [Math.exp(a) * Math.cos(b), Math.exp(a) * Math.sin(b)];
var log = ([a, b]) => [Math.log(Math.hypot(a, b)), Math.atan2(b, a)];
var real = (x) => [x, 0];
function pow(z, w) {
  if (z[1] === 0 && w[1] === 0) {
    const r2 = Math.pow(z[0], w[0]);
    if (!Number.isNaN(r2)) return real(r2);
  }
  if (w[1] === 0 && Number.isInteger(w[0]) && Math.abs(w[0]) <= 64) {
    let out = [1, 0];
    for (let k = 0; k < Math.abs(w[0]); k++) out = mul(out, z);
    return w[0] < 0 ? div([1, 0], out) : out;
  }
  if (z[0] === 0 && z[1] === 0) return w[0] > 0 ? [0, 0] : [NaN, NaN];
  return exp(mul(w, log(z)));
}
var sin = ([a, b]) => [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)];
var cos = ([a, b]) => [Math.cos(a) * Math.cosh(b), -Math.sin(a) * Math.sinh(b)];
var sinh = ([a, b]) => [Math.sinh(a) * Math.cos(b), Math.cosh(a) * Math.sin(b)];
var cosh = ([a, b]) => [Math.cosh(a) * Math.cos(b), Math.sinh(a) * Math.sin(b)];
var abs = ([a, b]) => Math.hypot(a, b);
var angle = ([a, b]) => Math.atan2(b, a);
var COMPLEX_FUNCTIONS = {
  abs: (z) => real(abs(z)),
  arg: (z) => real(angle(z)),
  angle: (z) => real(angle(z)),
  Re: (z) => real(z[0]),
  Im: (z) => real(z[1]),
  conj: ([a, b]) => [a, -b],
  dB: (z) => real(20 * Math.log10(abs(z))),
  db: (z) => real(20 * Math.log10(abs(z))),
  exp,
  ln: log,
  log: (z) => div(log(z), real(Math.LN10)),
  sqrt: (z) => z[1] === 0 && z[0] >= 0 ? real(Math.sqrt(z[0])) : pow(z, real(0.5)),
  sin,
  cos,
  tan: (z) => div(sin(z), cos(z)),
  sinh,
  cosh,
  tanh: (z) => div(sinh(z), cosh(z))
};
var isReal = ([a, b]) => Math.abs(b) <= 1e-9 * Math.max(1, Math.abs(a));
function compileComplex(node) {
  switch (node.kind) {
    case "number": {
      const z = real(node.value);
      return () => z;
    }
    case "constant": {
      const z = IMAGINARY_UNITS.includes(node.name) ? [0, 1] : real(CONSTANTS[node.name]);
      return () => z;
    }
    case "variable": {
      const name = node.name;
      return (s) => real(s[name] ?? NaN);
    }
    case "unary": {
      const arg = compileComplex(node.arg);
      return (s) => {
        const [a, b] = arg(s);
        return [-a, -b];
      };
    }
    case "binary": {
      const left = compileComplex(node.left);
      const right = compileComplex(node.right);
      const op = { "+": add, "-": sub, "*": mul, "/": div, "^": pow }[node.op];
      return (s) => op(left(s), right(s));
    }
    case "call": {
      if (node.defined) throw new Error(`${node.name}(\u2026) is used before it's defined. Move its definition above this line.`);
      const args = node.args.map(compileComplex);
      const complex = COMPLEX_FUNCTIONS[node.name];
      if (complex) return (s) => complex(args[0](s));
      const fn = FUNCTIONS[node.name].fn;
      return (s) => {
        const values = args.map((a) => a(s));
        return values.every(isReal) ? real(fn(...values.map((v) => v[0]))) : [NaN, NaN];
      };
    }
  }
}
function compileComplexToReal(node) {
  const f = compileComplex(node);
  return (s) => {
    const z = f(s);
    return isReal(z) ? z[0] : NaN;
  };
}

// src/core/math/evaluate.ts
function compile(node) {
  return usesImaginary(node) ? compileComplexToReal(node) : compileReal(node);
}
function compileReal(node) {
  switch (node.kind) {
    case "number": {
      const value = node.value;
      return () => value;
    }
    case "constant": {
      const value = CONSTANTS[node.name];
      return () => value;
    }
    case "variable": {
      const name = node.name;
      return (scope) => scope[name] ?? NaN;
    }
    case "unary": {
      const arg = compileReal(node.arg);
      return (scope) => -arg(scope);
    }
    case "binary": {
      const left = compileReal(node.left);
      const right = compileReal(node.right);
      switch (node.op) {
        case "+":
          return (s) => left(s) + right(s);
        case "-":
          return (s) => left(s) - right(s);
        case "*":
          return (s) => left(s) * right(s);
        case "/":
          return (s) => left(s) / right(s);
        case "^":
          return (s) => power(left(s), right(s));
      }
    }
    // falls through only if a new BinaryOp is added without a case
    case "call": {
      if (node.defined) throw new Error(`${node.name}(\u2026) is used before it's defined. Move its definition above this line.`);
      const fn = FUNCTIONS[node.name].fn;
      const args = node.args.map(compileReal);
      if (args.length === 1) {
        const [a] = args;
        return (s) => fn(a(s));
      }
      return (s) => fn(...args.map((a) => a(s)));
    }
  }
}
function power(base, exp2) {
  const result = Math.pow(base, exp2);
  if (!Number.isNaN(result) || base >= 0) return result;
  const inverse = 1 / exp2;
  const odd = Math.round(inverse);
  if (Math.abs(inverse - odd) < 1e-9 && odd % 2 !== 0) return -Math.pow(-base, exp2);
  return result;
}

// src/core/parse/normalize.ts
var GREEK_SYMBOLS = {
  ...Object.fromEntries(Object.entries(GREEK).map(([name, symbol]) => [symbol, `\\${name}`])),
  "\u03F5": "\\epsilon",
  \u03D1: "\\theta",
  \u03D5: "\\phi",
  \u03F1: "\\rho",
  \u03C2: "\\sigma",
  \u03C0: " pi "
};
var SUBSCRIPTS = {
  "\u2080": "0",
  "\u2081": "1",
  "\u2082": "2",
  "\u2083": "3",
  "\u2084": "4",
  "\u2085": "5",
  "\u2086": "6",
  "\u2087": "7",
  "\u2088": "8",
  "\u2089": "9",
  "\u2090": "a",
  "\u2091": "e",
  "\u2095": "h",
  "\u1D62": "i",
  "\u2C7C": "j",
  "\u2096": "k",
  "\u2097": "l",
  "\u2098": "m",
  "\u2099": "n",
  "\u2092": "o",
  "\u209A": "p",
  "\u1D63": "r",
  "\u209B": "s",
  "\u209C": "t",
  "\u1D64": "u",
  "\u1D65": "v",
  "\u2093": "x"
};
var SUPERSCRIPTS = {
  "\u2070": "0",
  "\xB9": "1",
  "\xB2": "2",
  "\xB3": "3",
  "\u2074": "4",
  "\u2075": "5",
  "\u2076": "6",
  "\u2077": "7",
  "\u2078": "8",
  "\u2079": "9",
  "\u207B": "-",
  "\u207A": "+",
  "\u207F": "n",
  "\u02E3": "x"
};
var SYMBOLS = {
  "\xD7": "*",
  "\xB7": "*",
  "\u22C5": "*",
  "\u2219": "*",
  "\xF7": "/",
  "\u2212": "-",
  "\u2013": "-",
  "\u2014": "-",
  "\u2217": "*",
  "\u2032": "'",
  "\u2033": "''",
  \u211C: " Re ",
  \u2111: " Im "
};
var LATEX_NAMES = [
  "sin",
  "cos",
  "tan",
  "sec",
  "csc",
  "cot",
  "arcsin",
  "arccos",
  "arctan",
  "sinh",
  "cosh",
  "tanh",
  "exp",
  "ln",
  "log",
  "min",
  "max",
  "sgn",
  "pi",
  "dirac",
  "arg",
  "Re",
  "Im"
];
var LATEX_IGNORED = ["left", "right", "big", "Big", "bigg", "Bigg", "displaystyle", "quad", "qquad"];
function stripMathDelimiters(text) {
  const t = text.trim();
  for (const [open, close] of [["$$", "$$"], ["$", "$"], ["\\(", "\\)"], ["\\[", "\\]"]]) {
    if (t.startsWith(open) && t.endsWith(close) && t.length >= open.length + close.length) {
      return t.slice(open.length, t.length - close.length).trim();
    }
  }
  return t;
}
function readGroup(s, i) {
  while (s[i] === " ") i++;
  if (s[i] !== "{") return { body: s[i] ?? "", end: i + 1 };
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return { body: s.slice(i + 1, j), end: j + 1 };
  }
  return { body: s.slice(i + 1), end: s.length };
}
function latexToPlain(s) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] !== "\\") {
      out += s[i++];
      continue;
    }
    const match = /^\\([a-zA-Z]+|.)/.exec(s.slice(i));
    const name = match[1];
    i += match[0].length;
    if (name === "frac" || name === "dfrac" || name === "tfrac") {
      const num2 = readGroup(s, i);
      const den = readGroup(s, num2.end);
      out += `((${latexToPlain(num2.body)})/(${latexToPlain(den.body)}))`;
      i = den.end;
    } else if (name === "sqrt") {
      let index = null;
      if (s[i] === "[") {
        const close = s.indexOf("]", i);
        index = s.slice(i + 1, close);
        i = close + 1;
      }
      const arg = readGroup(s, i);
      const body = latexToPlain(arg.body);
      out += index ? `((${body})^(1/(${latexToPlain(index)})))` : `sqrt(${body})`;
      i = arg.end;
    } else if (name === "operatorname" || name === "mathrm" || name === "text" || name === "mathit") {
      const arg = readGroup(s, i);
      out += latexToPlain(arg.body);
      i = arg.end;
    } else if (name === "cdot" || name === "times" || name === "ast") {
      out += "*";
    } else if (name === "div") {
      out += "/";
    } else if (name === "vert" || name === "lvert" || name === "rvert" || name === "|") {
      out += "|";
    } else if (name in GREEK || name in GREEK_VARIANTS) {
      out += `\\${GREEK_VARIANTS[name] ?? name}`;
    } else if (LATEX_NAMES.includes(name)) {
      out += ` ${name} `;
    } else if (LATEX_IGNORED.includes(name) || name === "," || name === ";" || name === "!" || name === " ") {
      out += " ";
    } else {
      out += `\\${name}`;
    }
  }
  return out.replace(
    /_\{([^{}]*)\}|\{|\}/g,
    (match, sub3) => sub3 !== void 0 ? `_{${sub3}}` : match === "{" ? "(" : ")"
  );
}
function unicodeToPlain(s) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch in SUPERSCRIPTS) {
      let run = "";
      while (i < s.length && s[i] in SUPERSCRIPTS) run += SUPERSCRIPTS[s[i++]];
      i--;
      out += `^(${run})`;
    } else if (ch in SUBSCRIPTS) {
      let run = "";
      while (i < s.length && s[i] in SUBSCRIPTS) run += SUBSCRIPTS[s[i++]];
      i--;
      out += `_{${run}}`;
    } else if (ch === "\u221A") {
      out += " sqrt ";
    } else if (ch in GREEK_SYMBOLS) {
      out += GREEK_SYMBOLS[ch];
    } else if (ch in SYMBOLS) {
      out += SYMBOLS[ch];
    } else {
      out += ch;
    }
  }
  return out;
}
function normalizeMath(text) {
  let s = stripMathDelimiters(text);
  s = s.replace(/\*\*/g, "^");
  s = latexToPlain(s);
  s = unicodeToPlain(s);
  return s.replace(/\s+/g, " ").replace(/ '/g, "'").trim();
}

// src/core/parse/pretty.ts
var SUPER = {
  "0": "\u2070",
  "1": "\xB9",
  "2": "\xB2",
  "3": "\xB3",
  "4": "\u2074",
  "5": "\u2075",
  "6": "\u2076",
  "7": "\u2077",
  "8": "\u2078",
  "9": "\u2079",
  "-": "\u207B",
  "+": "\u207A",
  n: "\u207F",
  x: "\u02E3",
  t: "\u1D57",
  i: "\u2071",
  ".": "\xB7"
};
var SUB = {
  "0": "\u2080",
  "1": "\u2081",
  "2": "\u2082",
  "3": "\u2083",
  "4": "\u2084",
  "5": "\u2085",
  "6": "\u2086",
  "7": "\u2087",
  "8": "\u2088",
  "9": "\u2089",
  a: "\u2090",
  e: "\u2091",
  h: "\u2095",
  i: "\u1D62",
  j: "\u2C7C",
  k: "\u2096",
  l: "\u2097",
  m: "\u2098",
  n: "\u2099",
  o: "\u2092",
  p: "\u209A",
  r: "\u1D63",
  s: "\u209B",
  t: "\u209C",
  u: "\u1D64",
  v: "\u1D65",
  x: "\u2093"
};
function prettyName(name) {
  if (name === "pi") return "\u03C0";
  const [base, sub3] = name.split("_");
  const symbol = GREEK[base] ?? base;
  if (!sub3) return symbol;
  const lowered = [...sub3].every((ch) => ch in SUB);
  return lowered ? symbol + [...sub3].map((ch) => SUB[ch]).join("") : `${symbol}_${sub3}`;
}
var SUM = 1;
var PRODUCT = 2;
var UNARY = 3;
var POWER = 4;
var ATOM = 5;
function precedence(node) {
  switch (node.kind) {
    case "binary":
      return node.op === "+" || node.op === "-" ? SUM : node.op === "^" ? POWER : PRODUCT;
    case "unary":
      return UNARY;
    case "number":
      return node.value < 0 ? UNARY : ATOM;
    default:
      return ATOM;
  }
}
function formatNumber(value) {
  if (Number.isInteger(value)) return String(value);
  return String(Number(value.toPrecision(6)));
}
var wrap2 = (text, needed) => needed ? `(${text})` : text;
function superscript(text) {
  let out = "";
  for (const ch of text) {
    if (!(ch in SUPER)) return null;
    out += SUPER[ch];
  }
  return out;
}
var SIGNALS = ["u", "step", "heaviside", "rect", "dirac", "kronecker"];
var discrete = false;
function prettyDiscrete(node) {
  discrete = true;
  try {
    return pretty(node);
  } finally {
    discrete = false;
  }
}
function pretty(node) {
  switch (node.kind) {
    case "number":
      return formatNumber(node.value).replace("-", "\u2212");
    case "constant":
    case "variable":
      return prettyName(node.name);
    case "unary":
      return `\u2212${wrap2(pretty(node.arg), precedence(node.arg) < UNARY)}`;
    case "call":
      if (node.name === "abs") return `|${pretty(node.args[0])}|`;
      if (discrete && (SIGNALS.includes(node.name) || node.defined)) return `${node.name === "dirac" || node.name === "kronecker" ? "\u03B4" : node.name}[${node.args.map(pretty).join(", ")}]`;
      if (node.name === "dirac") return `\u03B4(${pretty(node.args[0])})`;
      if (node.name === "kronecker") return `\u03B4[${pretty(node.args[0])}]`;
      return `${node.name}${"\u2032".repeat(node.prime ?? 0)}(${node.args.map(pretty).join(", ")})`;
    case "binary":
      return prettyBinary(node);
  }
}
function prettyBinary(node) {
  const { op, left, right } = node;
  if (op === "^") {
    const base = wrap2(pretty(left), precedence(left) <= POWER);
    const plainExp = plain(right);
    const sup = plainExp.length <= 4 ? superscript(plainExp) : null;
    return sup ? base + sup : `${base}^${wrap2(pretty(right), precedence(right) < ATOM)}`;
  }
  if (op === "+" || op === "-") {
    const r3 = pretty(right);
    const rightWrapped = wrap2(r3, precedence(right) <= SUM && op === "-");
    if (op === "+" && precedence(right) === UNARY) return `${pretty(left)} \u2212 ${pretty(right).slice(1)}`;
    return `${pretty(left)} ${op === "+" ? "+" : "\u2212"} ${rightWrapped}`;
  }
  const l = wrap2(pretty(left), precedence(left) < PRODUCT);
  if (op === "/") return `${l}/${wrap2(pretty(right), precedence(right) <= UNARY)}`;
  const r2 = wrap2(pretty(right), precedence(right) < PRODUCT || precedence(right) === UNARY);
  const simpleRight = right.kind === "variable" || right.kind === "constant";
  const numberRight = right.kind === "call" || right.kind === "binary" && right.op === "^" && right.left.kind !== "number";
  const juxtapose = simpleRight && endsSimply(left) || numberRight && isNumber(left);
  return juxtapose ? `${l}${r2}` : `${l}\xB7${r2}`;
}
var isNumber = (node) => node.kind === "number" || node.kind === "unary" && node.arg.kind === "number";
function endsSimply(node) {
  if (isNumber(node) || node.kind === "constant" || node.kind === "variable") return true;
  if (node.kind === "unary") return endsSimply(node.arg);
  return node.kind === "binary" && node.op === "*" && !!node.implicit && endsSimply(node.right);
}
function plain(node) {
  switch (node.kind) {
    case "number":
      return formatNumber(node.value);
    case "variable":
      return node.name;
    case "unary":
      return node.arg.kind === "number" || node.arg.kind === "variable" ? `-${plain(node.arg)}` : "(\u2026)";
    default:
      return "(\u2026)";
  }
}

// src/core/parse/tokenizer.ts
var ParseError = class extends Error {
  position;
  constructor(message, position) {
    super(message);
    this.position = position;
  }
};
function tokenize(input, defined = {}) {
  const known = [...Object.keys(defined).filter((n) => n.length > 1), ...KNOWN_NAMES].sort((a, b) => b.length - a.length);
  const tokens = [];
  let i = 0;
  let spaced = false;
  const push = (type, text, position, variable = false) => {
    tokens.push({ type, text, position, spaced, variable });
    spaced = false;
  };
  const subscript = () => {
    if (input[i] !== "_") return;
    const last = tokens[tokens.length - 1];
    const at = i;
    let sub3;
    if (input[i + 1] === "{") {
      const close = input.indexOf("}", i);
      sub3 = close === -1 ? "" : input.slice(i + 2, close);
      if (!/^[a-zA-Z0-9]+$/.test(sub3)) throw new ParseError("A subscript can only hold letters and digits, like x_0 or V_{in}", at);
      i = close + 1;
    } else {
      sub3 = input[i + 1] ?? "";
      if (!/^[a-zA-Z0-9]$/.test(sub3)) throw new ParseError("Missing the subscript after _", at);
      i += 2;
    }
    if (last?.type !== "name" || last.text in FUNCTIONS && last.text.length > 1) {
      throw new ParseError("Only variables can have subscripts", at);
    }
    last.text = `${last.text}_${sub3}`;
    last.variable = true;
  };
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      spaced = true;
      i++;
    } else if (/[0-9.]/.test(ch)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(input.slice(i));
      if (!m) throw new ParseError(`Unexpected "${ch}"`, i);
      push("number", m[0], i);
      i += m[0].length;
    } else if (/[a-zA-Z]/.test(ch)) {
      const run = /^[a-zA-Z]+[0-9]?/.exec(input.slice(i))[0];
      const letters = run.replace(/[0-9]$/, "");
      let j = 0;
      if (letters.length > 1 && letters in GREEK) {
        push("name", letters, i, true);
        j = letters.length;
      }
      while (j < run.length) {
        const rest = run.slice(j);
        const name = known.find((n) => rest.startsWith(n));
        const take = name ?? (/^[a-zA-Z]/.test(rest) ? rest[0] : rest);
        if (/^[0-9]$/.test(take)) push("number", take, i + j);
        else push("name", take, i + j);
        j += take.length;
      }
      i += run.length;
      subscript();
      while (input[i] === "'") {
        const last = tokens[tokens.length - 1];
        last.primes = (last.primes ?? 0) + 1;
        i++;
      }
    } else if ("+-*/^".includes(ch)) {
      push("op", ch, i++);
    } else if ("(),|".includes(ch)) {
      push(ch, ch, i++);
    } else if (ch === "[") {
      push("(", "(", i++);
    } else if (ch === "]") {
      push(")", ")", i++);
    } else if (ch === "\\") {
      const command = /^\\[a-zA-Z]+/.exec(input.slice(i))?.[0] ?? "\\";
      const name = command.slice(1);
      if (!(name in GREEK)) throw new ParseError(`Unknown LaTeX command ${command}`, i);
      push("name", name, i, true);
      i += command.length;
      subscript();
    } else {
      throw new ParseError(`Unexpected "${ch}"`, i);
    }
  }
  push("end", "", input.length);
  return tokens;
}
function variableSource(name) {
  const [base, sub3] = name.split("_");
  return (base in GREEK ? `\\${base}` : base) + (sub3 ? `_{${sub3}}` : "");
}
function variableName(text) {
  let tokens;
  try {
    tokens = tokenize(text);
  } catch {
    return null;
  }
  if (tokens.length !== 2 || tokens[0].type !== "name") return null;
  const { text: name, variable } = tokens[0];
  if (variable) return name;
  return name.length === 1 && !(name in CONSTANTS) ? name : null;
}

// src/core/parse/condition.ts
var COMPARISON = /<=|>=|<|>/;
function normalizeComparisons(text) {
  return text.replace(/\\(?:leqslant|leq|le)\b/g, "<=").replace(/\\(?:geqslant|geq|ge)\b/g, ">=").replace(/\\lt\b/g, "<").replace(/\\gt\b/g, ">").replace(/≤|⩽|=</g, "<=").replace(/≥|⩾|=>/g, ">=").replace(/\\(?:land|wedge)\b|∧|&&/g, " and ");
}
function splitCondition(text) {
  const split = (expression, condition) => ({ expression: expression.trim(), condition: condition?.trim() ?? null });
  const t = text.replace(/\\(?:text|mathrm)\{\s*(for|where|if|when)\s*\}/gi, " $1 ").replace(/\\left\\\{|\\\{/g, "{").replace(/\\right\\\}|\\\}/g, "}").trim();
  const word = /^(.*?)\s+(?:for|where|if|when)\s+(.+)$/i.exec(t);
  if (word && hasComparison(word[2])) return split(word[1], word[2]);
  if (t.endsWith("}")) {
    let depth2 = 0;
    for (let i = t.length - 1; i >= 0; i--) {
      if (t[i] === "}") depth2++;
      else if (t[i] === "{" && --depth2 === 0) {
        const inside = t.slice(i + 1, -1);
        if (hasComparison(inside) && t.slice(0, i).trim()) return split(t.slice(0, i), inside);
        break;
      }
    }
  }
  let depth = 0;
  for (let i = t.length - 1; i >= 0; i--) {
    const ch = t[i];
    if (ch === ")" || ch === "}" || ch === "]") depth++;
    else if (ch === "(" || ch === "{" || ch === "[") depth--;
    else if (ch === "," && depth === 0) {
      const tail = t.slice(i + 1);
      if (hasComparison(tail)) return split(t.slice(0, i), tail);
      break;
    }
  }
  return split(t, null);
}
var hasComparison = (text) => COMPARISON.test(normalizeComparisons(text));
function parseCondition(text, parseBound, defaultVariable) {
  const conditions = [];
  for (const clause of normalizeComparisons(text).split(/\s*\band\b\s*/i)) {
    let parts = clause.split(/(<=|>=|<|>)/).map((p) => p.trim());
    if (parts[0] === "" && defaultVariable) parts = [variableSource(defaultVariable), ...parts.slice(1)];
    if (parts.length !== 3 && parts.length !== 5) {
      throw new Error(`Can't read the condition "${clause.trim()}". Write it like x > 3 or 0 < x < 2.`);
    }
    const varIndex = parts.findIndex((p, i) => i % 2 === 0 && variableName(normalizeMath(p)) !== null);
    if (varIndex === -1) throw new Error(`The condition "${clause.trim()}" needs a variable, like x > 3.`);
    const variable = variableName(normalizeMath(parts[varIndex]));
    let condition = conditions.find((c) => c.variable === variable);
    if (!condition) {
      condition = { variable, lower: [], upper: [] };
      conditions.push(condition);
    }
    for (let i = 1; i < parts.length; i += 2) {
      const [left, op, right] = [parts[i - 1], parts[i], parts[i + 1]];
      let varOp;
      let other;
      if (i - 1 === varIndex) [varOp, other] = [op, right];
      else if (i + 1 === varIndex) [varOp, other] = [flip(op), left];
      else throw new Error(`Can't read the condition "${clause.trim()}".`);
      const bound = { node: parseBound(other), open: !varOp.includes("=") };
      if (varOp.startsWith(">")) condition.lower.push(bound);
      else condition.upper.push(bound);
    }
  }
  return conditions;
}
var show = (name) => pretty({ kind: "variable", name });
var flip = (op) => ({ "<": ">", "<=": ">=", ">": "<", ">=": "<=" })[op];
function resolveCondition(condition, parameters) {
  const pick = (bounds, tighter) => {
    let best = null;
    for (const bound of bounds) {
      const value = compile(bound.node)(parameters);
      if (!Number.isFinite(value)) throw new Error(`"${pretty(bound.node)}" in a condition isn't a number.`);
      if (!best || tighter(value, best.value) || value === best.value && bound.open) best = { value, bound };
    }
    return best;
  };
  const lo = pick(condition.lower, (a, b) => a > b);
  const hi = pick(condition.upper, (a, b) => a < b);
  if (lo && hi && !(hi.value > lo.value)) throw new Error("The condition leaves no values to plot.");
  const v = show(condition.variable);
  const lt = (open) => open ? "<" : "\u2264";
  const gt = (open) => open ? ">" : "\u2265";
  const text = lo && hi ? `${pretty(lo.bound.node)} ${lt(lo.bound.open)} ${v} ${lt(hi.bound.open)} ${pretty(hi.bound.node)}` : lo ? `${v} ${gt(lo.bound.open)} ${pretty(lo.bound.node)}` : `${v} ${lt(hi.bound.open)} ${pretty(hi.bound.node)}`;
  return {
    min: lo ? lo.value : -Infinity,
    max: hi ? hi.value : Infinity,
    minOpen: lo ? lo.bound.open : true,
    maxOpen: hi ? hi.bound.open : true,
    text
  };
}

// src/core/style/style.ts
var NAMED_COLORS = {
  red: "#c8392b",
  orange: "#dd6b20",
  amber: "#b45309",
  yellow: "#d4a017",
  green: "#15803d",
  teal: "#0e7490",
  cyan: "#0891b2",
  blue: "#2563eb",
  navy: "#1e3a8a",
  skyblue: "#38bdf8",
  indigo: "#4f46e5",
  purple: "#7c3aed",
  pink: "#db2777",
  brown: "#8b5a2b",
  gray: "#6b7280",
  grey: "#6b7280",
  black: "#000000",
  white: "#ffffff"
};
var DEFAULT_COLORS = ["red", "blue", "green", "amber", "purple", "teal"].map((n) => ({ light: NAMED_COLORS[n], dark: null }));
var WIDTHS = { thin: 1, normal: 2, thick: 3 };
var DEFAULT_WIDTH = 2;
function parseColor(text) {
  const [light, dark, extra] = text.split("/").map((p) => p.trim());
  if (extra !== void 0) return null;
  const l = colorValue(light);
  if (!l) return null;
  if (dark === void 0) return { light: l, dark: null };
  const d = colorValue(dark);
  return d ? { light: l, dark: d } : null;
}
function colorValue(text) {
  const t = text.toLowerCase();
  if (t in NAMED_COLORS) return NAMED_COLORS[t];
  if (/^#[0-9a-f]{6}$/.test(t)) return t;
  if (/^#[0-9a-f]{3}$/.test(t)) return "#" + [...t.slice(1)].map((c) => c + c).join("");
  return null;
}
function splitStyle(text) {
  const t = text.trim();
  if (!t.endsWith("]")) return { rest: t, style: null };
  const open = t.lastIndexOf("[");
  if (open <= 0) return { rest: t, style: null };
  const items = t.slice(open + 1, -1).split(",").map((s) => s.trim()).filter(Boolean);
  const style = { color: null, width: null, dash: null };
  const unknown = [];
  let known = 0;
  for (const item of items) {
    if (readStyleItem(item, style)) known++;
    else unknown.push(item);
  }
  if (known === 0) return { rest: t, style: null };
  if (unknown.length) {
    throw new Error(`Unknown style "${unknown[0]}". Use a colour (${Object.keys(NAMED_COLORS).slice(0, 8).join(", ")}, \u2026, or #hex), thin, thick, a width like 3px, dashed or dotted.`);
  }
  return { rest: t.slice(0, open).trim(), style };
}
function readStyleItem(item, style) {
  const word = item.toLowerCase();
  const width = /^(?:(width|thickness)\s*:?\s*)?(\d+(?:\.\d+)?)\s*(px)?$/.exec(word);
  if (width && (width[1] || width[3])) {
    style.width = Number(width[2]);
    return true;
  }
  const plain2 = word.replace(/^colou?r\s*:?\s*/, "");
  const color2 = parseColor(plain2);
  if (color2) {
    style.color = color2;
    return true;
  }
  if (plain2 in WIDTHS) {
    style.width = WIDTHS[plain2];
    return true;
  }
  if (plain2 === "dashed" || plain2 === "dotted" || plain2 === "solid") {
    style.dash = plain2;
    return true;
  }
  if (plain2 === "stem" || plain2 === "stems" || plain2 === "discrete") {
    style.stem = true;
    return true;
  }
  return false;
}

// src/core/math/diff.ts
var num = (value) => ({ kind: "number", value });
var neg = (arg) => ({ kind: "unary", op: "-", arg });
var bin = (op, left, right) => ({ kind: "binary", op, left, right });
var call = (name, ...args) => ({ kind: "call", name, args });
function uses(node, v) {
  switch (node.kind) {
    case "variable":
      return node.name === v;
    case "unary":
      return uses(node.arg, v);
    case "binary":
      return uses(node.left, v) || uses(node.right, v);
    case "call":
      return node.args.some((a) => uses(a, v));
    default:
      return false;
  }
}
var RULES = {
  sin: (a) => call("cos", a),
  cos: (a) => neg(call("sin", a)),
  tan: (a) => bin("/", num(1), bin("^", call("cos", a), num(2))),
  sec: (a) => bin("*", call("sec", a), call("tan", a)),
  csc: (a) => neg(bin("*", call("csc", a), call("cot", a))),
  cot: (a) => neg(bin("/", num(1), bin("^", call("sin", a), num(2)))),
  asin: (a) => bin("/", num(1), call("sqrt", bin("-", num(1), bin("^", a, num(2))))),
  acos: (a) => neg(bin("/", num(1), call("sqrt", bin("-", num(1), bin("^", a, num(2)))))),
  atan: (a) => bin("/", num(1), bin("+", num(1), bin("^", a, num(2)))),
  sinh: (a) => call("cosh", a),
  cosh: (a) => call("sinh", a),
  tanh: (a) => bin("-", num(1), bin("^", call("tanh", a), num(2))),
  exp: (a) => call("exp", a),
  ln: (a) => bin("/", num(1), a),
  log: (a) => bin("/", num(1), bin("*", a, call("ln", num(10)))),
  log2: (a) => bin("/", num(1), bin("*", a, call("ln", num(2)))),
  sqrt: (a) => bin("/", num(1), bin("*", num(2), call("sqrt", a))),
  cbrt: (a) => bin("/", num(1), bin("*", num(3), bin("^", call("cbrt", a), num(2)))),
  abs: (a) => call("sgn", a),
  // Jumps become impulses; flat steps are 0 between them.
  sgn: (a) => bin("*", num(2), call("dirac", a)),
  sign: (a) => bin("*", num(2), call("dirac", a)),
  u: (a) => call("dirac", a),
  step: (a) => call("dirac", a),
  heaviside: (a) => call("dirac", a),
  rect: (a) => bin("-", call("dirac", bin("+", a, num(0.5))), call("dirac", bin("-", a, num(0.5)))),
  kronecker: () => num(0),
  floor: () => num(0),
  ceil: () => num(0),
  round: () => num(0),
  sinc: (a) => {
    const pa = bin("*", { kind: "constant", name: "pi" }, a);
    return bin("/", bin("-", call("cos", pa), call("sinc", a)), a);
  },
  deg: () => num(180 / Math.PI)
};
RULES.arcsin = RULES.asin;
RULES.arccos = RULES.acos;
RULES.arctan = RULES.atan;
function differentiate(node, v) {
  return simplify(derivativeOf(node, v));
}
function derivativeOf(node, v) {
  if (!uses(node, v)) return num(0);
  switch (node.kind) {
    case "variable":
      return num(1);
    case "unary":
      return neg(derivativeOf(node.arg, v));
    case "binary": {
      const { op, left: f, right: g } = node;
      if (op === "+" || op === "-") return bin(op, derivativeOf(f, v), derivativeOf(g, v));
      if (op === "*") return bin("+", bin("*", derivativeOf(f, v), g), bin("*", f, derivativeOf(g, v)));
      if (op === "/") return bin("/", bin("-", bin("*", derivativeOf(f, v), g), bin("*", f, derivativeOf(g, v))), bin("^", g, num(2)));
      if (!uses(g, v)) return bin("*", bin("*", g, bin("^", f, bin("-", g, num(1)))), derivativeOf(f, v));
      if (!uses(f, v)) return bin("*", bin("*", node, call("ln", f)), derivativeOf(g, v));
      return bin("*", node, bin("+", bin("*", derivativeOf(g, v), call("ln", f)), bin("/", bin("*", g, derivativeOf(f, v)), f)));
    }
    case "call": {
      if (node.defined) throw new Error(`${node.name}(\u2026) is used before it's defined, so it can't be differentiated yet.`);
      if (node.name === "dirac") throw new Error("Can't differentiate an impulse.");
      const rule = RULES[node.name];
      if (!rule || node.args.length !== 1) throw new Error(`Can't differentiate ${node.name}(\u2026).`);
      return bin("*", rule(node.args[0]), derivativeOf(node.args[0], v));
    }
    default:
      return num(0);
  }
}
var isNum = (node, value) => node.kind === "number" && (value === void 0 || node.value === value);
function simplify(node) {
  switch (node.kind) {
    case "unary": {
      const arg = simplify(node.arg);
      if (arg.kind === "number") return num(-arg.value);
      if (arg.kind === "unary") return arg.arg;
      return neg(arg);
    }
    case "call":
      return { ...node, args: node.args.map(simplify) };
    case "binary": {
      const l = simplify(node.left);
      const r2 = simplify(node.right);
      const { op } = node;
      if (l.kind === "number" && r2.kind === "number" && op !== "^") {
        const value = op === "+" ? l.value + r2.value : op === "-" ? l.value - r2.value : op === "*" ? l.value * r2.value : l.value / r2.value;
        if (op !== "/" || Number.isInteger(value)) return num(value);
      }
      if (op === "+") {
        if (isNum(l, 0)) return r2;
        if (isNum(r2, 0)) return l;
        if (r2.kind === "unary") return simplify(bin("-", l, r2.arg));
        if (r2.kind === "number" && r2.value < 0) return bin("-", l, num(-r2.value));
      }
      if (op === "-") {
        if (isNum(r2, 0)) return l;
        if (isNum(l, 0)) return simplify(neg(r2));
        if (r2.kind === "unary") return simplify(bin("+", l, r2.arg));
        if (r2.kind === "number" && r2.value < 0) return bin("+", l, num(-r2.value));
      }
      if (op === "*") {
        if (isNum(l, 0) || isNum(r2, 0)) return num(0);
        if (isNum(l, 1)) return r2;
        if (isNum(r2, 1)) return l;
        if (isNum(l, -1)) return simplify(neg(r2));
        if (isNum(r2, -1)) return simplify(neg(l));
        if (l.kind === "unary") return simplify(neg(bin("*", l.arg, r2)));
        if (r2.kind === "unary") return simplify(neg(bin("*", l, r2.arg)));
        if (r2.kind === "number" && l.kind !== "number") return simplify(bin("*", r2, l));
        if (l.kind === "number" && r2.kind === "binary" && r2.op === "*" && r2.left.kind === "number") return simplify(bin("*", num(l.value * r2.left.value), r2.right));
        return { kind: "binary", op, left: l, right: r2, implicit: l.kind === "number" || void 0 };
      }
      if (op === "/") {
        if (isNum(l, 0)) return num(0);
        if (isNum(r2, 1)) return l;
      }
      if (op === "^") {
        if (isNum(r2, 0)) return num(1);
        if (isNum(r2, 1)) return l;
        if (l.kind === "number" && r2.kind === "number" && Number.isInteger(l.value) && Number.isInteger(r2.value) && r2.value > 0) return num(l.value ** r2.value);
      }
      return bin(op, l, r2);
    }
    default:
      return node;
  }
}

// src/core/parse/parser.ts
var isFunction = (name) => name in FUNCTIONS;
function parse(input, defined = {}) {
  return new Parser(tokenize(input, defined), defined).parseAll();
}
var Parser = class {
  i = 0;
  absDepth = 0;
  notes = [];
  tokens;
  defined;
  constructor(tokens, defined) {
    this.tokens = tokens;
    this.defined = defined;
  }
  peek() {
    return this.tokens[this.i];
  }
  next() {
    return this.tokens[this.i++];
  }
  isOp(text) {
    return this.peek().type === "op" && this.peek().text === text;
  }
  parseAll() {
    if (this.peek().type === "end") throw new ParseError("Nothing to plot", 0);
    const node = this.parseSum();
    if (this.peek().type !== "end") {
      const t = this.peek();
      throw new ParseError(t.type === ")" ? "Unmatched )" : `Unexpected "${t.text}"`, t.position);
    }
    return { node, notes: this.notes };
  }
  parseSum() {
    let left = this.parseProduct();
    while (this.isOp("+") || this.isOp("-")) {
      const op = this.next().text;
      left = { kind: "binary", op, left, right: this.parseProduct() };
    }
    return left;
  }
  /** Can the current token begin a factor, making an implicit product? */
  startsFactor() {
    const t = this.peek();
    if (t.type === "number" || t.type === "name" || t.type === "(") return true;
    return t.type === "|" && this.absDepth === 0;
  }
  parseProduct() {
    let left = this.parseUnary();
    for (; ; ) {
      if (this.isOp("*") || this.isOp("/")) {
        const op = this.next().text;
        left = { kind: "binary", op, left, right: this.parseUnary() };
      } else if (this.startsFactor()) {
        this.noteTightExponent(left);
        left = { kind: "binary", op: "*", left, right: this.parsePower(), implicit: true };
      } else {
        return left;
      }
    }
  }
  // x^2x reads as x²·x. Say so, since x^(2x) may have been meant.
  // Token span of the most recent exponent.
  lastPowerStart = -1;
  lastPowerEnd = -1;
  noteTightExponent(left) {
    const tight = left.kind === "binary" && left.op === "^" && this.lastPowerEnd === this.i && !this.peek().spaced;
    if (tight && this.tokens[this.i - 1].type !== ")") {
      const exponent = this.tokens.slice(this.lastPowerStart, this.lastPowerEnd).map((t) => t.text).join("");
      const factor = this.peek().text;
      this.notes.push(`Read "^${exponent}${factor}" as a power times ${factor}. To put ${factor} in the exponent, write ^(${exponent}${factor}).`);
    }
  }
  parseUnary() {
    if (this.isOp("-")) {
      this.next();
      return { kind: "unary", op: "-", arg: this.parseUnary() };
    }
    if (this.isOp("+")) {
      this.next();
      return this.parseUnary();
    }
    return this.parsePower();
  }
  parsePower() {
    const base = this.parseAtom();
    if (!this.isOp("^")) return base;
    this.next();
    const start = this.i;
    const node = { kind: "binary", op: "^", left: base, right: this.parseExponent() };
    this.lastPowerStart = start;
    this.lastPowerEnd = this.i;
    return node;
  }
  parseExponent() {
    if (this.isOp("-")) {
      this.next();
      return { kind: "unary", op: "-", arg: this.parseExponent() };
    }
    if (this.isOp("+")) {
      this.next();
      return this.parseExponent();
    }
    return this.parsePower();
  }
  parseAtom() {
    const t = this.peek();
    switch (t.type) {
      case "number": {
        this.next();
        const value = Number(t.text);
        if (Number.isNaN(value)) throw new ParseError(`Bad number "${t.text}"`, t.position);
        return { kind: "number", value };
      }
      case "(": {
        this.next();
        const inner = this.parseSum();
        this.close(t.position);
        return inner;
      }
      case "|": {
        this.next();
        this.absDepth++;
        const inner = this.parseSum();
        this.absDepth--;
        if (this.peek().type !== "|") throw new ParseError("Missing closing |", t.position);
        this.next();
        return { kind: "call", name: "abs", args: [inner] };
      }
      case "name":
        return this.parseName();
      case "end":
        throw new ParseError("The expression ends too early", t.position);
      default:
        throw new ParseError(`Unexpected "${t.text}"`, t.position);
    }
  }
  /** Consumes a ")"; one missing at the very end is forgiven. */
  close(openedAt) {
    if (this.peek().type === ")") {
      this.next();
    } else if (this.peek().type === "end") {
      if (!this.notes.includes("Added a missing )")) this.notes.push("Added a missing )");
    } else {
      throw new ParseError("Missing )", openedAt);
    }
  }
  parseName() {
    const t = this.next();
    const name = t.text;
    if (t.primes) return this.parseDerivative(t);
    if (t.variable) return { kind: "variable", name };
    if (name in this.defined && (this.peek().type === "(" || name.length > 1)) return this.parseDefinedCall(t);
    if (name in CONSTANTS) return { kind: "constant", name };
    if (!isFunction(name)) {
      if (name.length === 1) return { kind: "variable", name };
      throw new ParseError(`Unknown name "${name}"`, t.position);
    }
    const def = FUNCTIONS[name];
    if (!def.bare && this.peek().type !== "(") {
      if (name.length === 1) return { kind: "variable", name };
      throw new ParseError(`${name} needs parentheses, like ${name}(x)`, t.position);
    }
    let power2 = null;
    let callName = name;
    if (this.isOp("^")) {
      this.next();
      power2 = this.parseExponent();
      const minusOne = power2.kind === "unary" && power2.arg.kind === "number" && power2.arg.value === 1;
      if (minusOne && def.inverse) {
        callName = def.inverse;
        power2 = null;
      }
    }
    let args;
    if (this.peek().type === "(") {
      args = this.parseArguments();
    } else if (FUNCTIONS[callName].bare) {
      args = [this.parseBareArgument(t.position)];
    } else {
      throw new ParseError(`${name} needs parentheses, like ${name}(x)`, t.position);
    }
    const [lo, hi] = FUNCTIONS[callName].arity;
    if (args.length < lo || args.length > hi) {
      const want = lo === hi ? `${lo}` : hi === Infinity ? `at least ${lo}` : `${lo} to ${hi}`;
      throw new ParseError(`${name} takes ${want} argument${want === "1" ? "" : "s"}`, t.position);
    }
    const call2 = { kind: "call", name: callName, args };
    return power2 ? { kind: "binary", op: "^", left: call2, right: power2 } : call2;
  }
  /**
   * f'(x) for a function defined in the block, filled in by extract.ts like
   * any call to it; sin'(x) and other built-ins are differentiated here.
   */
  parseDerivative(t) {
    const name = t.text;
    const primes = t.primes;
    if (name in this.defined) return { ...this.parseDefinedCall(t), prime: primes };
    const def = FUNCTIONS[name];
    if (t.variable || !def || def.arity[0] > 1) throw new ParseError(`Only functions of one variable can have a prime, like f'(x)`, t.position);
    const args = this.peek().type === "(" ? this.parseArguments() : def.bare ? [this.parseBareArgument(t.position)] : null;
    if (!args) throw new ParseError(`${name} needs parentheses, like ${name}'(x)`, t.position);
    if (args.length !== 1) throw new ParseError(`${name} takes 1 argument`, t.position);
    const placeholder = "\0";
    let body = { kind: "call", name, args: [{ kind: "variable", name: placeholder }] };
    try {
      for (let k = 0; k < primes; k++) body = differentiate(body, placeholder);
    } catch (e) {
      throw new ParseError(e.message, t.position);
    }
    return substitute(body, { [placeholder]: args[0] });
  }
  /** f(2x), for a function defined in the block. Its parentheses are required. */
  parseDefinedCall(t) {
    const name = t.text;
    if (this.peek().type !== "(") throw new ParseError(`${name} is a function, so it needs parentheses, like ${name}(x)`, t.position);
    const args = this.parseArguments();
    const want = this.defined[name];
    if (args.length !== want) throw new ParseError(`${name} takes ${want} argument${want === 1 ? "" : "s"}`, t.position);
    return { kind: "call", name, args, defined: true };
  }
  /** "(a, b, …)", at the current "(". */
  parseArguments() {
    const open = this.next();
    const args = this.peek().type === ")" ? [] : [this.parseSum()];
    while (this.peek().type === ",") {
      this.next();
      args.push(this.parseSum());
    }
    this.close(open.position);
    return args;
  }
  // `sin 2x cos x`: the argument is the product up to the next function name.
  parseBareArgument(at) {
    if (!this.startsFactor() && !this.isOp("-")) throw new ParseError("Missing the function's argument", at);
    let arg = this.isOp("-") ? (this.next(), { kind: "unary", op: "-", arg: this.parsePower() }) : this.parsePower();
    while (this.startsFactor() && !(this.peek().type === "name" && (isFunction(this.peek().text) || this.peek().text in this.defined))) {
      arg = { kind: "binary", op: "*", left: arg, right: this.parsePower(), implicit: true };
    }
    return arg;
  }
};

// src/core/extract/text.ts
var splitStatements = (text) => splitTop(text, ";");
function splitTop(text, separator) {
  const parts = [];
  let depth = 0;
  let quoted = false;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"' || text[i] === "\u201C" || text[i] === "\u201D") quoted = text[i] === "\u201C" ? true : text[i] === "\u201D" ? false : !quoted;
    else if (quoted) continue;
    else if (text[i] === "(" || text[i] === "{" || text[i] === "[") depth++;
    else if (text[i] === ")" || text[i] === "}" || text[i] === "]") depth--;
    else if (text[i] === separator && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((p) => p.trim()).filter(Boolean);
}
function asTuple(text) {
  const t = text.trim();
  if (!t.startsWith("(") || !t.endsWith(")")) return null;
  let depth = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === "(") depth++;
    else if (t[i] === ")" && --depth === 0 && i < t.length - 1) return null;
  }
  const parts = splitTop(t.slice(1, -1), ",");
  return parts.length === 2 || parts.length === 3 ? parts : null;
}
var isInterval = (text) => /\bto\b|\.\.|…|[<>≤≥]|\\[lg]e/.test(text) || /^\s*[[(].*,.*[\])]\s*$/.test(text);
var QUOTED = /\s*["“]([^"”]*)["”]\s*$/;
function splitLabel(text) {
  const m = QUOTED.exec(text);
  return m ? { body: text.slice(0, m.index), label: m[1] } : { body: text, label: null };
}
function readPoints(text, line) {
  const shape = `Write a point as (x, y), with an optional label in quotes, like point (1, 2) "peak".`;
  const points = [];
  let i = 0;
  const skip = () => {
    while (i < text.length && /[\s,]/.test(text[i])) i++;
  };
  skip();
  while (i < text.length) {
    if (text[i] !== "(") throw new ExtractError(shape, line);
    let depth = 0;
    let j = i;
    for (; j < text.length; j++) {
      if (text[j] === "(") depth++;
      else if (text[j] === ")" && --depth === 0) break;
    }
    const coordinates = splitTop(text.slice(i + 1, j), ",");
    if (j >= text.length || coordinates.length !== 2) throw new ExtractError(shape, line);
    i = j + 1;
    const quoted = /^\s*["“]([^"”]*)["”]/.exec(text.slice(i));
    if (quoted) i += quoted[0].length;
    points.push({ x: coordinates[0], y: coordinates[1], text: quoted ? quoted[1] : null });
    skip();
  }
  if (points.length === 0) throw new ExtractError(shape, line);
  return points;
}

// src/core/extract/functions.ts
var DEFINITION = /^(?:[a-zA-Z][\w ]*?\s*:\s*)?\|?\s*([a-zA-Z]+)\s*[([]([^()[\]]*)[)\]]\s*\|?\s*=(?!=)/;
function findDefinitions(source) {
  const found = {};
  source.split(/\r?\n/).forEach((raw, index) => {
    for (const part of splitStatements(raw.trim())) {
      const m = DEFINITION.exec(stripMathDelimiters(part));
      const params = m?.[2].split(",");
      if (m && params.every((p) => variableName(normalizeMath(p))) && !(m[1] in found)) found[m[1]] = { params, body: null, line: index + 1 };
    }
  });
  return found;
}
function inline(node, spec, line, calling = []) {
  switch (node.kind) {
    case "unary":
      return { ...node, arg: inline(node.arg, spec, line, calling) };
    case "binary":
      return { ...node, left: inline(node.left, spec, line, calling), right: inline(node.right, spec, line, calling) };
    case "call": {
      const args = node.args.map((a) => inline(a, spec, line, calling));
      const def = node.defined ? spec.functions[node.name] : void 0;
      if (!def?.body) return { ...node, args };
      const prime = node.prime ?? 0;
      if (calling.includes(node.name)) {
        const chain = [...calling.slice(calling.indexOf(node.name)), node.name].join(" \u2192 ");
        throw new ExtractError(
          calling.length === 1 && calling[0] === node.name ? `${node.name} is defined in terms of itself, which can't be plotted.` : `These functions are defined in terms of each other: ${chain}.`,
          def.line
        );
      }
      let body = inline(def.body, spec, def.line, [...calling, node.name]);
      if (prime) {
        const name = node.name + "'".repeat(prime);
        if (def.params.length !== 1) throw new ExtractError(`${name} needs a function of one variable, but ${node.name} takes ${def.params.length}.`, line);
        for (let k = 0; k < prime; k++) body = withLine(line, () => differentiate(body, def.params[0].trim()));
      }
      return substitute(body, Object.fromEntries(def.params.map((p, i) => [p.trim(), args[i]])));
    }
    default:
      return node;
  }
}

// src/core/extract/expressions.ts
var show2 = (name) => pretty({ kind: "variable", name });
function readVariable(text, message, line) {
  const name = variableName(normalizeMath(text));
  if (name) return name;
  throw new ExtractError(message, line);
}
function parseExpression(text, line, spec, fillIn = true) {
  const normalized = normalizeMath(text);
  try {
    const { node, notes } = parse(normalized, definedArities(spec));
    for (const note of notes) if (!spec.notes.includes(note)) spec.notes.push(note);
    return fillIn ? inline(node, spec, line) : node;
  } catch (e) {
    if (e instanceof ParseError) {
      throw new ExtractError(e.message, line, { text: normalized, position: e.position });
    }
    throw e;
  }
}
function definedArities(spec) {
  return Object.fromEntries(Object.entries(spec.functions).map(([name, f]) => [name, f.params.length]));
}

// src/core/extract/annotations.ts
var ANNOTATION = /^(fill|shade|points?|label|vline|hline|tangent|riemann)\s+(?!=)(.+)$/i;
var MARK_WORDS = {
  open: { open: true },
  hollow: { open: true },
  filled: { open: false },
  above: { position: "above" },
  below: { position: "below" },
  left: { position: "left" },
  right: { position: "right" },
  mid: { method: "mid" },
  midpoint: { method: "mid" },
  trapezoid: { method: "trapezoid" },
  trapezoids: { method: "trapezoid" },
  trap: { method: "trapezoid" },
  signed: { signed: true },
  unsigned: { signed: false }
};
function readAnnotation(keyword, text, line, spec, pending) {
  const isFill = keyword === "fill" || keyword === "shade";
  const { rest, style, words } = withLine(line, () => splitMarkStyle(text, isFill || keyword === "riemann"));
  const context = { line, pending, style, words, expression: (t) => parseExpression(stripMathDelimiters(t), line, spec, false) };
  if (isFill) readFill(rest, context);
  else if (keyword === "riemann") readRiemann(rest, context);
  else if (keyword === "tangent") readTangent(rest, context);
  else if (keyword === "vline" || keyword === "hline") readLines(keyword, rest, context);
  else readPointList(keyword === "label" ? "label" : "point", rest, context);
}
function readFill(rest, { line, pending, style, words, expression }) {
  let body = rest;
  let interval = null;
  const condition = /^(.*?)\s+(?:for|where|if|when)\s+(.+)$/i.exec(body);
  if (condition) [body, interval] = [condition[1], condition[2]];
  const parts = splitTop(body, ",");
  if (!interval && parts.length > 1 && isInterval(parts[parts.length - 1])) interval = parts.pop();
  if (parts.length < 1 || parts.length > 2) {
    throw new ExtractError(`Write the shading as fill f(x), or fill f(x), g(x) to shade between two curves, then the interval, like "fill x^2, 0 to 2".`, line);
  }
  const written = parts.map(expression);
  pending.fills.push({ fill: { upper: written[0], lower: written[1] ?? null, written, domain: null, line, style, signed: words.signed ?? true, riemann: null }, interval });
}
function readRiemann(rest, { line, pending, style, words, expression }) {
  const parts = splitTop(rest, ",");
  const n = Number(parts[2]?.replace(/^\s*n\s*=\s*/, ""));
  if (parts.length !== 3 || !isInterval(parts[1])) throw new ExtractError(`Write a Riemann sum as riemann f(x), then the interval, then the number of pieces, like "riemann x^2, 0 to 2, 8".`, line);
  if (!Number.isInteger(n) || n < 1 || n > 1e3) throw new ExtractError(`The number of pieces in a Riemann sum must be a whole number from 1 to 1000, not "${parts[2].trim()}".`, line);
  const method = words.method ?? (words.position === "left" || words.position === "right" ? words.position : "left");
  const written = [expression(parts[0])];
  pending.fills.push({ fill: { upper: written[0], lower: null, written, domain: null, line, style, signed: words.signed ?? true, riemann: { n, method } }, interval: parts[1] });
}
function readTangent(rest, { line, pending, style, expression }) {
  const { body, label } = splitLabel(rest);
  const at = /^(.*?)\s+at\s+(.+)$/i.exec(body);
  if (!at) throw new ExtractError(`Write a tangent line as tangent f(x) at 1.`, line);
  const point = at[2].replace(/^[^=<>!]+?=(?!=)/, "");
  pending.tangents.push({ expression: expression(at[1]), at: expression(point), line, style, text: label });
}
function readLines(kind, rest, { line, pending, style, words, expression }) {
  for (const part of splitTop(rest, ",")) {
    const { body, label } = splitLabel(part);
    const value = expression(body.replace(/^[^=<>!]+?=(?!=)/, ""));
    pending.marks.push({ line, style, open: false, position: words.position ?? null, kind, x: kind === "vline" ? value : null, y: kind === "hline" ? value : null, text: label });
  }
}
function readPointList(kind, rest, { line, pending, style, words, expression }) {
  for (const p of readPoints(rest, line)) {
    if (kind === "label" && p.text === null) throw new ExtractError(`Give the label its text in quotes, like label (1, 2) "peak".`, line);
    pending.marks.push({ line, style, open: words.open ?? false, position: words.position ?? null, kind, x: expression(p.x), y: expression(p.y), text: p.text });
  }
}
function splitMarkStyle(text, allowMath) {
  const t = text.trim();
  const open = t.lastIndexOf("[");
  if (!t.endsWith("]") || open <= 0) return { rest: t, style: null, words: {} };
  const items = t.slice(open + 1, -1).split(",").map((s) => s.trim()).filter(Boolean);
  const words = items.filter((i) => i.toLowerCase() in MARK_WORDS);
  if (words.length === 0) {
    const split = splitStyle(t);
    if (!split.style && !allowMath) throw new Error(`Unknown style "${items[0]}". Use a colour, thin, thick, a width like 3px, dashed or dotted, or for a point open, above, below, left or right.`);
    return { ...split, words: {} };
  }
  const others = items.filter((i) => !words.includes(i));
  const style = others.length ? splitStyle(`x [${others.join(", ")}]`).style : null;
  if (others.length && !style) throw new Error(`Unknown style "${others[0]}".`);
  return { rest: t.slice(0, open).trim(), style, words: Object.assign({}, ...words.map((w) => MARK_WORDS[w.toLowerCase()])) };
}
function resolveMark(mark, spec) {
  return { ...mark, x: mark.x ? numberValue(mark.x, `${mark.kind}'s position`, mark.line, spec) : NaN, y: mark.y ? numberValue(mark.y, `${mark.kind}'s position`, mark.line, spec) : NaN };
}
function numberValue(node, what, line, spec) {
  const n = inline(node, spec, line);
  const free = variablesOf(n).filter((v2) => !(v2 in spec.parameters));
  if (free.length) throw new ExtractError(`A ${what} has to be a number, but ${show2(free[0])} has no value. Give it one, like "${variableSource(free[0])} = 2".`, line);
  const v = withLine(line, () => compile(n)(spec.parameters));
  if (!Number.isFinite(v)) throw new ExtractError(`The ${what}, ${pretty(node)}, isn't a real number.`, line);
  return v;
}

// src/core/extract/fields.ts
var KEYWORD = /^(?:vector\s*field|field|quiver)\s+(?![\s=:])(.+)$/i;
var NAME = String.raw`\\?[A-Za-z]+(?:_(?:\{[A-Za-z0-9]+\}|[A-Za-z0-9]))?`;
var ARROW = String.raw`\\(?:vec|overrightarrow|vv)`;
var ARGS = String.raw`\(([^()]*)\)`;
var VEC_NAME = new RegExp(String.raw`^${ARROW}\s*(?:\{\s*(${NAME})\s*(?:${ARGS})?\s*\}|(${NAME}))\s*(?:${ARGS})?$`);
var PLAIN_NAME = new RegExp(String.raw`^(${NAME})\s*(?:${ARGS})?$`);
var STARTS_WITH_ARROW = new RegExp(String.raw`^${ARROW}(?![A-Za-z])`);
function isField(text) {
  const t = unwrap(text);
  return KEYWORD.test(t) || STARTS_WITH_ARROW.test(t) && /=/.test(t);
}
function readField(text, line, spec) {
  const styled = withLine(line, () => splitStyle(stripMathDelimiters(text)));
  const rest = unwrap(styled.rest);
  const keyword = KEYWORD.exec(rest);
  const body = keyword ? keyword[1].trim() : rest;
  const eq = /^([^=]+?)\s*=(?!=)\s*(.+)$/.exec(body);
  const named = eq ? readName(eq[1].trim(), line) : null;
  if (eq && !named) {
    throw new ExtractError(`Can't read "${eq[1].trim()}" as the field's name. Write it like \\vec{F}(x, y) = (-y, x) or field F(x, y) = (-y, x).`, line);
  }
  if (!keyword && !named?.arrow) throw new ExtractError(`Write a vector field as \\vec{F}(x, y) = (-y, x), or start the line with "field".`, line);
  const rhs = eq ? eq[2].trim() : body;
  if (!listed(rhs) && splitCondition(rhs).condition !== null) {
    throw new ExtractError(`A vector field can't have a condition; set where it's drawn with x: and y: instead.`, line);
  }
  const { components, written } = readComponents(rhs, line, spec);
  const variables = named?.variables ?? [];
  if (variables.length && variables.length !== components.length) {
    const count = ["", "one", "two", "three"][variables.length] ?? String(variables.length);
    throw new ExtractError(`${named.label} names ${count} variable${variables.length === 1 ? "" : "s"}, but the field has ${components.length} components. A field over the plane has two, like (-y, x); one in space has three.`, line);
  }
  const field = { components, written, label: named?.label ?? null, variables, line, style: styled.style };
  spec.fields.push(field);
}
var unwrap = (text) => stripMathDelimiters(text.trim().replace(/^(\$+)([^$]+)\1\s*\[[^\]]*\]$/, "$2"));
function readName(text, line) {
  const vec = VEC_NAME.exec(text);
  const plain2 = vec ? null : PLAIN_NAME.exec(text);
  if (!vec && !plain2) return null;
  const [name, inner, outer] = vec ? [vec[1] ?? vec[3], vec[2], vec[4]] : [plain2[1], void 0, plain2[2]];
  if (inner !== void 0 && outer !== void 0) return null;
  const args = inner ?? outer;
  const unreadable = `Can't read "${text}" as the field's name. Write it like \\vec{F}(x, y) or F(x, y).`;
  const base = show2(readVariable(name, unreadable, line));
  const variables = args === void 0 ? [] : args.split(",").map((a) => readVariable(a, unreadable, line));
  const shown2 = base + (variables.length ? `(${variables.map(show2).join(", ")})` : "");
  return { label: shown2, variables, arrow: !!vec };
}
function readComponents(text, line, spec) {
  const parts = listed(text);
  if (parts) {
    if (parts.length !== 2 && parts.length !== 3) throw new ExtractError(shapeMessage(`this one has ${parts.length}`), line);
    const written = parts.map((p) => parseExpression(p, line, spec, false));
    return { components: written, written };
  }
  if (HAT.test(text) || UNICODE_HAT.test(text)) {
    const components = unitVectorComponents(text, line, spec);
    return { components, written: components };
  }
  throw new ExtractError(shapeMessage(`write them like (-y, x), \\langle -y, x \\rangle or -y \\hat{x} + x \\hat{y}`), line);
}
var shapeMessage = (detail) => `A vector field has two components, like (-y, x), or three, like (y, -x, 1); ${detail}.`;
function listed(text) {
  const t = text.trim();
  const tuple = asTuple(t);
  if (tuple) return tuple;
  const angle2 = /^(?:\\langle|⟨|〈)([\s\S]*)(?:\\rangle|⟩|〉)$/.exec(t) ?? /^<([^<>]*)>$/.exec(t);
  if (angle2) return splitTop(angle2[1], ",");
  const unwrapped = t.replace(/^\\left\s*[([]\s*/, "").replace(/\s*\\right\s*[)\]]$/, "");
  const matrix = /^\\begin\{([pbBvV]?matrix)\}([\s\S]*)\\end\{\1\}$/.exec(unwrapped);
  if (matrix) return matrix[2].split(/\\\\/).map((row) => row.trim()).filter(Boolean);
  if (t.startsWith("(") && t.endsWith(")")) {
    const items = splitTop(t.slice(1, -1), ",");
    if (items.length > 3) return items;
  }
  return null;
}
var HAT = /\\hat\s*(?:\{\s*(\\?[a-zA-Z]+)\s*\}|(\\[a-zA-Z]+|[a-zA-Z]))/;
var UNICODE_HAT = /[xyzijk]̂|[ŷẑîĵ]/;
var AXES = { x: 0, i: 0, "\\imath": 0, y: 1, j: 1, "\\jmath": 1, z: 2, k: 2 };
var PRECOMPOSED = { \u0177: "y", \u1E91: "z", \u00EE: "i", \u0135: "j" };
var UNITS = ["e_qpx", "e_qpy", "e_qpz"];
var unitSource = (axis2) => ` (${variableSource(UNITS[axis2])}) `;
function unitVectorComponents(text, line, spec) {
  const used = /* @__PURE__ */ new Set();
  const unit = (letter) => {
    const axis2 = AXES[letter];
    if (axis2 === void 0) throw new ExtractError(`\\hat{${letter.replace(/^\\/, "")}} isn't a unit vector here. Use \\hat{x}, \\hat{y} and \\hat{z}, or \\hat{i}, \\hat{j} and \\hat{k}.`, line);
    used.add(axis2);
    return unitSource(axis2);
  };
  const replaced = text.replace(new RegExp(HAT.source, "g"), (_, braced, bare) => unit(braced ?? bare)).replace(/([xyzijk])̂/g, (_, letter) => unit(letter)).replace(/[ŷẑîĵ]/g, (ch) => unit(PRECOMPOSED[ch]));
  let sum;
  try {
    sum = parseExpression(replaced, line, spec);
  } catch (e) {
    if (e instanceof ExtractError) throw new ExtractError(e.message, line);
    throw e;
  }
  const dimensions = used.has(2) ? 3 : 2;
  const at = (values) => substitute(sum, Object.fromEntries(UNITS.map((u, k) => [u, { kind: "number", value: values[k] ?? 0 }])));
  const components = Array.from({ length: dimensions }, (_, k) => tidy(simplify(at(UNITS.map((_2, j) => j === k ? 1 : 0)))));
  checkLinear(sum, components, spec, line);
  return components;
}
function tidy(node) {
  switch (node.kind) {
    case "unary": {
      const arg = tidy(node.arg);
      if (arg.kind === "binary" && arg.op === "*" && arg.left.kind === "number") return { ...arg, left: { kind: "number", value: -arg.left.value } };
      if (arg.kind === "number") return { kind: "number", value: -arg.value };
      return { ...node, arg };
    }
    case "binary":
      return { ...node, left: tidy(node.left), right: tidy(node.right) };
    case "call":
      return { ...node, args: node.args.map(tidy) };
    default:
      return node;
  }
}
function checkLinear(sum, components, spec, line) {
  const f = compile(sum);
  const parts = components.map(compile);
  const free = variablesOf(sum).filter((v) => !UNITS.includes(v) && !(v in spec.parameters));
  const trials = [
    [0.37, -1.21, 0.83],
    [-0.64, 0.29, 1.47],
    [1.13, 0.71, -0.52]
  ];
  for (const [k, units] of trials.entries()) {
    const scope = { ...spec.parameters };
    free.forEach((v, j) => scope[v] = 0.3 + 0.41 * j + 0.17 * k);
    const expected = parts.reduce((total, part, j) => total + part(scope) * units[j], 0);
    UNITS.forEach((u, j) => scope[u] = units[j]);
    const actual = f(scope);
    if (!Number.isFinite(actual) || !Number.isFinite(expected)) continue;
    if (Math.abs(actual - expected) > 1e-6 * Math.max(1, Math.abs(actual), Math.abs(expected))) {
      throw new ExtractError(`Every term of a vector field needs exactly one unit vector, like -y \\hat{x} + x \\hat{y}.`, line);
    }
  }
}

// src/core/extract/options.ts
var OPTION_KEYS = [
  "title",
  "x",
  "y",
  "z",
  "xlabel",
  "ylabel",
  "zlabel",
  "grid",
  "legend",
  "var",
  "variable",
  "view",
  "resolution",
  "thickness",
  "colors",
  "colours",
  "contrast",
  "xscale",
  "yscale",
  "contour",
  "contours",
  "levels",
  "splane",
  "density",
  "arrows"
];
var OPTIONS_3D = ["z", "zlabel", "view", "resolution", "contour", "contours", "levels"];
function parseView(value, line) {
  const numbers = value.split(/\s*,\s*|\s+/).filter(Boolean).map(Number);
  if (numbers.length !== 2 || numbers.some((n) => !Number.isFinite(n))) {
    throw new ExtractError(`Write the view as two angles in degrees, elevation then azimuth, like "view: 30, -60".`, line);
  }
  return { elevation: numbers[0], azimuth: numbers[1] };
}
var RESOLUTIONS = { low: 21, medium: 41, high: 81, max: 151 };
function parseResolution(value, line) {
  const word = value.toLowerCase();
  if (word in RESOLUTIONS) return RESOLUTIONS[word];
  const n = Number(value);
  if (!Number.isInteger(n) || n < 10 || n > 200) {
    throw new ExtractError(`Write the resolution as low, medium, high or max, or a number of faces per side from 10 to 200, like "resolution: 80".`, line);
  }
  return n % 2 ? n : n + 1;
}
function parseThickness(value, line) {
  const { style } = withLine(line, () => splitStyle(`x [${/^\d/.test(value) ? `width ${value}` : value}]`));
  if (!style?.width) throw new ExtractError(`Write the thickness as a number like 2.5, or thin, normal or thick.`, line);
  return style.width;
}
function parseColors(value, line) {
  return value.split(",").map((item) => {
    const color2 = parseColor(item.trim());
    if (!color2) throw new ExtractError(`"${item.trim()}" isn't a colour. Use a name like blue, or #hex.`, line);
    return color2;
  });
}
function parseBoolean(value, line) {
  if (/^(true|yes|on|1)$/i.test(value)) return true;
  if (/^(false|no|off|0)$/i.test(value)) return false;
  throw new ExtractError(`Expected true or false, got "${value}".`, line);
}
function parseScale(value, line) {
  if (/^log(arithmic)?$/i.test(value)) return true;
  if (/^lin(ear)?$/i.test(value)) return false;
  throw new ExtractError(`Write the scale as log or linear, not "${value}".`, line);
}
function parseContour(value, line) {
  const word = value.toLowerCase();
  if (word === "map" || word === "on" || word === "true" || word === "yes") return "map";
  if (word === "floor" || word === "below" || word === "under") return "floor";
  if (word === "off" || word === "false" || word === "no") return "off";
  throw new ExtractError(`Write contours as map (a flat contour map), floor (lines under the surface) or off, not "${value}".`, line);
}
function parseLevels(value, line) {
  const numbers = value.split(/\s*,\s*|\s+/).filter(Boolean).map(Number);
  if (numbers.length === 0 || numbers.some((n) => !Number.isFinite(n))) {
    throw new ExtractError(`Write the levels as how many, like "levels: 12", or the values themselves, like "levels: -1, 0, 1".`, line);
  }
  if (numbers.length === 1 && value.indexOf(",") === -1) {
    const n = numbers[0];
    if (!Number.isInteger(n) || n < 1 || n > 50) throw new ExtractError(`The number of contour levels must be a whole number from 1 to 50, not "${value}".`, line);
    return n;
  }
  return [...numbers].sort((a, b) => a - b);
}
function parseDensity(value, line) {
  const words = { sparse: 9, low: 9, normal: 17, medium: 17, dense: 27, high: 27 };
  const word = value.toLowerCase();
  if (word in words) return words[word];
  const n = Number(value);
  if (!Number.isInteger(n) || n < 2 || n > 60) {
    throw new ExtractError(`Write the density as sparse, normal or dense, or a number of arrows along each side from 2 to 60, like "density: 20".`, line);
  }
  return n;
}
function parseArrows(value, line) {
  const word = value.toLowerCase();
  if (["scaled", "scale", "proportional", "magnitude"].includes(word)) return "scaled";
  if (["equal", "same", "unit", "normalized", "normalised", "direction"].includes(word)) return "equal";
  throw new ExtractError(`Write the arrows as scaled (as long as each vector, in proportion) or equal (all one length), not "${value}".`, line);
}

// src/core/extract/statements.ts
var LABEL_NAMES = /* @__PURE__ */ new Set(["y", "z", "f", "g", "h", "p", "q", "r", "s", "v", "i"]);
var POLAR_ANGLES = ["theta", "phi"];
function readStatement(text, line, spec) {
  const styled = withLine(line, () => splitStyle(stripMathDelimiters(text)));
  let body = styled.rest;
  let label = null;
  const named = /^([a-zA-Z][\w ]*?)\s*:\s*(.+)$/.exec(body);
  if (named) {
    label = named[1];
    body = named[2];
  }
  const split = splitCondition(body);
  const condition = split.condition === null ? null : withLine(line, () => parseCondition(split.condition, (b) => parseExpression(b, line, spec)));
  const context = { line, spec, label, condition, style: styled.style };
  const eq = /^([^=<>!]+?)\s*=\s*([^=].*)$/.exec(split.expression);
  if (eq) readEquation(eq[1].trim(), eq[2].trim(), context);
  else readExpression(split.expression, context);
}
function readExpression(body, context) {
  const tuple = asTuple(body);
  if (tuple) return addPath(tuple, context);
  addCurve(parseExpression(body, context.line, context.spec, false), { discrete: isDiscrete(body, context.style) }, context);
}
function readLhs(text, line) {
  const magnitude = /^\|(.+)\|$/.exec(text);
  const lhs = magnitude ? magnitude[1].trim() : text;
  const call2 = /^([a-zA-Z]+)\s*([([])([^()[\]]*)[)\]]$/.exec(lhs);
  const unreadable = `Can't read "${lhs}" as a name. Write y = \u2026, f(x) = \u2026, z = \u2026 or a = 2.`;
  const wrap3 = (label) => magnitude ? `|${label}|` : label;
  if (call2) {
    const parts = call2[3].split(",");
    if (parts.some((a) => !variableName(normalizeMath(a)))) {
      return { name: "", args: [], call: false, brackets: false, magnitude: !!magnitude, asWritten: true, label: wrap3(lhs) };
    }
    const args = parts.map((a) => readVariable(a, unreadable, line));
    const brackets = call2[2] === "[";
    const label = `${call2[1]}${brackets ? "[" : "("}${args.map(show2).join(", ")}${brackets ? "]" : ")"}`;
    return { name: call2[1], args, call: true, brackets, magnitude: !!magnitude, asWritten: false, label: wrap3(label) };
  }
  const name = variableName(normalizeMath(lhs));
  return name ? { name, args: [], call: false, brackets: false, magnitude: !!magnitude, asWritten: false, label: wrap3(show2(name)) } : null;
}
function readEquation(lhsText, rhs, context) {
  const { line, spec } = context;
  const lhs = readLhs(lhsText, line);
  if (!lhs) return addImplicit(lhsText, rhs, context);
  context.label = lhs.label;
  const tuple = asTuple(rhs);
  if (tuple) return addPath(tuple, context);
  const written = parseExpression(rhs, line, spec, false);
  const rhsVariables = variablesOf(written);
  if (!lhs.call && !lhs.magnitude && (rhsVariables.includes(lhs.name) || lhs.name === "x" && rhsVariables.includes("y"))) {
    return addImplicit(lhsText, rhs, context);
  }
  const polarArgs = lhs.args.length === 0 || lhs.args.length === 1 && POLAR_ANGLES.includes(lhs.args[0]);
  if (lhs.name === "r" && !lhs.magnitude && polarArgs && rhsVariables.some((v) => POLAR_ANGLES.includes(v))) {
    spec.paths.push({ x: written, y: written, written: [written], polar: true, label: context.label, line, condition: context.condition, parameter: "", domain: { min: 0, max: 2 * Math.PI, text: null }, style: context.style });
    return;
  }
  if (lhs.call && spec.functions[lhs.name]?.line === line) spec.functions[lhs.name] = { params: lhs.args, body: written, line };
  const node = inline(written, spec, line);
  const isParameter = !lhs.call && !lhs.magnitude && !lhs.asWritten && !LABEL_NAMES.has(lhs.name) && variablesOf(node).every((v) => v in spec.parameters);
  if (isParameter) return addParameter(lhs.name, node, context);
  const splane = lhs.call && lhs.args.length === 1 && lhs.args[0] === "s" && /^[A-Z]/.test(lhs.name);
  addCurve(written, { discrete: lhs.brackets || isDiscrete(rhs, context.style), args: lhs.args, splane }, context, node);
}
function addParameter(name, node, { line, spec, condition, style }) {
  if (condition) throw new ExtractError(`${show2(name)} is a parameter, so it can't have a condition.`, line);
  if (style) throw new ExtractError(`${show2(name)} is a parameter, so it can't have a style.`, line);
  spec.parameters[name] = withLine(line, () => compile(node)(spec.parameters));
}
function addCurve(written, kind, context, node = inline(written, context.spec, context.line)) {
  const series = {
    node,
    written,
    label: context.label,
    line: context.line,
    condition: context.condition,
    domain: null,
    domain2: null,
    arguments: kind.args ?? [],
    style: context.style,
    discrete: kind.discrete,
    caption: null,
    points: [],
    splane: kind.splane ?? false,
    transfer: null
  };
  context.spec.series.push(series);
}
var isDiscrete = (text, style) => !!style?.stem || /[a-zA-Z]\s*\[[^\]]*\]/.test(text);
function addPath(tuple, { line, spec, label, condition, style }) {
  const written = tuple.map((p) => parseExpression(p, line, spec, false));
  if (written.length === 3) {
    spec.paths3d.push({ coords: written, written, label, line, condition, parameters: [], domains: [], style });
    return;
  }
  spec.paths.push({ x: written[0], y: written[1], written, polar: false, label, line, condition, parameter: "", domain: { min: 0, max: 2 * Math.PI, text: null }, style });
}
function addImplicit(lhs, rhs, { line, spec, label, condition, style }) {
  if (condition) throw new ExtractError("An equation like x^2 + y^2 = 1 can't have a condition; set the axes with x: and y: instead.", line);
  const written = [lhs, rhs].map((side) => parseExpression(side, line, spec, false));
  const node = { kind: "binary", op: "-", left: written[0], right: written[1] };
  spec.implicits.push({ node, written, label, line, style });
}

// src/core/extract/paths.ts
function resolvePath(path, spec) {
  const { line } = path;
  const free = [.../* @__PURE__ */ new Set([...variablesOf(path.x), ...variablesOf(path.y)])].filter((v) => !(v in spec.parameters));
  if (path.polar) {
    const angle2 = free.find((v) => POLAR_ANGLES.includes(v));
    const others = free.filter((v) => v !== angle2);
    if (others.length) throw new ExtractError(`A polar curve uses one angle, ${show2(angle2)}; give ${show2(others[0])} a value, like "${variableSource(others[0])} = 2".`, line);
    path.parameter = angle2;
    const r2 = path.x;
    const theta = { kind: "variable", name: angle2 };
    path.x = { kind: "binary", op: "*", left: r2, right: { kind: "call", name: "cos", args: [theta] } };
    path.y = { kind: "binary", op: "*", left: r2, right: { kind: "call", name: "sin", args: [theta] } };
  } else {
    if (free.length === 0) throw new ExtractError("A parametric curve needs a variable to run along, like (cos t, sin t).", line);
    if (free.length > 1) throw new ExtractError(`A parametric curve runs along one variable, but this uses ${free.map(show2).join(" and ")}. Give the others values, like "${variableSource(free[1])} = 2"${free.length === 2 ? `, or for a vector field write \\vec{F}(${[...free].sort().map(variableSource).join(", ")}) = (\u2026) or start the line with "field"` : ""}.`, line);
    path.parameter = free[0];
  }
  if (!path.condition) return;
  const [c] = path.condition;
  if (path.condition.length > 1 || c.variable !== path.parameter) {
    throw new ExtractError(`The condition must be on ${show2(path.parameter)}, the variable the curve runs along, like "for 0 <= ${variableSource(path.parameter)} <= 2pi".`, line);
  }
  const d = withLine(line, () => resolveCondition(c, spec.parameters));
  const min = Number.isFinite(d.min) ? d.min : d.max - 2 * Math.PI;
  const max = Number.isFinite(d.max) ? d.max : min + 2 * Math.PI;
  path.domain = { min, max, text: d.text };
}
function resolvePath3d(path, spec) {
  const { line } = path;
  const free = [...new Set(path.coords.flatMap((c) => variablesOf(c)))].filter((v) => !(v in spec.parameters));
  if (free.length === 0) throw new ExtractError("A 3D parametric curve needs a variable to run along, like (cos t, sin t, t).", line);
  if (free.length > 2) {
    throw new ExtractError(`A 3D parametric curve runs along one variable and a surface along two, but this uses ${free.map(show2).join(", ")}. Give the others values, like "${variableSource(free[2])} = 2".`, line);
  }
  path.parameters = free;
  path.domains = free.map(() => ({ min: 0, max: 2 * Math.PI, text: null }));
  for (const c of path.condition ?? []) {
    const k = free.indexOf(c.variable);
    if (k < 0) throw new ExtractError(`The condition uses ${show2(c.variable)}, but this curve runs along ${free.map(show2).join(" and ")}.`, line);
    const d = withLine(line, () => resolveCondition(c, spec.parameters));
    const min = Number.isFinite(d.min) ? d.min : d.max - 2 * Math.PI;
    path.domains[k] = { min, max: Number.isFinite(d.max) ? d.max : min + 2 * Math.PI, text: d.text };
  }
}

// src/core/extract/ranges.ts
var LOG_WORD = /^\s*log(?![\w(])\s*,?\s*|\s*,?\s*\blog\s*$/i;
var OPEN_RANGE_WIDTH = 10;
function parseRange(text, line, spec, axisVariable) {
  const piTicks = /pi|π/i.test(text);
  if (/[<>≤≥]|\\[lg]e/.test(text)) {
    const domain = withLine(line, () => {
      const conditions = parseCondition(text, (b) => parseExpression(b, line, spec), axisVariable);
      if (conditions.length > 1) throw new Error(`A range can only use one variable; found ${conditions.map((c) => show2(c.variable)).join(" and ")}.`);
      return resolveCondition(conditions[0], spec.parameters);
    });
    const min2 = Number.isFinite(domain.min) ? domain.min : domain.max - OPEN_RANGE_WIDTH;
    const max2 = Number.isFinite(domain.max) ? domain.max : min2 + OPEN_RANGE_WIDTH;
    return { min: min2, max: max2, piTicks };
  }
  let t = text.trim().replace(/^from\s+/i, "");
  t = t.replace(/^[[(]\s*/, "").replace(/\s*[\])]$/, "");
  const parts = t.split(/\s*(?:\.\.|\bto\b|,|…)\s*/i).filter(Boolean);
  if (parts.length !== 2) throw new ExtractError(`Can't read the range "${text}". Write it like -5 to 5.`, line);
  const [min, max] = parts.map((p) => {
    const node = parseExpression(p, line, { notes: [], functions: spec.functions });
    const value = compile(node)(spec.parameters);
    if (!Number.isFinite(value)) throw new ExtractError(`"${p}" in the range isn't a number.`, line);
    return value;
  });
  if (!(max > min)) throw new ExtractError(`The range "${text}" must go from low to high.`, line);
  return { min, max, piTicks };
}

// src/core/extract/splane.ts
var SIGMA = "sigma";
var OMEGA = "omega";
var S = {
  kind: "binary",
  op: "+",
  left: { kind: "variable", name: SIGMA },
  right: { kind: "binary", op: "*", left: { kind: "constant", name: "j" }, right: { kind: "variable", name: OMEGA }, implicit: true }
};
function splaneSeries(spec) {
  return spec.series.filter((s) => s.splane || spec.splane && s.arguments.length <= 1 && usesS(s.node));
}
function usesS(node) {
  switch (node.kind) {
    case "variable":
      return node.name === "s";
    case "unary":
      return usesS(node.arg);
    case "binary":
      return usesS(node.left) || usesS(node.right);
    case "call":
      return node.args.some(usesS);
    default:
      return false;
  }
}
function toSPlane(series) {
  series.splane = true;
  series.transfer = substitute(series.node, { s: S });
  series.node = { kind: "call", name: "abs", args: [series.transfer] };
}

// src/core/extract/tangent.ts
var tidy2 = (v) => Number(v.toPrecision(10)) + 0;
function tangentLine(tangent, spec) {
  const { line } = tangent;
  const v = spec.variable;
  const extra = variablesOf(tangent.expression).filter((name) => name !== v && !(name in spec.parameters));
  if (extra.length) throw new ExtractError(`The tangent's curve uses ${show2(extra[0])}, but the x-axis variable is ${show2(v)}.`, line);
  const a = numberValue(tangent.at, "tangent's point", line, spec);
  const slope = withLine(line, () => differentiate(tangent.expression, v));
  const scope = { ...spec.parameters, [v]: a };
  const fa = tidy2(compile(tangent.expression)(scope));
  const m = tidy2(compile(slope)(scope));
  if (!Number.isFinite(fa) || !Number.isFinite(m)) throw new ExtractError(`The curve has no tangent at ${show2(v)} = ${pretty(tangent.at)}.`, line);
  const node = simplify({
    kind: "binary",
    op: "+",
    left: { kind: "binary", op: "*", left: { kind: "number", value: m }, right: { kind: "variable", name: v } },
    right: { kind: "number", value: tidy2(fa - m * a) }
  });
  const caption = tangent.text ?? `tangent at ${show2(v)} = ${pretty(tangent.at)}: y = ${pretty(node)}`;
  const style = { color: null, width: null, ...tangent.style, dash: tangent.style?.dash ?? "dashed" };
  return { node, written: node, label: null, line, condition: null, domain: null, domain2: null, arguments: [], style, discrete: false, caption, points: [{ x: a, y: fa }], splane: false, transfer: null };
}

// src/core/extract/variables.ts
function freeVariables(spec, extra) {
  const free = [];
  const add2 = (v) => {
    if (!(v in spec.parameters) && !free.includes(v)) free.push(v);
  };
  for (const s of spec.series) {
    if (s.splane) continue;
    variablesOf(s.node).forEach(add2);
    for (const c of s.condition ?? []) if (!free.includes(c.variable)) free.push(c.variable);
  }
  for (const f of spec.fills) [f.upper, f.lower].forEach((n) => n && variablesOf(n).forEach(add2));
  for (const n of extra) variablesOf(n).forEach(add2);
  return free;
}
function chooseVariables(spec, extra) {
  const named = spec.series.find((s) => s.arguments.length === 2);
  if (named) return named.arguments;
  const free = freeVariables(spec, extra);
  if (free.includes("x") && free.includes("y")) return ["x", "y"];
  if (free.includes("x") || free.length === 0) return ["x"];
  if (free.length === 1) return free;
  for (const preferred of ["t", "s", "omega", "theta"]) if (free.includes(preferred)) return [preferred];
  throw new ExtractError(
    `Which variable goes on the x-axis? Found ${free.map(show2).join(", ")}. Add a line like "var: t", give the others values, like "a = 2", or for a 3D plot name two, like "var: ${variableSource(free[0])}, ${variableSource(free[1])}".`,
    spec.series[0]?.line ?? spec.fills[0]?.line ?? 1
  );
}
function checkSurfaceVariables(series, spec) {
  const inputs = [spec.variable, spec.variable2];
  const extra = variablesOf(series.node).filter((v) => !(v in spec.parameters) && !inputs.includes(v));
  if (extra.length) {
    throw new ExtractError(`This surface uses ${extra.map(show2).join(", ")}, which isn't ${inputs.map((v) => show2(v)).join(" or ")}. Give it a value, like "${variableSource(extra[0])} = 2".`, series.line);
  }
}
function checkImplicitVariables(implicit, spec) {
  const extra = variablesOf(implicit.node).filter((v) => !(v in spec.parameters) && v !== spec.variable && v !== "y");
  if (extra.length) {
    throw new ExtractError(`An equation is drawn in ${show2(spec.variable)} and y, but this one uses ${show2(extra[0])}. Give it a value, like "${variableSource(extra[0])} = 2".`, implicit.line);
  }
}

// src/core/extract/extract.ts
function extractAll(source) {
  const spec = newSpec(findDefinitions(source));
  const reading = { pending: { fills: [], marks: [], tangents: [] }, ranges: [], variables: null, options3d: [], fieldOptions: [], problems: [] };
  readLines2(source, spec, reading);
  if (isEmpty(spec, reading)) throw reading.problems[0] ?? new ExtractError("Nothing to plot. Write an expression, like x^2.", 1);
  finishExpressions(spec, reading);
  chooseInputs(spec, reading);
  keepTo2D(spec, reading);
  resolveFields(spec, reading);
  addTangents(spec, reading);
  resolvePaths(spec, reading);
  resolveConditions(spec, reading);
  resolveRanges(spec, reading);
  resolveFills(spec, reading);
  resolveMarks(spec, reading);
  if (isEmpty(spec, reading)) throw reading.problems[0];
  return { spec, problems: reading.problems };
}
function attempt(reading, step) {
  try {
    step();
    return true;
  } catch (e) {
    if (!(e instanceof ExtractError)) throw e;
    reading.problems.push(e);
    return false;
  }
}
function isEmpty(spec, { pending }) {
  const things = [spec.series, spec.paths, spec.paths3d, spec.implicits, spec.fields, spec.fills, spec.marks, pending.fills, pending.marks, pending.tangents];
  return things.every((list) => list.length === 0);
}
function readLines2(source, spec, reading) {
  source.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    const text = raw.trim();
    if (!text || text.startsWith("#") || text.startsWith("//") || text.startsWith("%")) return;
    const option = /^([a-zA-Z]+)\s*:\s*(.*)$/.exec(text);
    if (option && OPTION_KEYS.includes(option[1].toLowerCase())) {
      attempt(reading, () => readOption(option[1].toLowerCase(), option[2].trim(), line, spec, reading));
      return;
    }
    for (const part of splitStatements(text)) {
      const annotation2 = ANNOTATION.exec(part);
      attempt(reading, () => {
        if (isField(part)) readField(part, line, spec);
        else if (annotation2) readAnnotation(annotation2[1].toLowerCase(), annotation2[2], line, spec, reading.pending);
        else readStatement(part, line, spec);
      });
    }
  });
}
function readOption(key, value, line, spec, reading) {
  if (OPTIONS_3D.includes(key)) reading.options3d.push({ key, line });
  if (key === "density" || key === "arrows") reading.fieldOptions.push({ key, line });
  if (key === "x" || key === "y" || key === "z") reading.ranges.push({ key, text: value, line });
  else if (key === "title") spec.title = value;
  else if (key === "xlabel") spec.xLabel = value;
  else if (key === "ylabel") spec.yLabel = value;
  else if (key === "zlabel") spec.zLabel = value;
  else if (key === "grid") spec.grid = parseBoolean(value, line);
  else if (key === "legend") spec.legend = parseBoolean(value, line);
  else if (key === "view") spec.view = parseView(value, line);
  else if (key === "resolution") spec.resolution = parseResolution(value, line);
  else if (key === "thickness") spec.thickness = parseThickness(value, line);
  else if (key === "colors" || key === "colours") spec.colors = parseColors(value, line);
  else if (key === "contrast") spec.exactColors = !parseBoolean(value, line);
  else if (key === "xscale" || key === "yscale") spec[key === "xscale" ? "xLog" : "yLog"] = parseScale(value, line);
  else if (key === "contour" || key === "contours") spec.contour = parseContour(value, line);
  else if (key === "levels") spec.levels = parseLevels(value, line);
  else if (key === "splane") spec.splane = parseBoolean(value, line);
  else if (key === "density") spec.density = parseDensity(value, line);
  else if (key === "arrows") spec.arrows = parseArrows(value, line);
  else reading.variables = value.split(/\s*,\s*|\s+/).filter(Boolean).map((v) => readVariable(v, `"${v}" in var: isn't a variable name.`, line));
}
function finishExpressions(spec, reading) {
  const named = reading.variables ?? [];
  const units = IMAGINARY_UNITS.filter((u) => !named.includes(u) && !(u in spec.parameters));
  const finish = (node, line) => withImaginary(inline(node, spec, line), units);
  spec.series = spec.series.filter((s) => attempt(reading, () => s.node = finish(s.node, s.line)));
  reading.pending.fills = reading.pending.fills.filter(
    ({ fill }) => attempt(reading, () => {
      fill.upper = finish(fill.upper, fill.line);
      fill.lower = fill.lower && finish(fill.lower, fill.line);
    })
  );
  spec.paths = spec.paths.filter(
    (path) => attempt(reading, () => {
      path.x = finish(path.x, path.line);
      path.y = finish(path.y, path.line);
    })
  );
  spec.paths3d = spec.paths3d.filter((path) => attempt(reading, () => path.coords = path.coords.map((c) => finish(c, path.line))));
  spec.implicits = spec.implicits.filter((implicit) => attempt(reading, () => implicit.node = finish(implicit.node, implicit.line)));
  spec.fields = spec.fields.filter((field) => attempt(reading, () => field.components = field.components.map((c) => finish(c, field.line))));
  reading.pending.tangents = reading.pending.tangents.filter((t) => attempt(reading, () => t.expression = finish(t.expression, t.line)));
}
function chooseInputs(spec, reading) {
  const transfers = splaneSeries(spec);
  if (transfers.length) {
    transfers.forEach(toSPlane);
    spec.variable = SIGMA;
    spec.variable2 = OMEGA;
  } else {
    const chosen = reading.variables ?? fieldInputs(spec, reading) ?? chooseVariables(spec, reading.pending.tangents.map((t) => t.expression));
    if (chosen.length > 2) throw new ExtractError(`At most two variables can be plotted; "var:" names ${chosen.join(", ")}.`, 1);
    spec.variable = chosen[0];
    spec.variable2 = chosen[1] ?? null;
    if (!spec.variable2 && spec.paths3d.length && spec.series.length && spec.variable === "x") spec.variable2 = "y";
    const spatial = spec.fields.find((f) => f.components.length === 3);
    if (!spec.variable2 && spatial) spec.variable2 = fieldVariables(spatial)[1];
  }
  spec.dimensions = spec.variable2 || spec.paths3d.length || spec.fields.some((f) => f.components.length === 3) ? 3 : 2;
  if (spec.dimensions === 3) {
    spec.series = spec.series.filter((s) => attempt(reading, () => checkSurface(s, spec)));
  } else {
    for (const { key, line } of reading.options3d) {
      const note = `"${key}:" on line ${line} only applies to 3D plots, so it was ignored.`;
      if (!spec.notes.includes(note)) spec.notes.push(note);
    }
  }
}
function checkSurface(series, spec) {
  if (series.discrete) throw new ExtractError("Discrete signals can only be drawn in 2D plots.", series.line);
  if (spec.variable2) checkSurfaceVariables(series, spec);
  else throw new ExtractError("A curve of one variable can't go in a 3D plot. Write it as a 3D curve, like (t, f(t), 0).", series.line);
}
function keepTo2D(spec, reading) {
  if (spec.dimensions === 2) {
    spec.implicits = spec.implicits.filter((implicit) => attempt(reading, () => checkImplicitVariables(implicit, spec)));
    return;
  }
  const only2d = (line, what) => attempt(reading, () => {
    throw new ExtractError(`${what} can only be drawn in 2D plots.`, line);
  });
  reading.pending.fills = reading.pending.fills.filter(({ fill }) => only2d(fill.line, "Shading"));
  reading.pending.marks = reading.pending.marks.filter((m) => only2d(m.line, "Points and lines"));
  reading.pending.tangents = reading.pending.tangents.filter((t) => only2d(t.line, "Tangent lines"));
  spec.paths = spec.paths.filter((p) => only2d(p.line, "Parametric and polar curves in two coordinates"));
  spec.implicits = spec.implicits.filter((i) => only2d(i.line, "Equations like x^2 + y^2 = 1"));
}
var fieldVariables = (field) => field.variables.length ? field.variables : ["x", "y", "z"].slice(0, field.components.length);
function fieldInputs(spec, reading) {
  const [field] = spec.fields;
  if (!field || spec.series.length || reading.pending.tangents.length || reading.pending.fills.length) return null;
  return fieldVariables(field).slice(0, field.components.length === 3 ? 2 : 1);
}
function resolveFields(spec, reading) {
  spec.fields = spec.fields.filter((field) => attempt(reading, () => resolveField(field, spec)));
  if (spec.fields.length) return;
  for (const { key, line } of reading.fieldOptions) {
    const note = `"${key}:" on line ${line} only applies to vector fields, so it was ignored.`;
    if (!spec.notes.includes(note)) spec.notes.push(note);
  }
}
function resolveField(field, spec) {
  const { line } = field;
  const spatial = field.components.length === 3;
  if (spec.dimensions === 3 && !spatial) {
    throw new ExtractError("A vector field in the plane can't go in a 3D plot. Give it a third component, like (-y, x, 0).", line);
  }
  const variables = fieldVariables(field);
  const axes2 = spatial ? [spec.variable, spec.variable2] : [spec.variable];
  if (axes2.some((v, k) => variables[k] !== v)) {
    const shown2 = variables.map(show2).join(", ");
    throw new ExtractError(
      spatial ? `This field is over ${shown2}, but the plot's other lines are over ${show2(spec.variable)} and ${show2(spec.variable2)}.` : `This field is over ${shown2}, but the x-axis variable is ${show2(spec.variable)}.`,
      line
    );
  }
  const extra = [...new Set(field.components.flatMap((c) => variablesOf(c)))].filter((v) => !(v in spec.parameters) && !variables.includes(v));
  if (extra.length) {
    const names = variables.map(show2);
    const list = names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}` : names[0];
    throw new ExtractError(`This field uses ${show2(extra[0])}, which isn't ${list}. Give it a value, like "${variableSource(extra[0])} = 2".`, line);
  }
  field.variables = variables;
}
function addTangents(spec, reading) {
  for (const tangent of reading.pending.tangents) attempt(reading, () => spec.series.push(tangentLine(tangent, spec)));
}
function resolvePaths(spec, reading) {
  spec.paths = spec.paths.filter((path) => attempt(reading, () => resolvePath(path, spec)));
  spec.paths3d = spec.paths3d.filter((path) => attempt(reading, () => resolvePath3d(path, spec)));
}
function resolveConditions(spec, reading) {
  spec.series = spec.series.filter((series) => attempt(reading, () => resolveSeriesCondition(series, spec)));
}
function resolveSeriesCondition(series, spec) {
  const { condition, line } = series;
  if (!condition) return;
  const inputs = spec.variable2 ? [spec.variable, spec.variable2] : [spec.variable];
  if (!spec.variable2 && condition.length > 1) {
    throw new ExtractError(`A condition can only use one variable; found ${condition.map((c) => show2(c.variable)).join(" and ")}.`, line);
  }
  for (const c of condition) {
    if (!inputs.includes(c.variable)) {
      throw new ExtractError(
        spec.variable2 ? `The condition uses ${show2(c.variable)}, but this surface's variables are ${show2(spec.variable)} and ${show2(spec.variable2)}.` : `The condition uses ${show2(c.variable)}, but the x-axis variable is ${show2(spec.variable)}.`,
        line
      );
    }
    const domain = withLine(line, () => resolveCondition(c, spec.parameters));
    if (c.variable === spec.variable) series.domain = domain;
    else series.domain2 = domain;
  }
}
function resolveRanges(spec, reading) {
  for (const { key, text, line } of reading.ranges) {
    if (key === "z" && spec.dimensions === 2) continue;
    attempt(reading, () => {
      const axisVariable = key === "x" ? spec.variable : key === "y" ? spec.variable2 ?? "y" : "z";
      const log2 = LOG_WORD.exec(text);
      const rest = log2 ? text.replace(LOG_WORD, "").trim() : text;
      if (log2 && spec.dimensions === 3) throw new ExtractError("Log axes are only for 2D plots.", line);
      if (log2) spec[key === "x" ? "xLog" : "yLog"] = true;
      if (rest) spec[key] = { ...parseRange(rest, line, spec, axisVariable), ...log2 ? { log: true } : {} };
      const range = spec[key];
      if (log2 && range && range.min <= 0) throw new ExtractError(`A log axis has to start above 0, like "${key}: 0.1 to 1000 log".`, line);
    });
  }
  if ((spec.xLog || spec.yLog) && spec.fields.length) {
    spec.fields = spec.fields.filter(
      (field) => attempt(reading, () => {
        throw new ExtractError("Vector fields can't be drawn on log axes.", field.line);
      })
    );
  }
  if ((spec.xLog || spec.yLog) && spec.dimensions === 3) {
    attempt(reading, () => {
      throw new ExtractError("Log axes are only for 2D plots.", 1);
    });
    spec.xLog = spec.yLog = false;
  }
}
function resolveFills(spec, reading) {
  for (const { fill, interval } of reading.pending.fills) {
    attempt(reading, () => {
      const extra = [fill.upper, fill.lower].flatMap((n) => n ? variablesOf(n) : []).filter((v) => v !== spec.variable && !(v in spec.parameters));
      if (extra.length) throw new ExtractError(`The shading uses ${show2(extra[0])}, but the x-axis variable is ${show2(spec.variable)}.`, fill.line);
      if (interval) fill.domain = parseRange(interval, fill.line, spec, spec.variable);
      spec.fills.push(fill);
    });
  }
}
function resolveMarks(spec, reading) {
  for (const m of reading.pending.marks) attempt(reading, () => spec.marks.push(resolveMark(m, spec)));
}

// src/core/style/ticks.ts
function niceStep(span, target) {
  const raw = span / target;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const scaled = raw / magnitude;
  const nice = scaled < 1.5 ? 1 : scaled < 3 ? 2 : scaled < 7 ? 5 : 10;
  return nice * magnitude;
}
function ticks(min, max, target, piTicks, log2 = false) {
  if (log2) return logarithmic(min, max, target);
  return piTicks ? piBased(min, max, target) : decimal(min, max, target);
}
function logarithmic(min, max, target) {
  if (max - min < 1) {
    return decimal(10 ** min, 10 ** max, target).filter((t) => t.value > 0).map((t) => ({ value: Math.log10(t.value), label: t.label }));
  }
  const step = Math.max(1, Math.ceil((max - min) / target));
  const inside = (v) => v >= min - 1e-9 && v <= max + 1e-9;
  const out = [];
  for (let k = Math.floor(min); k <= Math.ceil(max); k++) {
    if (inside(k) && k % step === 0) out.push({ value: k, label: powerOfTen(k) });
    if (step === 1) {
      for (let m = 2; m <= 9; m++) if (inside(k + Math.log10(m))) out.push({ value: k + Math.log10(m), label: "", minor: true });
    }
  }
  return out;
}
var SUPERSCRIPT_DIGITS = { "-": "\u207B", "0": "\u2070", "1": "\xB9", "2": "\xB2", "3": "\xB3", "4": "\u2074", "5": "\u2075", "6": "\u2076", "7": "\u2077", "8": "\u2078", "9": "\u2079" };
function powerOfTen(k) {
  if (k >= -3 && k <= 4) return k < 0 ? (10 ** k).toFixed(-k) : String(10 ** k);
  return "10" + [...String(k)].map((c) => SUPERSCRIPT_DIGITS[c]).join("");
}
function decimal(min, max, target) {
  const step = niceStep(max - min, target);
  const decimals = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  const out = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) {
    const value = k * step;
    out.push({ value, label: formatDecimal(value, decimals) });
  }
  return out;
}
function formatDecimal(value, decimals) {
  const text = Math.abs(value) < 1e-12 ? "0" : value.toFixed(decimals);
  return text.replace("-", "\u2212");
}
function piBased(min, max, target) {
  const span = (max - min) / Math.PI;
  const fractions = [1 / 4, 1 / 2, 1, 2, 5, 10];
  const fraction = fractions.find((f) => span / f <= target * 1.5) ?? niceStep(span, target);
  const step = fraction * Math.PI;
  const out = [];
  for (let k = Math.ceil(min / step - 1e-9); k * step <= max + step * 1e-9; k++) {
    out.push({ value: k * step, label: piLabel(k * fraction) });
  }
  return out;
}
function piLabel(multiple) {
  if (Math.abs(multiple) < 1e-9) return "0";
  const sign = multiple < 0 ? "\u2212" : "";
  const m = Math.abs(multiple);
  for (const den of [1, 2, 4]) {
    const num2 = Math.round(m * den);
    if (Math.abs(num2 / den - m) < 1e-9) {
      const top = num2 === 1 ? "\u03C0" : `${num2}\u03C0`;
      return sign + (den === 1 ? top : `${top}/${den}`);
    }
  }
  return sign + `${Number(m.toPrecision(3))}\u03C0`;
}

// src/core/sample/contour.ts
function sampleGrid(f, xs, ys) {
  return { xs, ys, values: xs.map((x) => ys.map((y) => f(x, y))) };
}
var steps = (min, max, n) => Array.from({ length: n + 1 }, (_, i) => min + (max - min) * i / n);
function contour(grid, level, f) {
  const { xs, ys, values } = grid;
  const crossings = /* @__PURE__ */ new Map();
  const crossing = (i0, j0, i1, j1) => {
    const key = `${i0},${j0},${i1},${j1}`;
    if (!crossings.has(key)) {
      const [a, b] = [values[i0][j0] - level, values[i1][j1] - level];
      let point = null;
      if (a >= 0 !== b >= 0) {
        const t = a / (a - b);
        point = [xs[i0] + (xs[i1] - xs[i0]) * t, ys[j0] + (ys[j1] - ys[j0]) * t];
        if (f && Math.abs(f(point[0], point[1]) - level) > 0.5 * Math.max(Math.abs(a), Math.abs(b))) point = null;
      }
      crossings.set(key, point);
    }
    return crossings.get(key) ? key : null;
  };
  const segments2 = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let j = 0; j + 1 < ys.length; j++) {
      const corners = [values[i][j], values[i + 1][j], values[i + 1][j + 1], values[i][j + 1]];
      if (!corners.every(Number.isFinite)) continue;
      const edges = [crossing(i, j, i + 1, j), crossing(i + 1, j, i + 1, j + 1), crossing(i, j + 1, i + 1, j + 1), crossing(i, j, i, j + 1)];
      const found = edges.map((e, k) => ({ e, k })).filter((x) => x.e !== null);
      if (found.length === 2) segments2.push([found[0].e, found[1].e]);
      else if (found.length === 4) {
        const middle = corners.reduce((sum, v) => sum + v, 0) / 4;
        const pairs = middle >= level === corners[0] >= level ? [[0, 1], [2, 3]] : [[3, 0], [1, 2]];
        for (const [p, q] of pairs) segments2.push([edges[p], edges[q]]);
      }
    }
  }
  return join(segments2, crossings);
}
function join(segments2, points) {
  const ends = /* @__PURE__ */ new Map();
  segments2.forEach(([a, b], k) => {
    for (const p of [a, b]) ends.set(p, [...ends.get(p) ?? [], k]);
  });
  const used = /* @__PURE__ */ new Set();
  const lines = [];
  const order = [...segments2.keys()].sort((p, q) => Number(isLoose(segments2[q], ends)) - Number(isLoose(segments2[p], ends)));
  for (const start of order) {
    if (used.has(start)) continue;
    used.add(start);
    let [first, last] = segments2[start];
    if (ends.get(last).length === 1) [first, last] = [last, first];
    const keys = [first, last];
    for (; ; ) {
      const next = ends.get(last).find((k) => !used.has(k));
      if (next === void 0) break;
      used.add(next);
      last = segments2[next][0] === last ? segments2[next][1] : segments2[next][0];
      keys.push(last);
    }
    lines.push(keys.map((k) => points.get(k)));
  }
  return lines;
}
var isLoose = ([a, b], ends) => ends.get(a).length === 1 || ends.get(b).length === 1;
function contourLevels(min, max, levels) {
  if (Array.isArray(levels)) return levels.filter((l) => l >= min && l <= max);
  const step = niceStep(max - min, levels ?? 10);
  const out = [];
  for (let k = Math.ceil(min / step + 1e-9); k * step < max - 1e-9 * step; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

// src/core/style/color.ts
var LIGHT_BACKGROUND = "#ffffff";
var DARK_BACKGROUND = "#1e1e1e";
var CONTRAST = 4.5;
function themeColors(color2, exact) {
  if (exact) return { light: color2.light, dark: color2.dark ?? color2.light };
  return {
    light: withContrast(color2.light, LIGHT_BACKGROUND, -1),
    dark: withContrast(color2.dark ?? color2.light, DARK_BACKGROUND, 1)
  };
}
function withContrast(hex, background, direction) {
  let [h, s, l] = toHsl(hex);
  let out = hex;
  for (let k = 0; k < 60 && contrast(out, background) < CONTRAST; k++) {
    l = Math.min(1, Math.max(0, l + direction * 0.02));
    out = fromHsl(h, s, l);
  }
  return out;
}
function contrast(a, b) {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
function luminance(hex) {
  const [r2, g, b] = rgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r2 + 0.7152 * g + 0.0722 * b;
}
var rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
var hueOf = (hex) => toHsl(hex)[0] * 360;
function toHsl(hex) {
  const [r2, g, b] = rgb(hex).map((c) => c / 255);
  const max = Math.max(r2, g, b);
  const min = Math.min(r2, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r2 ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r2) / d + 2 : (r2 - g) / d + 4;
  return [h / 6, s, l];
}
function fromHsl(h, s, l) {
  const f = (n) => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("");
}
function themeCss(plotClass, colors, followSystem = true) {
  const rules = (pick, prefix) => colors.map((c, i) => `${prefix.split(",").map((p) => `${p} .${plotClass} .qp-s${i}`.trim()).join(",")}{color:${c[pick]}}`).join("");
  return rules("light", "") + (followSystem ? `@media (prefers-color-scheme: dark){${rules("dark", "")}}` : "") + rules("dark", ".theme-dark,[saved-theme=dark]") + rules("light", ".theme-light,[saved-theme=light]");
}

// src/core/style/heightmap.ts
var GRADIENTS = {
  viridis: {
    light: [
      [68, 1, 84],
      [59, 82, 139],
      [33, 145, 140],
      [94, 201, 98],
      [253, 231, 37]
    ],
    dark: null,
    exact: false
  },
  // On paper, the theme's ornament tan, its red, then a warm orange, which
  // keeps the scale light rather than ending dark; on dark paper its gray,
  // lighter red and cream, so the largest values stand out.
  ink: {
    light: [
      [184, 168, 147],
      [200, 57, 43],
      [227, 138, 60]
    ],
    dark: [
      [122, 111, 98],
      [226, 96, 79],
      [242, 236, 226]
    ],
    exact: true
  }
};
function along(stops, t) {
  const s = Math.min(1, Math.max(0, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(s));
  const f = s - i;
  return stops[i].map((c, n) => c + (stops[i + 1][n] - c) * f);
}
var heightRgb = (t, gradient = "viridis") => along(GRADIENTS[gradient].light, t);
var toHex = (rgb2) => "#" + rgb2.map((c) => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, "0")).join("");
var hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
var heightColor = (t, gradient = "viridis") => toHex(heightRgb(t, gradient));
function heightShade(t, gradient) {
  const dark = heightDarkRgb(t, gradient);
  return { light: heightColor(t, gradient), dark: dark ? toHex(dark) : null };
}
function heightDarkRgb(t, gradient) {
  const dark = GRADIENTS[gradient].dark;
  return dark ? along(dark, t) : null;
}
function heightTheme(t, gradient, exactColors) {
  const g = GRADIENTS[gradient];
  const color2 = { light: toHex(along(g.light, t)), dark: g.dark ? toHex(along(g.dark, t)) : null };
  return themeColors(color2, exactColors || g.exact);
}

// src/core/style/rich.ts
var SYMBOLS2 = {
  pi: "\u03C0",
  cdot: "\xB7",
  times: "\xD7",
  div: "\xF7",
  pm: "\xB1",
  mp: "\u2213",
  le: "\u2264",
  leq: "\u2264",
  ge: "\u2265",
  geq: "\u2265",
  ne: "\u2260",
  neq: "\u2260",
  approx: "\u2248",
  equiv: "\u2261",
  sim: "\u223C",
  propto: "\u221D",
  infty: "\u221E",
  to: "\u2192",
  rightarrow: "\u2192",
  leftarrow: "\u2190",
  Rightarrow: "\u21D2",
  leftrightarrow: "\u2194",
  deg: "\xB0",
  circ: "\xB0",
  partial: "\u2202",
  nabla: "\u2207",
  int: "\u222B",
  oint: "\u222E",
  sum: "\u03A3",
  prod: "\u03A0",
  sqrt: "\u221A",
  angle: "\u2220",
  degree: "\xB0",
  ell: "\u2113",
  hbar: "\u0127",
  Re: "Re",
  Im: "Im",
  in: "\u2208",
  cdots: "\u22EF",
  ldots: "\u2026",
  dots: "\u2026",
  prime: "\u2032",
  varepsilon: "\u03B5",
  varphi: "\u03C6",
  vartheta: "\u03B8",
  ast: "\u2217",
  star: "\u22C6",
  perp: "\u22A5",
  parallel: "\u2225",
  lvert: "|",
  rvert: "|",
  vert: "|"
};
var IGNORED = ["left", "right", "big", "Big", "displaystyle", "mathrm", "text", "mathit", "operatorname", "mathbf", "boldsymbol"];
function group(s, i) {
  if (s[i] !== "{") {
    const m = /^[-+−]?(\\[a-zA-Z]+|[^\s])/u.exec(s.slice(i));
    return m ? { body: m[0], end: i + m[0].length } : { body: "", end: i };
  }
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "{") depth++;
    else if (s[j] === "}" && --depth === 0) return { body: s.slice(i + 1, j), end: j + 1 };
  }
  return { body: s.slice(i + 1), end: s.length };
}
function symbols(s) {
  let out = "";
  for (let i = 0; i < s.length; ) {
    if (s[i] !== "\\") {
      out += s[i++];
      continue;
    }
    const m = /^\\([a-zA-Z]+|.)/.exec(s.slice(i));
    const name = m[1];
    i += m[0].length;
    if (name === "frac" || name === "dfrac" || name === "tfrac") {
      const num2 = group(s, skipSpace(s, i));
      const den = group(s, skipSpace(s, num2.end));
      const wrap3 = (t) => t.length > 1 && /[-+ ]/.test(t) ? `(${t})` : t;
      out += `${wrap3(symbols(num2.body))}/${wrap3(symbols(den.body))}`;
      i = den.end;
    } else if (name === "sqrt" && s[skipSpace(s, i)] === "{") {
      const arg = group(s, skipSpace(s, i));
      const body = symbols(arg.body);
      out += body.length > 1 ? `\u221A(${body})` : `\u221A${body}`;
      i = arg.end;
    } else if (name in GREEK) out += GREEK[name];
    else if (name in SYMBOLS2) out += SYMBOLS2[name];
    else if (IGNORED.includes(name)) out += "";
    else if (name === "," || name === ";" || name === " " || name === "quad") out += " ";
    else if (name === "{" || name === "}" || name === "$" || name === "_" || name === "%") out += name;
    else out += name;
  }
  return out;
}
var skipSpace = (s, i) => {
  while (s[i] === " ") i++;
  return i;
};
function segments(text) {
  const out = [];
  const push = (t, script, italic2) => {
    if (!t) return;
    const last = out[out.length - 1];
    if (last && last.script === script && last.italic === italic2) last.text += t;
    else out.push({ text: t, script, italic: italic2 });
  };
  const parts = text.split(/(?<!\\)\$/);
  parts.forEach((part, k) => {
    const math = k % 2 === 1;
    const addText = (t, script) => {
      const plain2 = symbols(t).replace(/[{}]/g, "");
      if (!math) return push(plain2, script, false);
      for (const piece of plain2.split(/(?<![A-Za-z])([A-Za-z])(?![A-Za-z])/)) {
        if (piece) push(piece, script, /^[A-Za-z]$/.test(piece));
      }
    };
    let start = 0;
    for (let i = 0; i < part.length; i++) {
      const ch = part[i];
      if (ch !== "_" && ch !== "^" || part[i - 1] === "\\") continue;
      const g = group(part, i + 1);
      if (!g.body || part[i + 1] !== "{" && /^[([]/.test(g.body)) continue;
      addText(part.slice(start, i), null);
      addText(g.body, ch === "_" ? "sub" : "sup");
      start = g.end;
      i = g.end - 1;
    }
    addText(part.slice(start), null);
  });
  return out;
}
var escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function richText(text, size2) {
  const segs = segments(text);
  let svg = "";
  let shift = 0;
  let length = 0;
  for (const seg of segs) {
    const target = seg.script === "sub" ? size2 * 0.3 : seg.script === "sup" ? -size2 * 0.4 : 0;
    const attrs = [
      target !== shift ? ` dy="${Math.round((target - shift) * 100) / 100}"` : "",
      seg.script ? ` font-size="${Math.round(size2 * 0.72 * 100) / 100}"` : "",
      seg.italic ? ` font-style="italic"` : ""
    ].join("");
    shift = target;
    svg += attrs ? `<tspan${attrs}>${escape(seg.text)}</tspan>` : escape(seg.text);
    length += [...seg.text].length * (seg.script ? 0.72 : 1);
  }
  return { svg, plain: segs.map((s) => s.text).join(""), length };
}

// src/core/svg2d/util.ts
var WIDTH = 640;
var HEIGHT = 400;
var FONT = 13;
var TICK = 5;
var esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var r = (n) => Math.round(n * 100) / 100;
var BACKGROUND = "var(--background-primary, var(--light, Canvas))";
var italic = (text) => /^[a-zA-Zα-ω]$/.test(text) ? ` font-style="italic"` : "";
function lineStyle(curve) {
  const w = curve.width;
  const dash = curve.dash === "dashed" ? ` stroke-dasharray="${r(3 * w + 2)} ${r(2 * w + 2)}"` : curve.dash === "dotted" ? ` stroke-dasharray="0 ${r(2 * w + 1)}"` : "";
  return ` stroke-width="${w}"${dash}`;
}

// src/core/svg2d/annotations.ts
var colorAttrs = (a, cls) => a.color && cls ? ` class="${cls}" color="${a.color.light}"` : "";
var haloText = (x, y, anchor, text) => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}" fill="currentColor" style="stroke: ${BACKGROUND}; stroke-width: 3px; stroke-linejoin: round; paint-order: stroke">${richText(text, FONT).svg}</text>`;
function annotation(a, cls, sx, sy, plot) {
  const textWidth = (a.text ? richText(a.text, FONT).length : 0) * FONT * 0.55;
  if (a.kind === "vline" || a.kind === "hline") {
    if (!a.text) return null;
    if (a.kind === "vline") {
      const px2 = sx(a.x);
      if (px2 < plot.x0 - 1 || px2 > plot.x1 + 1) return null;
      const right = a.position === "left" ? false : a.position === "right" || px2 + 4 + textWidth <= plot.x1;
      return `<g${colorAttrs(a, cls)}>${haloText(right ? px2 + 4 : px2 - 4, plot.y0 + FONT + 2, right ? "start" : "end", a.text)}</g>`;
    }
    const py2 = sy(a.y);
    if (py2 < plot.y0 - 1 || py2 > plot.y1 + 1) return null;
    const below = a.position === "below" || a.position !== "above" && py2 - FONT - 4 < plot.y0;
    return `<g${colorAttrs(a, cls)}>${haloText(plot.x1 - 4, below ? py2 + FONT + 2 : py2 - 5, "end", a.text)}</g>`;
  }
  const px = sx(a.x);
  const py = sy(a.y);
  if (px < plot.x0 - 1 || px > plot.x1 + 1 || py < plot.y0 - 1 || py > plot.y1 + 1) return null;
  const parts = [];
  const gap = a.kind === "point" || a.kind === "cross" ? 6 + a.width : 0;
  if (a.kind === "cross") {
    const k = 3 + a.width;
    parts.push(`<path d="M${r(px - k)} ${r(py - k)}L${r(px + k)} ${r(py + k)}M${r(px - k)} ${r(py + k)}L${r(px + k)} ${r(py - k)}" stroke="currentColor" stroke-width="${Math.min(a.width, 3)}" stroke-linecap="round"/>`);
  }
  if (a.kind === "point") {
    const fill = a.open ? ` style="fill: ${BACKGROUND}"` : ` fill="currentColor"`;
    parts.push(`<circle cx="${r(px)}" cy="${r(py)}" r="${r(2 + a.width)}"${fill} stroke="currentColor" stroke-width="${Math.min(a.width, 3)}"/>`);
  }
  if (a.text) {
    let position = a.position;
    if (!position) position = py - gap - FONT < plot.y0 ? "below" : "above";
    const leftward = a.position === "left" || a.position !== "right" && px + gap + textWidth > plot.x1;
    const [x, y, anchor] = position === "left" ? [px - gap, py + FONT * 0.35, "end"] : position === "right" ? [px + gap, py + FONT * 0.35, "start"] : a.kind === "label" ? [px, position === "above" ? py : py + FONT, "middle"] : [leftward ? px - gap * 0.7 : px + gap * 0.7, position === "above" ? py - gap * 0.7 : py + gap * 0.7 + FONT * 0.8, leftward ? "end" : "start"];
    parts.push(haloText(x, y, anchor, a.text));
  }
  return `<g${colorAttrs(a, cls)}>${parts.join("")}</g>`;
}
function lineLayer({ frame, plot, sx, sy }, annotations, classes) {
  return annotations.map((a, i) => {
    if (a.kind !== "vline" && a.kind !== "hline") return "";
    const outside = a.kind === "vline" ? a.x < frame.x.min || a.x > frame.x.max : a.y < frame.y.min || a.y > frame.y.max;
    if (outside) return "";
    const d = a.kind === "vline" ? `M${r(sx(a.x))} ${r(plot.y0)}V${r(plot.y1)}` : `M${r(plot.x0)} ${r(sy(a.y))}H${r(plot.x1)}`;
    return `<path${colorAttrs(a, classes[i])} d="${d}" stroke="currentColor" fill="none"${a.color ? "" : ` stroke-opacity="0.6"`}${lineStyle(a)}/>`;
  }).join("");
}
function markLayer({ plot, sx, sy }, annotations, classes) {
  return annotations.map((a, i) => annotation(a, classes[i], sx, sy, plot) ?? "").join("");
}

// src/core/svg2d/areas.ts
function areaLayer({ sx, sy, clampY, clipId }, areas, classes) {
  if (areas.length === 0) return "";
  const shapes = areas.map((area, i) => {
    const d = area.runs.map((run) => {
      const top = run.map(([x, y], j) => `${j ? "L" : "M"}${r(sx(x))} ${r(sy(clampY(y)))}`).join("");
      const bottom = [...run].reverse().map(([x, , y]) => `L${r(sx(x))} ${r(sy(clampY(y)))}`).join("");
      return `${top}${bottom}Z`;
    }).join("");
    const outline = area.outline ? ` stroke="currentColor" stroke-opacity="0.7" stroke-width="1"` : "";
    return `<path class="${classes[i]}" color="${area.color.light}" d="${d}" fill="currentColor" fill-opacity="0.22"${outline}/>`;
  });
  return `<g clip-path="url(#${clipId})" stroke="none">${shapes.join("")}</g>`;
}

// src/core/svg2d/axes.ts
function gridLayer({ frame, plot, sx, sy }, xTicks, yTicks) {
  const parts = [];
  if (frame.grid) {
    const lines = (minor2) => [
      ...xTicks.filter((t) => !!t.minor === minor2).map((t) => `M${r(sx(t.value))} ${r(plot.y0)}V${r(plot.y1)}`),
      ...yTicks.filter((t) => !!t.minor === minor2).map((t) => `M${r(plot.x0)} ${r(sy(t.value))}H${r(plot.x1)}`)
    ];
    parts.push(`<path d="${lines(false).join("")}" stroke="currentColor" stroke-opacity="0.12" fill="none"/>`);
    const minor = lines(true);
    if (minor.length) parts.push(`<path d="${minor.join("")}" stroke="currentColor" stroke-opacity="0.06" fill="none"/>`);
  }
  const zero = [];
  if (!frame.x.log && frame.x.min < 0 && frame.x.max > 0) zero.push(`M${r(sx(0))} ${r(plot.y0)}V${r(plot.y1)}`);
  if (!frame.y.log && frame.y.min < 0 && frame.y.max > 0) zero.push(`M${r(plot.x0)} ${r(sy(0))}H${r(plot.x1)}`);
  if (zero.length) parts.push(`<path d="${zero.join("")}" stroke="currentColor" stroke-opacity="0.5" fill="none"/>`);
  parts.push(`<path d="M${r(plot.x0)} ${r(plot.y0)}V${r(plot.y1)}H${r(plot.x1)}" stroke="currentColor" stroke-opacity="0.8" fill="none"/>`);
  return parts.join("");
}
function tickLayer({ plot, sx, sy }, xTicks, yTicks) {
  const marks = [
    ...xTicks.map((t) => `M${r(sx(t.value))} ${r(plot.y1)}v${TICK}`),
    ...yTicks.map((t) => `M${r(plot.x0)} ${r(sy(t.value))}h${-TICK}`)
  ];
  const labels2 = [
    ...xTicks.map((t) => `<text x="${r(sx(t.value))}" y="${r(plot.y1 + TICK + FONT * 1.1)}" text-anchor="middle">${esc(t.label)}</text>`),
    ...yTicks.map((t) => `<text x="${r(plot.x0 - TICK - 4)}" y="${r(sy(t.value) + FONT * 0.35)}" text-anchor="end">${esc(t.label)}</text>`)
  ];
  return `<path d="${marks.join("")}" stroke="currentColor" stroke-opacity="0.8"/><g fill="currentColor" fill-opacity="0.85">${labels2.join("")}</g>`;
}
function labelLayer({ frame, plot }) {
  const parts = [];
  if (frame.title) {
    parts.push(`<text x="${r((plot.x0 + plot.x1) / 2)}" y="${r(FONT * 1.4)}" text-anchor="middle" font-size="${FONT * 1.15}" fill="currentColor">${richText(frame.title, FONT * 1.15).svg}</text>`);
  }
  if (frame.xLabel) {
    parts.push(`<text x="${r((plot.x0 + plot.x1) / 2)}" y="${r(HEIGHT - 10)}" text-anchor="middle" fill="currentColor"${italic(frame.xLabel)}>${richText(frame.xLabel, FONT).svg}</text>`);
  }
  if (frame.yLabel) {
    const cx = FONT;
    const cy = (plot.y0 + plot.y1) / 2;
    parts.push(`<text x="${r(cx)}" y="${r(cy)}" text-anchor="middle" transform="rotate(-90 ${r(cx)} ${r(cy)})" fill="currentColor"${italic(frame.yLabel)}>${richText(frame.yLabel, FONT).svg}</text>`);
  }
  return parts.join("");
}

// src/core/svg2d/arrows.ts
function fieldArrows(curve, index, sx, sy) {
  let shafts = "";
  let heads = "";
  for (const { x, y, tx, ty } of curve.arrows ?? []) {
    const [x0, y0, x1, y1] = [sx(x), sy(y), sx(tx), sy(ty)];
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (!(length >= 1)) continue;
    const [ux, uy] = [(x1 - x0) / length, (y1 - y0) / length];
    const head = Math.min(4 + 1.6 * curve.width, 0.5 * length);
    const half = 0.5 * head;
    const [nx, ny] = [x1 - ux * head, y1 - uy * head];
    shafts += `M${r(x0)} ${r(y0)}L${r(nx)} ${r(ny)}`;
    heads += `M${r(x1)} ${r(y1)}L${r(nx - uy * half)} ${r(ny + ux * half)}L${r(nx + uy * half)} ${r(ny - ux * half)}Z`;
  }
  return `<g class="qp-s${index}" color="${curve.color.light}"><path d="${shafts}" stroke="currentColor" stroke-width="${curve.width}" stroke-linecap="butt"/><path d="${heads}" fill="currentColor" stroke="none"/></g>`;
}

// src/core/svg2d/impulses.ts
function impulseArrows(curve, index, sx, sy) {
  const head = 5 + 1.5 * curve.width;
  const shapes = curve.impulses.map(({ x, weight }) => {
    const px = sx(x);
    const base = sy(0);
    const tip = sy(weight);
    const dir = tip < base ? 1 : -1;
    const neck = tip + dir * Math.min(head * 1.6, Math.abs(base - tip));
    const shaft = `<path d="M${r(px)} ${r(base)}V${r(neck)}" stroke="currentColor" stroke-width="${curve.width}" stroke-linecap="butt"/>`;
    const arrow = `<path d="M${r(px)} ${r(tip)}L${r(px - head)} ${r(neck)}L${r(px + head)} ${r(neck)}Z" fill="currentColor" stroke="none"/>`;
    const text = weight === 1 ? "" : `<text x="${r(px + head + 4)}" y="${r(tip + dir * FONT * 0.8)}" fill="currentColor" stroke="none">(${esc(formatWeight(weight))})</text>`;
    return shaft + arrow + text;
  });
  return `<g class="qp-s${index}" color="${curve.color.light}">${shapes.join("")}</g>`;
}
var formatWeight = (w) => String(Number(w.toPrecision(3))).replace("-", "\u2212");

// src/core/svg2d/curves.ts
function curveLayer({ frame, sx, sy, clampY, clipId }, curves) {
  const parts = [];
  curves.forEach((curve, i) => {
    const d = curve.pieces.map((piece) => piece.map(([x, y], j) => `${j ? "L" : "M"}${r(sx(x))} ${r(sy(clampY(y)))}`).join("")).join("");
    if (d) parts.push(`<path class="qp-s${i}" color="${curve.color.light}" d="${d}" stroke="currentColor"${lineStyle(curve)}/>`);
    if (curve.impulses.length) parts.push(impulseArrows(curve, i, sx, sy));
    if (curve.arrows?.length) parts.push(fieldArrows(curve, i, sx, sy));
    if (curve.stems?.length) {
      const base = sy(frame.y.log ? frame.y.min : Math.min(frame.y.max, Math.max(frame.y.min, 0)));
      const stems = curve.stems.map((s) => `M${r(sx(s.x))} ${r(base)}V${r(sy(clampY(s.y)))}`).join("");
      parts.push(`<path class="qp-s${i}" color="${curve.color.light}" d="${stems}" stroke="currentColor" stroke-width="${Math.min(curve.width, 2)}"/>`);
    }
  });
  return `<g clip-path="url(#${clipId})" fill="none" stroke-linejoin="round" stroke-linecap="round">${parts.join("")}</g>`;
}
function dotLayer({ plot, sx, sy }, curves) {
  const visible = (y) => y >= plot.y0 - 1 && y <= plot.y1 + 1;
  const parts = [];
  curves.forEach((curve, i) => {
    if (curve.stems?.length) {
      const radius = r(1.5 + curve.width);
      const heads = curve.stems.filter((s) => visible(sy(s.y))).map((s) => `<circle cx="${r(sx(s.x))}" cy="${r(sy(s.y))}" r="${radius}"/>`);
      parts.push(`<g class="qp-s${i}" color="${curve.color.light}" fill="currentColor">${heads.join("")}</g>`);
    }
    const dots = curve.markers.filter((m) => visible(sy(m.y))).map((m) => `<circle cx="${r(sx(m.x))}" cy="${r(sy(m.y))}" r="${r(2 + curve.width)}"${m.open ? ` style="fill: ${BACKGROUND}"` : ` fill="currentColor"`}/>`);
    if (dots.length) parts.push(`<g class="qp-s${i}" color="${curve.color.light}" stroke="currentColor" stroke-width="${Math.min(curve.width, 3)}">${dots.join("")}</g>`);
  });
  return parts.join("");
}

// src/core/svg2d/layout.ts
function layout(frame, yTicks) {
  const longest = Math.max(...yTicks.map((t) => t.label.length), 1);
  const left = 14 + TICK + longest * FONT * 0.6 + (frame.yLabel ? FONT * 1.6 : 0);
  const top = frame.title ? FONT * 2.6 : 14;
  const bottom = 14 + TICK + FONT * 1.2 + (frame.xLabel ? FONT * 1.6 : 0);
  const plot = { x0: left, x1: WIDTH - 18, y0: top, y1: HEIGHT - bottom };
  const ySpan = frame.y.max - frame.y.min;
  return {
    frame,
    plot,
    sx: (x) => plot.x0 + (x - frame.x.min) / (frame.x.max - frame.x.min) * (plot.x1 - plot.x0),
    sy: (y) => plot.y1 - (y - frame.y.min) / ySpan * (plot.y1 - plot.y0),
    clampY: (y) => Math.min(frame.y.max + 2 * ySpan, Math.max(frame.y.min - 2 * ySpan, y)),
    clipId: `qp-clip-${frame.id}`
  };
}

// src/core/svg2d/legend.ts
function legend(curves, sx, sy, plot) {
  const listed2 = curves.map((curve, index) => ({ curve, index })).filter(({ curve }) => curve.inLegend !== false);
  if (listed2.length === 0) return "";
  const lineHeight = FONT * 1.45;
  const labels2 = listed2.map(({ curve }) => richText(curve.label, FONT));
  const width = 34 + Math.max(...labels2.map((l) => l.length)) * FONT * 0.55;
  const height = listed2.length * lineHeight + 8;
  const pad = 10;
  const corners = [
    { x: plot.x0 + pad, y: plot.y0 + pad },
    { x: plot.x1 - pad - width, y: plot.y0 + pad },
    { x: plot.x0 + pad, y: plot.y1 - pad - height },
    { x: plot.x1 - pad - width, y: plot.y1 - pad - height }
  ];
  const crowding = corners.map((c) => {
    let n = 0;
    for (const curve of curves) {
      const arrows = curve.impulses.map(({ x, weight }) => Array.from({ length: 21 }, (_, k) => [x, weight * k / 20]));
      const stems = (curve.stems ?? []).map(({ x, y }) => Array.from({ length: 11 }, (_, k) => [x, y * k / 10]));
      const field = (curve.arrows ?? []).map(({ x, y, tx, ty }) => [[x, y], [tx, ty]]);
      for (const piece of [...curve.pieces, ...arrows, ...stems, ...field]) {
        for (const [x, y] of piece) {
          const px = sx(x);
          const py = sy(y);
          if (px >= c.x - 4 && px <= c.x + width + 4 && py >= c.y - 4 && py <= c.y + height + 4) n++;
        }
      }
    }
    return n;
  });
  const best = corners[crowding.indexOf(Math.min(...crowding))];
  const rows = listed2.map(({ curve, index: i }, row) => {
    const y = best.y + 4 + lineHeight * (row + 0.5);
    const key = curve.key === "arrow" ? `<g class="qp-s${i}" color="${curve.color.light}"><path d="M${r(best.x + 4)} ${r(y)}h15" stroke="currentColor" stroke-width="${Math.min(curve.width, 3)}"/><path d="M${r(best.x + 26)} ${r(y)}l-8 -4.5v9z" fill="currentColor"/></g>` : curve.stems?.length ? `<g class="qp-s${i}" color="${curve.color.light}"><path d="M${r(best.x + 15)} ${r(y + 5)}V${r(y - 3)}" stroke="currentColor" stroke-width="1.5"/><circle cx="${r(best.x + 15)}" cy="${r(y - 3)}" r="3" fill="currentColor"/></g>` : `<path class="qp-s${i}" color="${curve.color.light}" d="M${r(best.x + 4)} ${r(y)}h22" stroke="currentColor" stroke-linecap="round"${lineStyle({ ...curve, width: Math.min(curve.width, 4) })}/>`;
    return key + `<text x="${r(best.x + 32)}" y="${r(y + FONT * 0.35)}" fill="currentColor">${labels2[row].svg}</text>`;
  });
  const backing = curves.some((c) => c.arrows?.length) ? `<rect x="${r(best.x - 2)}" y="${r(best.y)}" width="${r(width + 6)}" height="${r(height)}" rx="4" style="fill: ${BACKGROUND}" fill-opacity="0.88"/>` : "";
  return `<g class="quick-plot-legend">${backing}${rows.join("")}</g>`;
}

// src/core/svg2d/svg.ts
function renderSvg(curves, frame, extras = { areas: [], annotations: [] }) {
  const xTicks = ticks(frame.x.min, frame.x.max, 8, frame.x.piTicks, frame.x.log);
  const yTicks = ticks(frame.y.min, frame.y.max, 6, frame.y.piTicks, frame.y.log);
  const canvas = layout(frame, yTicks);
  const { plot } = canvas;
  const palette = curves.map((c) => c.color);
  const classOf = (color2) => {
    palette.push(color2);
    return `qp-s${palette.length - 1}`;
  };
  const areaClasses = extras.areas.map((a) => classOf(a.color));
  const markClasses = extras.annotations.map((a) => a.color ? classOf(a.color) : null);
  const label = frame.title ? richText(frame.title, FONT).plain : curves.filter((c) => c.inLegend !== false).map((c) => richText(c.label, FONT).plain).join("; ");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}" role="img" aria-label="${esc(label)}" class="quick-plot-svg qp-${frame.id}" font-size="${FONT}">`,
    `<style>${themeCss(`qp-${frame.id}`, palette, frame.followSystemTheme)}</style>`,
    `<defs><clipPath id="${canvas.clipId}"><rect x="${r(plot.x0)}" y="${r(plot.y0)}" width="${r(plot.x1 - plot.x0)}" height="${r(plot.y1 - plot.y0)}"/></clipPath></defs>`,
    // Shading goes under everything else.
    areaLayer(canvas, extras.areas, areaClasses),
    gridLayer(canvas, xTicks, yTicks),
    tickLayer(canvas, xTicks.filter((t) => !t.minor), yTicks.filter((t) => !t.minor)),
    labelLayer(canvas),
    lineLayer(canvas, extras.annotations, markClasses),
    curveLayer(canvas, curves),
    dotLayer(canvas, curves),
    markLayer(canvas, extras.annotations, markClasses),
    frame.legend ? legend(curves, canvas.sx, canvas.sy, plot) : "",
    `</svg>`
  ].join("");
}

// src/core/plot2d/palette.ts
function negativeColor(color2) {
  const h = hueOf(color2.light);
  const reddish = h < 50 || h > 300;
  return { light: reddish ? NAMED_COLORS.blue : NAMED_COLORS.red, dark: null };
}
function fillColor(fill, spec) {
  const names = fill.written.map(pretty);
  const index = spec.series.findIndex((s) => names.includes(pretty(s.written)) || s.label !== null && names.includes(s.label));
  if (index >= 0) return colorFor(spec, index);
  return spec.series.length ? colorFor(spec, 0) : (spec.colors ?? DEFAULT_COLORS)[0];
}
function colorFor(spec, index, own = spec.series[index]?.style?.color) {
  if (own) return own;
  const palette = spec.colors ?? DEFAULT_COLORS;
  return palette[index % palette.length];
}

// src/core/plot2d/context.ts
function curveStyle(spec, index, style) {
  return {
    color: themeColors(colorFor(spec, index, style?.color), spec.exactColors),
    width: style?.width ?? spec.thickness ?? DEFAULT_WIDTH,
    dash: style?.dash ?? "solid"
  };
}

// src/core/sample/adaptive.ts
var MAX_DEPTH = 6;
var MAX_POINTS = 8e3;
var TOLERANCE = 2e-3;
function refine(f, xs, ys, height) {
  const out = { xs: [xs[0]], ys: [ys[0]] };
  let budget = MAX_POINTS - xs.length;
  const split = (a, fa, b, fb, depth) => {
    if (depth >= MAX_DEPTH || budget <= 0) return;
    const m = (a + b) / 2;
    const fm = f(m);
    if (!Number.isFinite(fa) || !Number.isFinite(fb) || !Number.isFinite(fm)) return;
    if (Math.abs(fm - (fa + fb) / 2) <= TOLERANCE * height) return;
    budget--;
    split(a, fa, m, fm, depth + 1);
    out.xs.push(m);
    out.ys.push(fm);
    split(m, fm, b, fb, depth + 1);
  };
  for (let i = 1; i < xs.length; i++) {
    split(xs[i - 1], ys[i - 1], xs[i], ys[i], 0);
    out.xs.push(xs[i]);
    out.ys.push(ys[i]);
  }
  return out;
}

// src/core/sample/sample.ts
var SAMPLES = 800;
var BISECTIONS = 40;
function sample(f, min, max) {
  const even = Array.from({ length: SAMPLES + 1 }, (_, i) => min + (max - min) * i / SAMPLES);
  const evenYs = even.map(f);
  const finite = evenYs.filter(Number.isFinite);
  const spread = (finite.length ? robustSpread(finite) : 1) || 1;
  const { xs, ys } = refine(f, even, evenYs, spread);
  return toPieces(f, xs, ys, spread);
}
function toPieces(f, xs, ys, spread) {
  const threshold = 0.02 * spread;
  const pieces = [];
  let piece = [];
  const finish = () => {
    if (piece.length) pieces.push(piece);
    piece = [];
  };
  for (let i = 0; i < xs.length; i++) {
    const x = xs[i];
    const y = ys[i];
    if (!Number.isFinite(y)) {
      if (piece.length) piece.push(edge(f, piece[piece.length - 1][0], x));
      finish();
      continue;
    }
    if (piece.length === 0 && i > 0 && !Number.isFinite(ys[i - 1])) piece.push(edge(f, x, xs[i - 1]));
    else if (piece.length) {
      const [px, py] = piece[piece.length - 1];
      if (Math.abs(y - py) > threshold) {
        const jump = findJump(f, px, x, py, y, threshold);
        if (jump) {
          piece.push(jump.before);
          finish();
          piece.push(jump.after);
        }
      }
    }
    piece.push([x, y]);
  }
  finish();
  return pieces.filter((p) => p.length > 1);
}
function edge(f, defined, undefinedAt) {
  let a = defined;
  let b = undefinedAt;
  for (let k = 0; k < BISECTIONS; k++) {
    const m = (a + b) / 2;
    if (Number.isFinite(f(m))) a = m;
    else b = m;
  }
  return [a, f(a)];
}
function findJump(f, a, b, fa, fb, threshold) {
  for (let k = 0; k < BISECTIONS; k++) {
    const m = (a + b) / 2;
    const fm = f(m);
    if (!Number.isFinite(fm)) return { before: edge(f, a, m), after: edge(f, b, m) };
    if (Math.abs(fm - fa) >= Math.abs(fb - fm)) {
      b = m;
      fb = fm;
    } else {
      a = m;
      fa = fm;
    }
  }
  if (Math.abs(fb - fa) <= threshold) return null;
  return { before: [a, fa], after: [b, fb] };
}
function robustSpread(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const q = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * (sorted.length - 1)))];
  return q(0.98) - q(0.02);
}

// src/core/plot2d/ranges.ts
var DEFAULT_X = { min: -5, max: 5, piTicks: false };
var DEFAULT_LOG_X = { min: 0.01, max: 100, piTicks: false };
var PLOT_ASPECT = 1.65;
function fit(values) {
  if (values.length === 0) return DEFAULT_X;
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (max - min < 1e-9) [min, max] = [min - 1, max + 1];
  const pad = 0.08 * (max - min);
  return { min: min - pad, max: max + pad, piTicks: false };
}
function takeIn(range, values) {
  if (values.length === 0) return range;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  if (lo >= range.min && hi <= range.max) return range;
  const pad = 0.05 * (Math.max(hi, range.max) - Math.min(lo, range.min));
  return { ...range, min: lo < range.min ? lo - pad : range.min, max: hi > range.max ? hi + pad : range.max };
}
function equalAspect(x, y) {
  const [w, h] = [x.max - x.min, y.max - y.min];
  if (w / h < PLOT_ASPECT / 3 || w / h > PLOT_ASPECT * 3) return [x, y];
  if (w / h < PLOT_ASPECT) {
    const extra2 = (h * PLOT_ASPECT - w) / 2;
    return [{ ...x, min: x.min - extra2, max: x.max + extra2 }, y];
  }
  const extra = (w / PLOT_ASPECT - h) / 2;
  return [x, { ...y, min: y.min - extra, max: y.max + extra }];
}
function defaultRange(domains) {
  if (domains.every((d) => d === null)) return DEFAULT_X;
  let min = Infinity;
  let max = -Infinity;
  for (const d of domains) {
    let lo = DEFAULT_X.min;
    let hi = DEFAULT_X.max;
    if (d) {
      lo = Number.isFinite(d.min) ? d.min : Number.isFinite(d.max) ? d.max - OPEN_RANGE_WIDTH : lo;
      hi = Number.isFinite(d.max) ? d.max : Number.isFinite(d.min) ? d.min + OPEN_RANGE_WIDTH : hi;
    }
    min = Math.min(min, lo);
    max = Math.max(max, hi);
  }
  const margin = 0.05 * (max - min);
  return { min: min - margin, max: max + margin, piTicks: false };
}
function autoRange(ys, log2 = false) {
  let min = Math.min(...ys);
  let max = Math.max(...ys);
  const spread = robustSpread(ys);
  if (max - min > 4 * spread && spread > 0) {
    const sorted = [...ys].sort((a, b) => a - b);
    min = sorted[Math.floor(0.02 * (sorted.length - 1))];
    max = sorted[Math.ceil(0.98 * (sorted.length - 1))];
  }
  if (max - min < 1e-9) {
    min -= 1;
    max += 1;
  }
  if (!log2 && min > 0 && min < 0.3 * max) min = 0;
  if (!log2 && max < 0 && max > 0.3 * min) max = 0;
  const pad = 0.08 * (max - min);
  return { min: min - pad, max: max + pad, piTicks: false };
}
function widen(range, values) {
  const unset = !Number.isFinite(range.min) || !Number.isFinite(range.max);
  if (values.length === 0) return unset ? { min: -5, max: 5, piTicks: false } : range;
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (unset) {
    if (hi - lo < 1e-9) [lo, hi] = [lo - 1, hi + 1];
    const pad2 = 0.12 * (hi - lo);
    return { ...range, min: lo - pad2, max: hi + pad2 };
  }
  const pad = 0.12 * (Math.max(hi, range.max) - Math.min(lo, range.min));
  return { ...range, min: lo < range.min ? lo - pad : range.min, max: hi > range.max ? hi + pad : range.max };
}

// src/core/plot2d/axes.ts
var onlyShapes = (spec, shapes) => spec.series.length === 0 && spec.fills.length === 0 && shapes.xs.length > 0;
function xRange(spec, shapes) {
  if (spec.x) return spec.x;
  if (spec.xLog) return DEFAULT_LOG_X;
  if (spec.fields.length && spec.series.length === 0 && spec.fills.length === 0) return takeIn(DEFAULT_X, shapes.xs);
  if (onlyShapes(spec, shapes)) return fit(shapes.xs);
  if (spec.series.length === 0 && spec.fills.length === 0) return DEFAULT_X;
  return takeIn(defaultRange(spec.series.map((s) => s.domain)), shapes.xs);
}
function axisRanges(spec, x, { sx, sy }, drawn, shapes) {
  const xAxis = { min: sx.to(x.min), max: sx.to(x.max), piTicks: x.piTicks && !spec.xLog, log: spec.xLog };
  if (spec.y) return [xAxis, { min: sy.to(spec.y.min), max: sy.to(spec.y.max), piTicks: spec.y.piTicks && !spec.yLog, log: spec.yLog }];
  if (spec.fields.length) {
    const yAxis = { ...takeIn(xAxis, shapes.ys), log: false };
    return spec.x ? [xAxis, yAxis] : equalAspect(xAxis, yAxis);
  }
  if (onlyShapes(spec, shapes) && !spec.x && !spec.xLog && !spec.yLog) return equalAspect(xAxis, fit(shapes.ys));
  const { curves, areas, annotations } = drawn;
  const values = [
    ...curves.flatMap((c) => [...c.pieces.flatMap((p) => p.map(([, y]) => y)), ...(c.stems ?? []).map((s) => s.y)]),
    ...areas.flatMap((a) => a.runs.flatMap((run) => run.flatMap(([, top, bottom]) => [top, bottom]))),
    ...shapes.ys.map(sy.to)
  ].filter(Number.isFinite);
  const extras = [
    ...curves.flatMap((c) => [...c.impulses.flatMap((i) => [0, i.weight]), ...c.stems?.length && !spec.yLog ? [0] : []]),
    ...annotations.filter((a) => a.kind !== "vline").map((a) => a.y)
  ];
  return [xAxis, { ...widen(autoRange(values, spec.yLog), extras), log: spec.yLog }];
}

// src/core/sample/arrows.ts
var LONGEST = 0.9;
var EQUAL = 0.75;
var OUTLIER = 4;
function sampleArrows(field, spec, ranges, counts, mode, centred = false) {
  const parts = field.components.map(compile);
  const scope = { ...spec.parameters };
  const cells = ranges.map((r2, k) => (r2.max - r2.min) / counts[k]);
  const found = [];
  const visit2 = (at) => {
    if (at.length < ranges.length) {
      const k = at.length;
      for (let i = 0; i < counts[k]; i++) visit2([...at, ranges[k].min + (i + 0.5) * cells[k]]);
      return;
    }
    at.forEach((v, k) => scope[field.variables[k]] = v);
    const vector = parts.map((p) => p(scope));
    if (!vector.every(Number.isFinite)) return;
    const length = Math.hypot(...vector.map((v, k) => v / cells[k]));
    if (length > 0) found.push({ at, vector, length, size: Math.hypot(...vector) });
  };
  visit2([]);
  if (found.length === 0) return [];
  const longest = typical(found.map((f) => f.length));
  const largest = typical(found.map((f) => f.size));
  return found.map(({ at, vector, length, size: size2 }) => {
    const scale = mode === "equal" ? EQUAL / length : Math.min(LONGEST / longest, 1 / length);
    const back = centred ? 0.5 : 0;
    return { from: at.map((v, k) => v - vector[k] * scale * back), to: at.map((v, k) => v + vector[k] * scale * (1 - back)), size: Math.min(1, size2 / largest) };
  });
}
function typical(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const max = sorted[sorted.length - 1];
  const high = sorted[Math.floor(0.9 * (sorted.length - 1))];
  return high > 0 && max > OUTLIER * high ? high : max;
}
function bySize(arrows, groups) {
  const out = Array.from({ length: groups }, () => []);
  for (const a of arrows) out[Math.min(groups - 1, Math.floor(a.size * groups))].push(a);
  return out;
}

// src/core/plot2d/fields.ts
var COLUMNS = 17;
var SHADES = 8;
var ARROW_WIDTH = 1.5;
function fieldLabel(field) {
  const shown2 = `(${field.written.map(pretty).join(", ")})`;
  return field.label ? `${field.label} = ${shown2}` : shown2;
}
var colouredBySize = (field, spec) => spec.fields.length === 1 && !field.style?.color && !spec.colors;
function fieldCurves(field, index, { spec }, x, y) {
  const columns = spec.density ?? COLUMNS;
  const rows = Math.max(2, Math.round(columns / PLOT_ASPECT));
  const arrows = sampleArrows(field, spec, [x, y], [columns, rows], spec.arrows);
  const label = fieldLabel(field);
  if (arrows.length === 0) throw new LineError(`"${label}" has no real, nonzero values in the plotted range.`, field.line);
  const own = curveStyle(spec, index, field.style);
  const style = { ...own, width: field.style?.width ?? spec.thickness ?? ARROW_WIDTH, dash: "solid" };
  const drawn = (list) => list.map(({ from, to }) => ({ x: from[0], y: from[1], tx: to[0], ty: to[1] }));
  if (!colouredBySize(field, spec)) return [{ pieces: [], impulses: [], arrows: drawn(arrows), label, markers: [], ...style, key: "arrow" }];
  const shade2 = (t) => heightTheme(t, spec.gradient, spec.exactColors);
  const legend3 = { pieces: [], impulses: [], label, markers: [], ...style, color: shade2(0.5), key: "arrow" };
  const groups = bySize(arrows, SHADES).flatMap(
    (group2, k) => group2.length ? [{ pieces: [], impulses: [], arrows: drawn(group2), label, markers: [], ...style, color: shade2((k + 0.5) / SHADES), inLegend: false }] : []
  );
  return [legend3, ...groups];
}

// src/core/plot2d/fills.ts
var FILL_SAMPLES = 600;
function shade(fill, spec, x, sx, sy) {
  const color2 = themeColors(fill.style?.color ?? fillColor(fill, spec), spec.exactColors);
  const scope = { ...spec.parameters };
  const edge2 = (node) => {
    const f = compile(node);
    return (v) => {
      scope[spec.variable] = v;
      return f(scope);
    };
  };
  const top = edge2(fill.upper);
  const bottom = fill.lower ? edge2(fill.lower) : null;
  const base = spec.yLog ? -Infinity : 0;
  const valid = (y) => Number.isFinite(y) || y === -Infinity;
  const empty2 = () => new LineError(`The shading has no real values between ${fill.domain?.min ?? x.min} and ${fill.domain?.max ?? x.max}.`, fill.line);
  let runs = [];
  if (fill.riemann) {
    const { n, method } = fill.riemann;
    const { min: lo, max: hi } = fill.domain;
    const width = (hi - lo) / n;
    for (let k = 0; k < n; k++) {
      const [a, b] = [lo + k * width, lo + (k + 1) * width];
      const heights = method === "left" ? [top(a), top(a)] : method === "right" ? [top(b), top(b)] : method === "mid" ? Array(2).fill(top((a + b) / 2)) : [top(a), top(b)];
      const run = [[sx.to(a), sy.to(heights[0]), base], [sx.to(b), sy.to(heights[1]), base]];
      if (run.every(([u, t]) => Number.isFinite(u) && Number.isFinite(t))) runs.push(run);
    }
  } else {
    const lo = Math.max(x.min, fill.domain?.min ?? -Infinity);
    const hi = Math.min(x.max, fill.domain?.max ?? Infinity);
    if (!(hi > lo)) throw empty2();
    const [ulo, uhi] = [sx.to(lo), sx.to(hi)];
    let run = [];
    for (let i = 0; i <= FILL_SAMPLES; i++) {
      const u = ulo + (uhi - ulo) * i / FILL_SAMPLES;
      const v = sx.from(u);
      const point = [u, sy.to(top(v)), bottom ? sy.to(bottom(v)) : base];
      if (Number.isFinite(point[1]) && valid(point[2])) run.push(point);
      else if (run.length) runs.push(run.splice(0));
    }
    if (run.length) runs.push(run);
    runs = runs.filter((r2) => r2.length > 1);
  }
  if (runs.length === 0) throw empty2();
  const outline = !!fill.riemann;
  if (fill.lower || !fill.signed || spec.yLog) return [{ runs, color: color2, outline }];
  const below = themeColors(negativeColor(fill.style?.color ?? fillColor(fill, spec)), spec.exactColors);
  const part = (pick) => fill.riemann ? runs.filter((r2) => Math.sign(pick(r2[0][1] + r2[1][1])) !== 0) : runs.map((r2) => r2.map(([u, y, b]) => [u, pick(y), b]));
  const positive = part((y) => Math.max(y, 0));
  const negative = part((y) => Math.min(y, 0));
  const hasArea = (rs) => rs.some((r2) => r2.some(([, y]) => y !== 0));
  return [
    ...hasArea(positive) ? [{ runs: positive, color: color2, outline }] : [],
    ...hasArea(negative) ? [{ runs: negative, color: below, outline }] : []
  ];
}

// src/core/plot2d/implicit.ts
var COLUMNS2 = 240;
var ROWS = 160;
var SEARCH = 10;
function equation(implicit, spec) {
  const f = compile(implicit.node);
  const scope = { ...spec.parameters };
  return (x, y) => {
    scope[spec.variable] = x;
    scope.y = y;
    return f(scope);
  };
}
function implicitCurve(implicit, index, { spec, sx, sy }, x, y) {
  const f = equation(implicit, spec);
  const at = (u, v) => f(sx.from(u), sy.from(v));
  const pieces = contour(sampleGrid(at, steps(x.min, x.max, COLUMNS2), steps(y.min, y.max, ROWS)), 0, at);
  const label = implicit.label ? `${implicit.label}: ${shown(implicit)}` : shown(implicit);
  if (pieces.length === 0) throw new LineError(`"${shown(implicit)}" has no points in the plotted range.`, implicit.line);
  return { pieces, impulses: [], label, markers: [], ...curveStyle(spec, index, implicit.style) };
}
var shown = (implicit) => `${pretty(implicit.written[0])} = ${pretty(implicit.written[1])}`;
function implicitExtent(implicits, spec) {
  const xs = [];
  const ys = [];
  for (const implicit of implicits) {
    const f = equation(implicit, spec);
    for (const piece of contour(sampleGrid(f, steps(-SEARCH, SEARCH, 120), steps(-SEARCH, SEARCH, 120)), 0, f)) {
      for (const [x, y] of piece) {
        xs.push(x);
        ys.push(y);
      }
    }
  }
  return xs.length ? { xs, ys } : null;
}

// src/core/plot2d/marks.ts
function markAnnotation(m, { spec, sx, sy }) {
  const a = {
    kind: m.kind,
    x: m.kind === "hline" ? NaN : sx.to(m.x),
    y: m.kind === "vline" ? NaN : sy.to(m.y),
    text: m.text,
    open: m.open,
    position: m.position,
    color: m.style?.color ? themeColors(m.style.color, spec.exactColors) : null,
    width: m.style?.width ?? (m.kind === "point" ? DEFAULT_WIDTH : 1.5),
    dash: m.style?.dash ?? (m.kind === "point" || m.kind === "label" ? "solid" : "dashed")
  };
  const needed = m.kind === "vline" ? [a.x] : m.kind === "hline" ? [a.y] : [a.x, a.y];
  return needed.every(Number.isFinite) ? a : null;
}

// src/core/plot2d/scale.ts
var LINEAR = { to: (v) => v, from: (u) => u };
var LOG = { to: (v) => v > 0 ? Math.log10(v) : NaN, from: (u) => 10 ** u };
function splitAt(pieces) {
  const out = [];
  for (const piece of pieces) {
    let run = [];
    for (const p of piece) {
      if (Number.isFinite(p[0]) && Number.isFinite(p[1])) run.push(p);
      else if (run.length) out.push(run.splice(0));
    }
    if (run.length) out.push(run);
  }
  return out.filter((p) => p.length > 1);
}

// src/core/plot2d/paths.ts
var PATH_SAMPLES = 1500;
function samplePath(path, spec) {
  const fx = compile(path.x);
  const fy = compile(path.y);
  const scope = { ...spec.parameters };
  const { min, max } = path.domain;
  const pieces = [];
  let piece = [];
  for (let i = 0; i <= PATH_SAMPLES; i++) {
    scope[path.parameter] = min + (max - min) * i / PATH_SAMPLES;
    const p = [fx(scope), fy(scope)];
    if (Number.isFinite(p[0]) && Number.isFinite(p[1])) piece.push(p);
    else if (piece.length) pieces.push(piece.splice(0));
  }
  if (piece.length) pieces.push(piece);
  const drawn = pieces.filter((p) => p.length > 1);
  if (drawn.length === 0) throw new LineError(`The curve has no real values for ${pretty({ kind: "variable", name: path.parameter })} from ${min} to ${max}.`, path.line);
  return drawn;
}
function pathCurve(path, pieces, index, { spec, sx, sy }) {
  const shown2 = path.polar ? pretty(path.written[0]) : `(${path.written.map(pretty).join(", ")})`;
  return {
    pieces: splitAt(pieces.map((p) => p.map(([x, y]) => [sx.to(x), sy.to(y)]))),
    impulses: [],
    label: (path.label ? `${path.label} = ${shown2}` : shown2) + (path.domain.text ? ` (${path.domain.text})` : ""),
    markers: [],
    ...curveStyle(spec, index, path.style)
  };
}

// src/core/sample/jumps.ts
function jumpDots(f, pieces, min, max) {
  const dots = [];
  const gap = 1e-9 * (max - min);
  const add2 = (dot2) => {
    const same = dots.find((d) => d.x === dot2.x && d.y === dot2.y);
    if (!same) dots.push(dot2);
    else if (!dot2.open) same.open = false;
  };
  for (let i = 0; i + 1 < pieces.length; i++) {
    const [ax, ay] = pieces[i][pieces[i].length - 1];
    const [bx, by] = pieces[i + 1][0];
    if (bx - ax > gap || !Number.isFinite(ay) || !Number.isFinite(by)) continue;
    const x = simplest(ax, bx);
    const value = f(x);
    const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
    if (close(ay, by)) {
      if (!close(value, ay)) add2({ x, y: ay, open: true });
      if (Number.isFinite(value) && !close(value, ay)) add2({ x, y: value, open: false });
      continue;
    }
    add2({ x, y: ay, open: !close(value, ay) });
    add2({ x, y: by, open: !close(value, by) });
    if (Number.isFinite(value) && !close(value, ay) && !close(value, by)) add2({ x, y: value, open: false });
  }
  return dots;
}
function simplest(a, b) {
  const mid = (a + b) / 2;
  for (let digits = 0; digits <= 12; digits++) {
    const s = 10 ** digits;
    for (const unit of [1, Math.PI]) {
      const c = Math.round(mid / unit * s) / s * unit;
      if (c >= a && c <= b) return c + 0;
    }
  }
  return mid;
}

// src/core/math/impulse.ts
var DIRAC = "dirac";
function hasImpulse(node) {
  switch (node.kind) {
    case "unary":
      return hasImpulse(node.arg);
    case "binary":
      return hasImpulse(node.left) || hasImpulse(node.right);
    case "call":
      return node.name === DIRAC || node.args.some(hasImpulse);
    default:
      return false;
  }
}
var MISPLACED = "An impulse can only be added or scaled, like 3 \\dirac(t - 1) + u(t); it can't go inside another function or a power.";
function splitImpulses(node) {
  if (!hasImpulse(node)) return { smooth: node, impulses: [] };
  switch (node.kind) {
    case "call":
      if (node.name !== DIRAC || hasImpulse(node.args[0])) throw new Error(MISPLACED);
      return { smooth: null, impulses: [{ weight: { kind: "number", value: 1 }, arg: node.args[0] }] };
    case "unary": {
      const inner = splitImpulses(node.arg);
      return { smooth: inner.smooth && negate(inner.smooth), impulses: inner.impulses.map((t) => ({ ...t, weight: negate(t.weight) })) };
    }
    case "binary": {
      if (node.op === "+" || node.op === "-") {
        const left = splitImpulses(node.left);
        const right = splitImpulses(node.right);
        const rightImpulses = node.op === "-" ? right.impulses.map((t) => ({ ...t, weight: negate(t.weight) })) : right.impulses;
        let smooth = left.smooth;
        if (right.smooth) smooth = smooth ? { kind: "binary", op: node.op, left: smooth, right: right.smooth } : node.op === "-" ? negate(right.smooth) : right.smooth;
        return { smooth, impulses: [...left.impulses, ...rightImpulses] };
      }
      if (node.op === "*" || node.op === "/" && !hasImpulse(node.right)) {
        if (hasImpulse(node.left) && hasImpulse(node.right)) throw new Error("Two impulses can't be multiplied together.");
        const impulseLeft = hasImpulse(node.left);
        const inner = splitImpulses(impulseLeft ? node.left : node.right);
        const factor = impulseLeft ? node.right : node.left;
        const scale = (n) => node.op === "/" ? { kind: "binary", op: "/", left: n, right: factor } : impulseLeft ? { kind: "binary", op: "*", left: n, right: factor } : { kind: "binary", op: "*", left: factor, right: n };
        return { smooth: inner.smooth && scale(inner.smooth), impulses: inner.impulses.map((t) => ({ ...t, weight: scale(t.weight) })) };
      }
      if (node.op === "/") throw new Error("Can't divide by an impulse.");
      throw new Error(MISPLACED);
    }
    default:
      throw new Error(MISPLACED);
  }
}
var negate = (node) => ({ kind: "unary", op: "-", arg: node });
var ROOT_SAMPLES = 2e3;
function placeImpulses(terms, variable, scope, min, max) {
  const found = [];
  const span = max - min;
  for (const term of terms) {
    const g = compile(term.arg);
    const w = compile(term.weight);
    const at = (f, x) => f({ ...scope, [variable]: x });
    const gx = (x) => at(g, x);
    const xs = Array.from({ length: ROOT_SAMPLES + 1 }, (_, i) => min + span * i / ROOT_SAMPLES);
    const gs = xs.map(gx);
    const scale = Math.max(1, ...gs.filter(Number.isFinite).map(Math.abs));
    const roots = [];
    for (let i = 0; i <= ROOT_SAMPLES; i++) {
      if (gs[i] === 0) roots.push(xs[i]);
      else if (i > 0 && gs[i - 1] !== 0 && Number.isFinite(gs[i - 1]) && Number.isFinite(gs[i]) && Math.sign(gs[i - 1]) !== Math.sign(gs[i])) {
        let [a, b, ga] = [xs[i - 1], xs[i], gs[i - 1]];
        for (let k = 0; k < 60; k++) {
          const m = (a + b) / 2;
          const gm = gx(m);
          if (Math.sign(gm) === Math.sign(ga)) [a, ga] = [m, gm];
          else b = m;
        }
        const r2 = (a + b) / 2;
        if (Math.abs(gx(r2)) < 1e-6 * scale) roots.push(r2);
      }
    }
    for (const raw of roots) {
      const eps = 1e-9 * span;
      const r2 = simplest(raw - eps, raw + eps);
      const h = 1e-6 * span;
      const slope = (gx(r2 + h) - gx(r2 - h)) / (2 * h);
      if (!(Math.abs(slope) > 1e-9)) {
        throw new Error("An impulse's argument has to cross zero, not just touch it, like \\dirac(t - 1) but not \\dirac(t^2).");
      }
      const weight = Number((at(w, r2) / Math.abs(slope)).toPrecision(10));
      if (!Number.isFinite(weight) || weight === 0) continue;
      const same = found.find((f) => Math.abs(f.x - r2) <= eps);
      if (same) same.weight = Number((same.weight + weight).toPrecision(10));
      else found.push({ x: r2, weight });
    }
  }
  return found.filter((f) => f.weight !== 0);
}

// src/core/plot2d/series.ts
var MAX_STEMS = 2e3;
function seriesCurve(series, index, context) {
  const { spec, x } = context;
  const label = seriesLabel(series);
  const lo = Math.max(x.min, series.domain?.min ?? -Infinity);
  const hi = Math.min(x.max, series.domain?.max ?? Infinity);
  if (!(hi > lo)) throw new LineError(`"${label}" lies outside the plotted range, ${x.min} to ${x.max}.`, series.line);
  const style = curveStyle(spec, index, series.style);
  return series.discrete ? stemCurve(series, label, lo, hi, context, style) : smoothCurve(series, label, lo, hi, context, style);
}
function seriesLabel(series) {
  if (series.caption) return series.caption;
  const expression = series.discrete ? prettyDiscrete(series.written) : pretty(series.written);
  return (series.label ? `${series.label} = ${expression}` : expression) + (series.domain ? ` (${series.domain.text})` : "");
}
function stemCurve(series, label, lo, hi, { spec, sx, sy }, style) {
  const f = compile(toKronecker(series.node));
  const first = Math.ceil(lo - 1e-9);
  const last = Math.floor(hi + 1e-9);
  if (last - first + 1 > MAX_STEMS) throw new LineError(`A discrete signal can have at most ${MAX_STEMS} stems; narrow the range with "x:".`, series.line);
  const stems = [];
  for (let n = first; n <= last; n++) {
    const point = { x: sx.to(n), y: sy.to(f({ ...spec.parameters, [spec.variable]: n })) };
    if (Number.isFinite(point.x) && Number.isFinite(point.y)) stems.push(point);
  }
  if (stems.length === 0) throw new LineError(`"${label}" has no real values for whole numbers between ${lo} and ${hi}.`, series.line);
  return { pieces: [], impulses: [], stems, label, markers: [], ...style };
}
function smoothCurve(series, label, lo, hi, { spec, sx, sy, x }, style) {
  const split = withLine2(series.line, () => splitImpulses(series.node));
  if (spec.yLog && split.impulses.length) throw new LineError("Impulses can't be drawn on a log y-axis.", series.line);
  const impulses = withLine2(series.line, () => placeImpulses(split.impulses, spec.variable, spec.parameters, lo, hi)).map((i) => ({ ...i, x: sx.to(i.x) }));
  const f = split.smooth ? compile(split.smooth) : () => NaN;
  const scope = { ...spec.parameters };
  const at = (u) => {
    scope[spec.variable] = sx.from(u);
    return f(scope);
  };
  const [ulo, uhi] = [sx.to(lo), sx.to(hi)];
  const raw = split.smooth ? sample(at, ulo, uhi) : [];
  const pieces = splitAt(raw.map((p) => p.map(([u, y]) => [u, sy.to(y)])));
  if (pieces.length === 0 && impulses.length === 0) {
    const what = split.smooth ? spec.yLog ? "has no positive values" : "has no real values" : "has no impulses";
    throw new LineError(`"${label}" ${what} between ${lo} and ${hi}.`, series.line);
  }
  const domain = series.domain && { ...series.domain, min: sx.to(series.domain.min), max: sx.to(series.domain.max) };
  const dots = raw.length ? [...endpointMarkers(domain, raw, { min: sx.to(x.min), max: sx.to(x.max) }), ...jumpDots(at, raw, ulo, uhi)] : [];
  const markers = [...dots, ...series.points.map((p) => ({ x: sx.to(p.x), y: p.y, open: false }))].map((m) => ({ ...m, y: sy.to(m.y) })).filter((m) => Number.isFinite(m.x) && Number.isFinite(m.y));
  return { pieces, impulses, label, markers, ...style };
}
function withLine2(line, fn) {
  try {
    return fn();
  } catch (e) {
    throw new LineError(e.message, line);
  }
}
function toKronecker(node) {
  switch (node.kind) {
    case "unary":
      return { ...node, arg: toKronecker(node.arg) };
    case "binary":
      return { ...node, left: toKronecker(node.left), right: toKronecker(node.right) };
    case "call":
      return { ...node, name: node.name === "dirac" ? "kronecker" : node.name, args: node.args.map(toKronecker) };
    default:
      return node;
  }
}
function endpointMarkers(d, pieces, x) {
  if (!d) return [];
  const markers = [];
  const tolerance = 1e-9 * (x.max - x.min);
  const first = pieces[0][0];
  const lastPiece = pieces[pieces.length - 1];
  const last = lastPiece[lastPiece.length - 1];
  if (Number.isFinite(d.min) && d.min >= x.min && Math.abs(first[0] - d.min) <= tolerance) {
    markers.push({ x: first[0], y: first[1], open: d.minOpen });
  }
  if (Number.isFinite(d.max) && d.max <= x.max && Math.abs(last[0] - d.max) <= tolerance) {
    markers.push({ x: last[0], y: last[1], open: d.maxOpen });
  }
  return markers;
}

// src/core/plot2d/plot2d.ts
function renderFlat(spec, source, options, problems) {
  const scales = { sx: spec.xLog ? LOG : LINEAR, sy: spec.yLog ? LOG : LINEAR };
  const paths = spec.paths.flatMap((path) => attemptLine(problems, () => [{ path, pieces: samplePath(path, spec) }]) ?? []);
  const shapes = shapesOf(spec, paths.flatMap((p) => p.pieces.flat()));
  const x = xRange(spec, shapes);
  const context = { spec, ...scales, x };
  const curves = [];
  const add2 = (draw2) => {
    const curve = attemptLine(problems, draw2);
    if (curve) curves.push(curve);
  };
  for (const series of spec.series) add2(() => seriesCurve(series, curves.length, context));
  for (const { path, pieces } of paths) add2(() => pathCurve(path, pieces, curves.length, context));
  const areas = spec.fills.flatMap((fill) => attemptLine(problems, () => shade(fill, spec, x, scales.sx, scales.sy)) ?? []);
  const annotations = spec.marks.map((m) => markAnnotation(m, context)).filter((a) => a !== null);
  const [xAxis, yAxis] = axisRanges(spec, x, scales, { curves, areas, annotations }, shapes);
  for (const implicit of spec.implicits) add2(() => implicitCurve(implicit, curves.length, context, xAxis, yAxis));
  const fields = [];
  for (const field of spec.fields) fields.push(...attemptLine(problems, () => fieldCurves(field, curves.length + fields.length, context, xAxis, yAxis)) ?? []);
  curves.unshift(...fields);
  if (curves.length + areas.length + annotations.length === 0) return null;
  return renderSvg(curves, {
    x: xAxis,
    y: yAxis,
    title: spec.title,
    xLabel: spec.xLabel ?? (spec.series.length || spec.fills.length || spec.implicits.length || spec.fields.length ? pretty({ kind: "variable", name: spec.variable }) : null),
    yLabel: spec.yLabel ?? (spec.fields.length && !spec.series.length ? pretty({ kind: "variable", name: spec.fields[0].variables[1] }) : spec.implicits.length && !spec.series.length ? "y" : null),
    grid: spec.grid,
    legend: spec.legend ?? true,
    id: hash(source),
    followSystemTheme: options.followSystemTheme ?? true
  }, { areas, annotations });
}
function shapesOf(spec, pathPoints) {
  const shapes = { xs: pathPoints.map(([x]) => x), ys: pathPoints.map(([, y]) => y) };
  if (spec.implicits.length && !spec.x && !spec.xLog) {
    const extent = implicitExtent(spec.implicits, spec);
    if (extent) {
      shapes.xs.push(...extent.xs);
      shapes.ys.push(...extent.ys);
    }
  }
  return shapes;
}
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

// src/core/math/roots.ts
var GRID = 60;
var NEWTON_STEPS = 50;
var sub2 = ([a, b], [c, d]) => [a - c, b - d];
var div2 = ([a, b], [c, d]) => {
  const m = c * c + d * d;
  return [(a * c + b * d) / m, (b * c - a * d) / m];
};
var size = ([a, b]) => Math.hypot(a, b);
function complexRoots(g, box) {
  const [r0, r12] = box.re;
  const [i0, i1] = box.im;
  const span = Math.max(r12 - r0, i1 - i0);
  const at = (i, j) => [r0 + (r12 - r0) * (i + 0.0137) / GRID, i0 + (i1 - i0) * (j + 0.0219) / GRID];
  const magnitude = Array.from({ length: GRID + 1 }, (_, i) => Array.from({ length: GRID + 1 }, (_2, j) => size(g(at(i, j)))));
  const roots = [];
  for (let i = 0; i <= GRID; i++) {
    for (let j = 0; j <= GRID; j++) {
      const m = magnitude[i][j];
      if (!Number.isFinite(m)) continue;
      let dip = true;
      for (let di = -1; di <= 1 && dip; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          const n = magnitude[i + di]?.[j + dj];
          if ((di || dj) && n !== void 0 && n < m) dip = false;
        }
      }
      if (!dip) continue;
      const root = newton(g, at(i, j), span);
      if (!root) continue;
      const inside = root[0] >= r0 - 1e-9 * span && root[0] <= r12 + 1e-9 * span && root[1] >= i0 - 1e-9 * span && root[1] <= i1 + 1e-9 * span;
      if (inside && !roots.some((r2) => size(sub2(r2, root)) < 1e-6 * span)) roots.push(root);
    }
  }
  return roots.map(([a, b]) => [tidy3(a, span), tidy3(b, span)]);
}
function newton(g, start, span) {
  let z = start;
  const h = 1e-7 * span;
  const isRoot = (gz) => Number.isFinite(gz[0]) && Number.isFinite(gz[1]) ? size(gz) < 1e-8 : size(g([z[0] + h, z[1]])) < 1e3 * h;
  for (let k = 0; k < NEWTON_STEPS; k++) {
    const gz = g(z);
    if (!Number.isFinite(gz[0]) || !Number.isFinite(gz[1])) return k > 0 && isRoot(gz) ? z : null;
    if (size(gz) < 1e-10) return z;
    const slope = div2(sub2(g([z[0] + h, z[1]]), gz), [h, 0]);
    const step = div2(gz, slope);
    if (!Number.isFinite(step[0]) || !Number.isFinite(step[1])) return null;
    z = sub2(z, step);
    if (size(step) < 1e-12 * span) break;
  }
  return isRoot(g(z)) ? z : null;
}
function tidy3(v, span) {
  const rounded = Number(v.toPrecision(9));
  return Math.abs(rounded) < 1e-9 * span ? 0 : rounded;
}

// src/core/math/poles.ts
function polesAndZeros(transfer, parameters, names, re, im) {
  const h = compileComplex(transfer);
  const H = ([a, b]) => h({ ...parameters, [names[0]]: a, [names[1]]: b });
  const inverse = (z) => {
    const [a, b] = H(z);
    const m = a * a + b * b;
    return [a / m, -b / m];
  };
  return { zeros: complexRoots(H, { re, im }), poles: complexRoots(inverse, { re, im }) };
}

// src/core/plot2d/splane.ts
function poleZeroMarks(series, spec, x, y) {
  if (!series.transfer) return [];
  const { poles, zeros } = polesAndZeros(series.transfer, spec.parameters, [spec.variable, spec.variable2], [x.min, x.max], [y.min, y.max]);
  const mark = (kind, [re, im]) => ({
    kind,
    x: re,
    y: im,
    text: null,
    open: kind === "point",
    position: null,
    color: null,
    width: 2,
    dash: "solid"
  });
  return [...poles.map((p) => mark("cross", p)), ...zeros.map((z) => mark("point", z))];
}

// src/core/plot2d/contour-map.ts
var CELLS = 120;
function renderContourMap(spec, source, options, problems) {
  const x = spec.x ?? DEFAULT_X;
  const y = spec.y ?? DEFAULT_X;
  const n = spec.resolution ?? CELLS;
  const grids = spec.series.flatMap((series) => attemptLine(problems, () => [{ series, ...surfaceGrid(series, spec, x, y, n) }]) ?? []);
  if (grids.length === 0) return null;
  const values = grids.flatMap((g) => g.grid.values.flat().filter(Number.isFinite));
  const z = spec.z ?? autoRange(values);
  const levels = contourLevels(z.min, z.max, spec.levels);
  const single = grids.length === 1;
  const curves = [];
  const annotations = [];
  grids.forEach(({ series, grid, f }, k) => {
    const own = curveStyle(spec, k, series.style);
    curves.push({ pieces: [], impulses: [], label: seriesLabel(series), markers: [], ...own, color: single && !series.style?.color ? heightTheme(0.5, spec.gradient, spec.exactColors) : own.color });
    for (const level of levels) {
      const pieces = contour(grid, level, f);
      if (pieces.length === 0) continue;
      const color2 = single && !series.style?.color ? heightTheme((level - z.min) / (z.max - z.min), spec.gradient, spec.exactColors) : own.color;
      curves.push({ pieces, impulses: [], label: String(level), markers: [], color: color2, width: series.style?.width ?? 1.5, dash: own.dash, inLegend: false });
      annotations.push(levelLabel(pieces, level, color2));
    }
    annotations.push(...poleZeroMarks(series, spec, x, y));
  });
  return renderSvg(curves, {
    x: { ...x, log: false },
    y: { ...y, log: false },
    title: spec.title,
    xLabel: spec.xLabel ?? pretty({ kind: "variable", name: spec.variable }),
    yLabel: spec.yLabel ?? (spec.variable2 ? pretty({ kind: "variable", name: spec.variable2 }) : "y"),
    grid: spec.grid,
    legend: spec.legend ?? true,
    id: hash(source),
    followSystemTheme: options.followSystemTheme ?? true
  }, { areas: [], annotations });
}
function surfaceGrid(series, spec, x, y, n) {
  const g = compile(series.node);
  const scope = { ...spec.parameters };
  const inside = (v, d) => !d || (d.minOpen ? v > d.min : v >= d.min) && (d.maxOpen ? v < d.max : v <= d.max);
  const f = (a, b) => {
    if (!inside(a, series.domain) || !inside(b, series.domain2)) return NaN;
    scope[spec.variable] = a;
    scope[spec.variable2] = b;
    return g(scope);
  };
  const grid = sampleGrid(f, steps(x.min, x.max, n), steps(y.min, y.max, Math.round(n * 0.7)));
  if (!grid.values.some((row) => row.some(Number.isFinite))) throw new LineError(`"${seriesLabel(series)}" has no real values in the plotted range.`, series.line);
  return { grid, f };
}
function levelLabel(pieces, level, color2) {
  const longest = pieces.reduce((a, b) => b.length > a.length ? b : a);
  const [x, y] = longest[Math.floor(longest.length / 2)];
  const text = String(Number(level.toPrecision(4))).replace("-", "\u2212");
  return { kind: "label", x, y, text, open: false, position: null, color: color2, width: 1, dash: "solid" };
}

// src/core/plot3d/camera.ts
var BOX_HEIGHT = 0.7;
function makeCamera(box, view, area) {
  const A = view.azimuth * Math.PI / 180;
  const E = view.elevation * Math.PI / 180;
  const [cosA, sinA, cosE, sinE] = [Math.cos(A), Math.sin(A), Math.cos(E), Math.sin(E)];
  const project = ([X, Y, Z]) => {
    const x1 = X * cosA - Y * sinA;
    const y1 = X * sinA + Y * cosA;
    return { u: x1, v: y1 * sinE + Z * cosE, depth: y1 * cosE - Z * sinE };
  };
  const h = BOX_HEIGHT / 2;
  const corners = [];
  for (const X of [-0.5, 0.5]) for (const Y of [-0.5, 0.5]) for (const Z of [-h, h]) corners.push([X, Y, Z]);
  const projected = corners.map(project);
  const [uMin, uMax] = [Math.min(...projected.map((p) => p.u)), Math.max(...projected.map((p) => p.u))];
  const [vMin, vMax] = [Math.min(...projected.map((p) => p.v)), Math.max(...projected.map((p) => p.v))];
  const scale = Math.min((area.x1 - area.x0) / (uMax - uMin), (area.y1 - area.y0) / (vMax - vMin));
  const cx = (area.x0 + area.x1) / 2;
  const cy = (area.y0 + area.y1) / 2;
  return {
    box,
    toBox: ([x, y, z]) => [
      (x - box.x.min) / (box.x.max - box.x.min) - 0.5,
      (y - box.y.min) / (box.y.max - box.y.min) - 0.5,
      ((z - box.z.min) / (box.z.max - box.z.min) - 0.5) * BOX_HEIGHT
    ],
    screen: (p) => {
      const q = project(p);
      return { x: cx + (q.u - (uMin + uMax) / 2) * scale, y: cy - (q.v - (vMin + vMax) / 2) * scale, depth: q.depth };
    },
    fromBelow: E < 0,
    // The direction depth grows along, from project above.
    away: [sinA * cosE, cosA * cosE, -sinE]
  };
}

// src/core/plot3d/clip.ts
function clipPolygon(polygon, value) {
  const values = polygon.map(value);
  const out = [];
  polygon.forEach((p, k) => {
    const next = (k + 1) % polygon.length;
    const [a, b] = [values[k], values[next]];
    if (a >= 0) out.push(p);
    if (a >= 0 !== b >= 0) {
      const q = polygon[next];
      const t = a / (a - b);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
    }
  });
  return out;
}
function walls(box) {
  return [
    (p) => p[0] - box.x.min,
    (p) => box.x.max - p[0],
    (p) => p[1] - box.y.min,
    (p) => box.y.max - p[1],
    (p) => p[2] - box.z.min,
    (p) => box.z.max - p[2]
  ];
}
function clipToBox(polygon, box) {
  return walls(box).reduce((p, wall) => p.length >= 3 ? clipPolygon(p, wall) : p, polygon);
}
function clipSegment(a, b, box) {
  let [t0, t1] = [0, 1];
  for (const wall of walls(box)) {
    const [va, vb] = [wall(a), wall(b)];
    if (va < 0 && vb < 0) return null;
    if (va < 0) t0 = Math.max(t0, va / (va - vb));
    if (vb < 0) t1 = Math.min(t1, va / (va - vb));
  }
  if (t0 >= t1) return null;
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return [at(t0), at(t1)];
}

// src/core/plot3d/vec.ts
var dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function normalize(v) {
  const len = Math.hypot(...v) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}
function faceNormal(points) {
  const n = [0, 0, 0];
  points.forEach((p, k) => {
    const q = points[(k + 1) % points.length];
    n[0] += (p[1] - q[1]) * (p[2] + q[2]);
    n[1] += (p[2] - q[2]) * (p[0] + q[0]);
    n[2] += (p[0] - q[0]) * (p[1] + q[1]);
  });
  return normalize(n);
}

// src/core/plot3d/fields.ts
var SIDE = 7;
var HEAD_SHARE = 0.35;
var HEAD_MAX = 0.045;
function sampleField(field, spec, box) {
  const n = spec.density ?? SIDE;
  const arrows = sampleArrows(field, spec, [box.x, box.y, box.z], [n, n, n], spec.arrows, true);
  if (arrows.length === 0) throw new LineError(`"${fieldLabel(field)}" has no real, nonzero values in the plotted range.`, field.line);
  return arrows;
}
function fieldPrimitives(arrows, color2, width, camera) {
  const out = [];
  for (const arrow of arrows) {
    const seg = clipSegment(arrow.from, arrow.to, camera.box);
    if (!seg) continue;
    const [tail, tip] = seg.map(camera.toBox);
    const along2 = [tip[0] - tail[0], tip[1] - tail[1], tip[2] - tail[2]];
    const length = Math.hypot(...along2);
    if (length < 1e-4) continue;
    const { light: fill, dark } = color2(arrow.size);
    const whole = seg[1].every((v, k) => Math.abs(v - arrow.to[k]) < 1e-9);
    const head = whole ? Math.min(HEAD_SHARE * length, HEAD_MAX) : 0;
    const unit = along2.map((v) => v / length);
    const neck = [tip[0] - unit[0] * head, tip[1] - unit[1] * head, tip[2] - unit[2] * head];
    out.push({ kind: "line", points: [tail, neck], color: fill, dark, width });
    if (!head) continue;
    const side = cross(unit, camera.away);
    const across = Math.hypot(...side) < 1e-6 ? normalize(cross(unit, [0, 0, 1])) : normalize(side);
    const half = 0.45 * head;
    out.push({
      kind: "face",
      points: [tip, neck.map((v, k) => v + across[k] * half), neck.map((v, k) => v - across[k] * half)],
      fill,
      dark
    });
  }
  return out;
}
var cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// src/core/plot3d/floor.ts
function floorContours(meshes, levels, camera, gradient) {
  const { z } = camera.box;
  const floor = camera.fromBelow ? z.max : z.min;
  const out = [];
  for (const mesh of meshes) {
    for (const level of contourLevels(z.min, z.max, levels)) {
      const { light: color2, dark } = heightShade((level - z.min) / (z.max - z.min), gradient);
      for (const line of contour({ xs: mesh.xs, ys: mesh.ys, values: mesh.zs }, level, mesh.f)) {
        for (let i = 1; i < line.length; i++) {
          const seg = clipSegment([line[i - 1][0], line[i - 1][1], floor], [line[i][0], line[i][1], floor], camera.box);
          if (seg) out.push({ kind: "line", points: [camera.toBox(seg[0]), camera.toBox(seg[1])], color: color2, dark, width: 1.2 });
        }
      }
    }
  }
  return out;
}

// src/core/plot3d/shading.ts
var LIGHT = normalize([-0.45, -0.55, 0.7]);
function shadedFace(polygon, color2, camera, gradient) {
  const points = polygon.map(camera.toBox);
  const shade2 = 0.6 + 0.4 * Math.abs(dot(faceNormal(points), LIGHT));
  const { z } = camera.box;
  const t = (polygon.reduce((sum, p) => sum + p[2], 0) / polygon.length - z.min) / (z.max - z.min);
  const shaded = (rgb2) => toHex(rgb2.map((c) => c * shade2));
  if (color2) return { kind: "face", points, fill: shaded(hexToRgb(color2)) };
  const dark = heightDarkRgb(t, gradient);
  return { kind: "face", points, fill: shaded(heightRgb(t, gradient)), dark: dark && shaded(dark) };
}

// src/core/plot3d/mesh.ts
var MAX_SPLITS = 2;
var STEEP = 0.25;
function surfaceFaces(mesh, camera, gradient) {
  const faces = [];
  const z = camera.box.z;
  const { xs, ys, zs, f } = mesh;
  const at = (x, y) => clean(f(x, y), z);
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let j = 0; j + 1 < ys.length; j++) {
      const corners = [clean(zs[i][j], z), clean(zs[i + 1][j], z), clean(zs[i + 1][j + 1], z), clean(zs[i][j + 1], z)];
      cell(xs[i], xs[i + 1], ys[j], ys[j + 1], corners, 0);
    }
  }
  return faces;
  function cell(x0, x1, y0, y1, corners, splits) {
    const quad = [[x0, y0, corners[0]], [x1, y0, corners[1]], [x1, y1, corners[2]], [x0, y1, corners[3]]];
    const finite = corners.every(Number.isFinite);
    const steep = finite && Math.max(...corners) - Math.min(...corners) > STEEP * (z.max - z.min) && corners.some((c) => c >= z.min && c <= z.max);
    if (splits < MAX_SPLITS && (steep || !finite)) {
      const [xm, ym] = [(x0 + x1) / 2, (y0 + y1) / 2];
      const [bottom, right, top, left, middle] = [at(xm, y0), at(x1, ym), at(xm, y1), at(x0, ym), at(xm, ym)];
      cell(x0, xm, y0, ym, [corners[0], bottom, middle, left], splits + 1);
      cell(xm, x1, y0, ym, [bottom, corners[1], right, middle], splits + 1);
      cell(xm, x1, ym, y1, [middle, right, corners[2], top], splits + 1);
      cell(x0, xm, ym, y1, [left, middle, top, corners[3]], splits + 1);
      return;
    }
    const halfway = (p, q) => f((quad[p][0] + quad[q][0]) / 2, (quad[p][1] + quad[q][1]) / 2);
    const usable = (part) => {
      const heights = part.map((k) => quad[k][2]);
      if (!heights.every(Number.isFinite) || spansBox(heights, z)) return false;
      return part.every((k, n) => {
        const next = part[(n + 1) % part.length];
        return !crossesPole(quad[k][2], quad[next][2], halfway(k, next), z);
      });
    };
    if (usable([0, 1, 2, 3])) return emit(quad);
    const diagonals = [[0, 2], [1, 3]].map(([a2, b2]) => ({ a: a2, b: b2, gap: Math.abs(quad[a2][2] - quad[b2][2]) }));
    const { a, b } = diagonals.sort((p, q) => (Number.isFinite(p.gap) ? p.gap : Infinity) - (Number.isFinite(q.gap) ? q.gap : Infinity))[0];
    for (const k of [0, 1, 2, 3].filter((k2) => k2 !== a && k2 !== b)) {
      if (usable([a, k, b])) emit([quad[a], quad[k], quad[b]]);
    }
  }
  function emit(polygon) {
    let pieces = [polygon];
    for (const other of mesh.others) {
      const gap = (p) => p[2] - other(p[0], p[1]);
      pieces = pieces.flatMap((piece) => {
        const gaps = piece.map(gap);
        if (!gaps.every(Number.isFinite) || gaps.every((g) => g >= 0) || gaps.every((g) => g <= 0)) return [piece];
        return [clipPolygon(piece, gap), clipPolygon(piece, (p) => -gap(p))].filter((p) => p.length >= 3);
      });
    }
    for (const piece of pieces) {
      const inside = clipToBox(piece, camera.box);
      if (inside.length >= 3) faces.push(shadedFace(inside, mesh.color, camera, gradient));
    }
  }
}
function clean(z, range) {
  return Math.abs(z - (range.min + range.max) / 2) > 1e6 * (range.max - range.min) ? NaN : z;
}
function spansBox(z, range) {
  return Math.min(...z) < range.min && Math.max(...z) > range.max;
}
function crossesPole(a, b, half, range) {
  if (half === Infinity || half === -Infinity) return true;
  if (!Number.isFinite(half)) return false;
  const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
  const slack = 0.1 * (range.max - range.min);
  return half < lo - slack && hi > range.max || half > hi + slack && lo < range.min;
}

// src/core/plot3d/parametric.ts
var CURVE_SAMPLES = 1200;
var SURFACE_CELLS = 40;
function sampleParametric(path, spec) {
  const coords = path.coords.map(compile);
  const scope = { ...spec.parameters };
  const point = () => coords.map((c) => c(scope));
  const finite = (p) => p.every(Number.isFinite);
  const along2 = (k, i, n2) => path.domains[k].min + (path.domains[k].max - path.domains[k].min) * i / n2;
  if (path.parameters.length === 1) {
    const pieces = [[]];
    for (let i = 0; i <= CURVE_SAMPLES; i++) {
      scope[path.parameters[0]] = along2(0, i, CURVE_SAMPLES);
      const p = point();
      if (finite(p)) pieces[pieces.length - 1].push(p);
      else if (pieces[pieces.length - 1].length) pieces.push([]);
    }
    const drawn = pieces.filter((p) => p.length > 1);
    if (drawn.length === 0) throw new LineError("The curve has no real values along its range.", path.line);
    return { kind: "curve", pieces: drawn };
  }
  const n = spec.resolution ?? SURFACE_CELLS;
  const grid = Array.from(
    { length: n + 1 },
    (_, i) => Array.from({ length: n + 1 }, (_2, j) => {
      scope[path.parameters[0]] = along2(0, i, n);
      scope[path.parameters[1]] = along2(1, j, n);
      return point();
    })
  );
  if (!grid.some((row) => row.some(finite))) throw new LineError("The surface has no real values along its ranges.", path.line);
  return { kind: "surface", grid };
}
function pointsOf(sampled) {
  return (sampled.kind === "curve" ? sampled.pieces.flat() : sampled.grid.flat()).filter((p) => p.every(Number.isFinite));
}
function parametricPrimitives(sampled, color2, width, camera, gradient) {
  const out = [];
  if (sampled.kind === "curve") {
    for (const piece of sampled.pieces) {
      for (let i = 1; i < piece.length; i++) {
        const seg = clipSegment(piece[i - 1], piece[i], camera.box);
        if (seg) out.push({ kind: "line", points: [camera.toBox(seg[0]), camera.toBox(seg[1])], color: color2 ?? "currentColor", width });
      }
    }
    return out;
  }
  const { grid } = sampled;
  for (let i = 0; i + 1 < grid.length; i++) {
    for (let j = 0; j + 1 < grid[i].length; j++) {
      const quad = [grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], grid[i][j + 1]];
      if (!quad.every((p) => p.every(Number.isFinite))) continue;
      const inside = clipToBox(quad, camera.box);
      if (inside.length >= 3) out.push(shadedFace(inside, color2, camera, gradient));
    }
  }
  return out;
}

// src/core/plot3d/splane.ts
var AXIS_SAMPLES = 400;
function splanePrimitives(series, spec, camera) {
  if (!series.transfer) return [];
  const { x, y, z } = camera.box;
  const floor = camera.fromBelow ? z.max : z.min;
  const roof = camera.fromBelow ? z.min : z.max;
  const out = [];
  const { poles, zeros } = polesAndZeros(series.transfer, spec.parameters, [spec.variable, spec.variable2], [x.min, x.max], [y.min, y.max]);
  for (const [re, im] of poles) {
    out.push({ kind: "marker", at: camera.toBox([re, im, floor]), shape: "cross", color: "currentColor" });
    out.push({ kind: "line", points: [camera.toBox([re, im, floor]), camera.toBox([re, im, roof])], color: "currentColor", width: 1, dashed: true });
  }
  for (const [re, im] of zeros) out.push({ kind: "marker", at: camera.toBox([re, im, floor]), shape: "ring", color: "currentColor" });
  if (x.min <= 0 && x.max >= 0) {
    const f = compile(series.node);
    const scope = { ...spec.parameters, [spec.variable]: 0 };
    const points = Array.from({ length: AXIS_SAMPLES + 1 }, (_, i) => {
      const w = y.min + (y.max - y.min) * i / AXIS_SAMPLES;
      scope[spec.variable2] = w;
      return [0, w, f(scope)];
    });
    for (let i = 1; i < points.length; i++) {
      if (!points[i - 1].every(Number.isFinite) || !points[i].every(Number.isFinite)) continue;
      const seg = clipSegment(points[i - 1], points[i], camera.box);
      if (seg) out.push({ kind: "line", points: [camera.toBox(seg[0]), camera.toBox(seg[1])], color: "currentColor", width: 2.5, lift: true });
    }
  }
  return out;
}

// src/core/plot3d/box.ts
function sides(camera) {
  const h = BOX_HEIGHT / 2;
  const farther = (a, b) => camera.screen(a).depth > camera.screen(b).depth ? a : b;
  const xb = farther([-0.5, 0, 0], [0.5, 0, 0])[0];
  const yb = farther([0, -0.5, 0], [0, 0.5, 0])[1];
  const zb = camera.fromBelow ? h : -h;
  return { h, xb, yb, zb, xf: -xb, yf: -yb };
}
function boxTicks(camera) {
  const { x, y, z } = camera.box;
  return {
    x: ticks(x.min, x.max, 5, x.piTicks),
    y: ticks(y.min, y.max, 5, y.piTicks),
    z: ticks(z.min, z.max, 5, z.piTicks),
    bx: (t) => camera.toBox([t.value, y.min, z.min])[0],
    by: (t) => camera.toBox([x.min, t.value, z.min])[1],
    bz: (t) => camera.toBox([x.min, y.min, t.value])[2]
  };
}
function walls2(camera, grid) {
  const { h, xb, yb, zb } = sides(camera);
  const t = boxTicks(camera);
  const pt = (p) => {
    const s = camera.screen(p);
    return `${r(s.x)} ${r(s.y)}`;
  };
  const line = (a, b) => `M${pt(a)}L${pt(b)}`;
  const panes = [
    [[-0.5, -0.5, zb], [0.5, -0.5, zb], [0.5, 0.5, zb], [-0.5, 0.5, zb]],
    [[xb, -0.5, -h], [xb, 0.5, -h], [xb, 0.5, h], [xb, -0.5, h]],
    [[-0.5, yb, -h], [0.5, yb, -h], [0.5, yb, h], [-0.5, yb, h]]
  ];
  const outline = panes.map((pane) => `M${pane.map(pt).join("L")}Z`).join("");
  let out = `<path d="${outline}" fill="currentColor" fill-opacity="0.03" stroke="currentColor" stroke-opacity="0.35"/>`;
  if (grid) {
    const lines = [
      ...t.x.map((k) => line([t.bx(k), -0.5, zb], [t.bx(k), 0.5, zb]) + line([t.bx(k), yb, -h], [t.bx(k), yb, h])),
      ...t.y.map((k) => line([-0.5, t.by(k), zb], [0.5, t.by(k), zb]) + line([xb, t.by(k), -h], [xb, t.by(k), h])),
      ...t.z.map((k) => line([xb, -0.5, t.bz(k)], [xb, 0.5, t.bz(k)]) + line([-0.5, yb, t.bz(k)], [0.5, yb, t.bz(k)]))
    ];
    out += `<path d="${lines.join("")}" fill="none" stroke="currentColor" stroke-opacity="0.12"/>`;
  }
  return out;
}
function axes(camera, labels2) {
  const { xb, yb, zb, xf, yf } = sides(camera);
  const t = boxTicks(camera);
  const corner = [
    [xb, yf],
    [xf, yb]
  ].sort((a, b) => camera.screen([a[0], a[1], 0]).x - camera.screen([b[0], b[1], 0]).x)[0];
  return [
    axis(t.x, (k) => [t.bx(k), yf, zb], [0, yf, 0], labels2.x, camera),
    axis(t.y, (k) => [xf, t.by(k), zb], [xf, 0, 0], labels2.y, camera),
    axis(t.z, (k) => [corner[0], corner[1], t.bz(k)], [corner[0], corner[1], 0], labels2.z, camera)
  ].join("");
}
function axis(axisTicks, at, outward, title, camera) {
  const o = camera.screen([0, 0, 0]);
  const w = camera.screen(outward);
  const len = Math.hypot(w.x - o.x, w.y - o.y) || 1;
  const [dx, dy] = [(w.x - o.x) / len, (w.y - o.y) / len];
  const anchor = dx > 0.35 ? "start" : dx < -0.35 ? "end" : "middle";
  const marks = [];
  const labels2 = [];
  for (const t of axisTicks) {
    const p = camera.screen(at(t));
    marks.push(`M${r(p.x)} ${r(p.y)}l${r(dx * TICK)} ${r(dy * TICK)}`);
    labels2.push(`<text x="${r(p.x + dx * 10)}" y="${r(p.y + dy * 10 + FONT * 0.35 + Math.max(0, dy) * 4)}" text-anchor="${anchor}">${esc(t.label)}</text>`);
  }
  let out = `<path d="${marks.join("")}" stroke="currentColor" stroke-opacity="0.8"/><g fill="currentColor" fill-opacity="0.85">${labels2.join("")}</g>`;
  if (title) {
    const first = camera.screen(at(axisTicks[0]));
    const last = camera.screen(at(axisTicks[axisTicks.length - 1]));
    const widest = Math.max(...axisTicks.map((t) => t.label.length)) * FONT * 0.6;
    const away = anchor === "middle" ? 38 : Math.max(38, widest + 20);
    const mx = (first.x + last.x) / 2 + dx * away;
    const my = (first.y + last.y) / 2 + dy * away + FONT * 0.35;
    out += `<text x="${r(mx)}" y="${r(my)}" text-anchor="${anchor}" fill="currentColor"${italic(title)}>${richText(title, FONT).svg}</text>`;
  }
  return out;
}

// src/core/plot3d/legend.ts
var ROW = FONT * 1.45;
function legend2(entries, top) {
  const rows = entries.map((e, i) => {
    const y = top + ROW * (i + 0.5);
    const dark = (cls) => e.dark ? ` class="${cls}" style="--qp-f:${e.dark};--qp-s:${e.dark}"` : "";
    const key = e.arrow ? `<path d="M16 ${r(y)}h11" stroke="${e.color}" stroke-width="2"${dark("qp-dks")}/><path d="M34 ${r(y)}l-8 -4.5v9z" fill="${e.color}"${dark("qp-dkf")}/>` : e.line ? `<path d="M16 ${r(y)}h18" stroke="${e.color}" stroke-width="2.5" stroke-linecap="round"${dark("qp-dks")}/>` : `<rect x="16" y="${r(y - 5)}" width="18" height="10" rx="2" fill="${e.color}"${dark("qp-dkf")}/>`;
    return `${key}<text x="42" y="${r(y + FONT * 0.35)}" fill="currentColor">${richText(e.label, FONT).svg}</text>`;
  });
  return `<g class="quick-plot-legend">${rows.join("")}</g>`;
}

// src/core/plot3d/scene.ts
var DARK_CSS = ".theme-dark .qp-dkf,[saved-theme=dark] .qp-dkf{fill:var(--qp-f);stroke:var(--qp-s)}.theme-dark .qp-dks,[saved-theme=dark] .qp-dks{stroke:var(--qp-s)}";
var LIFT = 0.02;
function paint(primitives, camera) {
  const placed = primitives.map((p) => {
    const points = (p.kind === "marker" ? [p.at] : p.points).map(camera.screen);
    const mean = points.reduce((sum, q) => sum + q.depth, 0) / points.length;
    const depth = p.kind === "marker" ? -Infinity : mean - (p.kind === "line" && p.lift ? LIFT : 0);
    return { p, points, depth };
  });
  placed.sort((a, b) => b.depth - a.depth);
  const faces = primitives.filter((p) => p.kind === "face").length;
  const parts = placed.map(({ p, points }) => {
    const at = (q) => `${r1(q.x)} ${r1(q.y)}`;
    if (p.kind === "face") {
      const dark = p.dark ? ` class="qp-dkf" style="--qp-f:${p.dark};--qp-s:${darker(p.dark)}"` : "";
      return `<path d="M${points.map(at).join("L")}Z" fill="${p.fill}" stroke="${darker(p.fill)}"${dark}/>`;
    }
    if (p.kind === "line") {
      const dash = p.dashed ? ` stroke-dasharray="${r(2 * p.width + 2)} ${r(2 * p.width + 2)}"` : "";
      return `<path d="M${points.map(at).join("L")}" fill="none" stroke="${p.color}" stroke-width="${p.width}" stroke-linecap="round"${dash}${p.dark ? ` class="qp-dks" style="--qp-s:${p.dark}"` : ""}/>`;
    }
    const { x, y } = points[0];
    if (p.shape === "cross") {
      const d = `M${r(x - 6)} ${r(y - 6)}L${r(x + 6)} ${r(y + 6)}M${r(x - 6)} ${r(y + 6)}L${r(x + 6)} ${r(y - 6)}`;
      return `<path d="${d}" style="stroke: ${BACKGROUND}" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="${p.color}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    return `<circle cx="${r(x)}" cy="${r(y)}" r="4.5" stroke="${p.color}" stroke-width="2" style="fill: ${BACKGROUND}"/>`;
  });
  return `<g stroke-width="${faces > 4e3 ? 0.3 : 0.5}" stroke-linejoin="round">${parts.join("")}</g>`;
}
var r1 = (n) => Math.round(n * 10) / 10;
var darker = (hex) => toHex(hexToRgb(hex).map((c) => c * 0.82));

// src/core/plot3d/svg3d.ts
var DEFAULT_VIEW = { elevation: 28, azimuth: -55 };
var WIDTH2 = 640;
var HEIGHT2 = 520;
function cameraFor(frame) {
  const top = (frame.title ? FONT * 2.6 : 16) + frame.entries.length * ROW + 18;
  return makeCamera(frame.box, frame.view, { x0: 70, x1: WIDTH2 - 70, y0: top, y1: HEIGHT2 - 56 });
}
function renderSpaceSvg(frame, camera, primitives) {
  const label = frame.title ? richText(frame.title, FONT).plain : frame.entries.map((e) => richText(e.label, FONT).plain).join("; ");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH2} ${HEIGHT2}" width="${WIDTH2}" height="${HEIGHT2}" role="img" aria-label="${esc(label)}" class="quick-plot-svg" font-size="${FONT}">`,
    primitives.some((p) => p.kind !== "marker" && p.dark) || frame.entries.some((e) => e.dark) ? `<style>${DARK_CSS}</style>` : "",
    frame.title ? `<text x="${WIDTH2 / 2}" y="${r(FONT * 1.4)}" text-anchor="middle" font-size="${FONT * 1.15}" fill="currentColor">${richText(frame.title, FONT * 1.15).svg}</text>` : "",
    walls2(camera, frame.grid),
    paint(primitives, camera),
    axes(camera, frame.labels),
    frame.entries.length ? legend2(frame.entries, frame.title ? FONT * 2.6 : 16) : "",
    `</svg>`
  ].join("");
}

// src/core/plot3d/plot3d.ts
var GRID2 = 41;
var FIELD_WIDTH = 1.5;
function renderSpace(spec, problems) {
  const objects = spec.paths3d.flatMap((path) => attemptLine(problems, () => [{ path, sampled: sampleParametric(path, spec) }]) ?? []);
  const points = objects.flatMap((o) => pointsOf(o.sampled));
  const x = spec.x ?? xyRange(spec.series.map((s) => s.domain), points.map((p) => p[0]));
  const y = spec.y ?? xyRange(spec.series.map((s) => s.domain2), points.map((p) => p[1]));
  const surfaces = spec.series.flatMap((series) => attemptLine(problems, () => [{ series, mesh: sampleSurface(series, spec, x, y) }]) ?? []);
  if (surfaces.length + objects.length + spec.fields.length === 0) return null;
  const heights = [...surfaces.flatMap((s) => s.mesh.zs.flat()), ...points.map((p) => p[2])].filter(Number.isFinite);
  let box = { x, y, z: spec.z ?? (heights.length ? autoRange(heights) : DEFAULT_X) };
  const fieldZ = { ...DEFAULT_X, min: DEFAULT_X.min * BOX_HEIGHT, max: DEFAULT_X.max * BOX_HEIGHT };
  if (surfaces.length === 0 && !spec.x && !spec.y && !spec.z) box = equalUnits({ x, y, z: points.length ? fit(points.map((p) => p[2])) : fieldZ });
  const many = surfaces.length + objects.filter((o) => o.sampled.kind === "surface").length > 1;
  const surfaceColor = (index, own) => own?.color || spec.colors || many ? themeColors(colorFor(spec, index, own?.color), spec.exactColors).light : null;
  surfaces.forEach(({ series, mesh }, k) => {
    mesh.color = surfaceColor(k, series.style);
    mesh.others = surfaces.filter((_, j) => j !== k).map((s) => s.mesh.f);
  });
  const frame = {
    box,
    title: spec.title,
    labels: labels(spec, surfaces.map((s) => s.series)),
    grid: spec.grid,
    entries: [],
    view: spec.view ?? DEFAULT_VIEW
  };
  const entries = [];
  const entryColor = (own) => {
    const { light, dark } = own ? { light: own, dark: null } : heightShade(0.5, spec.gradient);
    return { color: light, dark };
  };
  surfaces.forEach(({ series, mesh }) => entries.push({ label: surfaceLabel(series), ...entryColor(mesh.color), line: false }));
  objects.forEach(({ path, sampled }, k) => {
    const index = surfaces.length + k;
    const color2 = sampled.kind === "curve" ? themeColors(colorFor(spec, index, path.style?.color), spec.exactColors).light : surfaceColor(index, path.style);
    entries.push({ label: objectLabel(path), ...entryColor(color2), line: sampled.kind === "curve" });
  });
  const fields = spec.fields.flatMap((field) => attemptLine(problems, () => [{ field, arrows: sampleField(field, spec, box) }]) ?? []);
  const fieldColor = (index, field) => themeColors(colorFor(spec, index, field.style?.color), spec.exactColors).light;
  fields.forEach(({ field }, k) => {
    const own = colouredBySize(field, spec) ? null : fieldColor(surfaces.length + objects.length + k, field);
    entries.push({ label: fieldLabel(field), ...entryColor(own), line: true, arrow: true });
  });
  if (surfaces.length + objects.length + fields.length === 0) return null;
  if (surfaces.some((s) => s.series.transfer) && x.min <= 0 && x.max >= 0) entries.push({ label: "j\u03C9-axis: |H(j\u03C9)|", color: "currentColor", line: true });
  if (spec.legend ?? true) frame.entries = entries;
  const camera = cameraFor(frame);
  const primitives = [];
  for (const { mesh } of surfaces) primitives.push(...surfaceFaces(mesh, camera, spec.gradient));
  objects.forEach(({ path, sampled }, k) => {
    const entry = entries[surfaces.length + k];
    primitives.push(...parametricPrimitives(sampled, sampled.kind === "curve" ? entry.color : surfaceColor(surfaces.length + k, path.style), path.style?.width ?? spec.thickness ?? DEFAULT_WIDTH, camera, spec.gradient));
  });
  fields.forEach(({ field, arrows }, k) => {
    const own = fieldColor(surfaces.length + objects.length + k, field);
    const color2 = colouredBySize(field, spec) ? (t) => heightShade(t, spec.gradient) : () => ({ light: own, dark: null });
    primitives.push(...fieldPrimitives(arrows, color2, field.style?.width ?? spec.thickness ?? FIELD_WIDTH, camera));
  });
  if (spec.contour === "floor") primitives.push(...floorContours(surfaces.map((s) => s.mesh), spec.levels, camera, spec.gradient));
  for (const { series } of surfaces) primitives.push(...splanePrimitives(series, spec, camera));
  return renderSpaceSvg(frame, camera, primitives);
}
function sampleSurface(series, spec, x, y) {
  const label = surfaceLabel(series);
  if (hasImpulse(series.node)) throw new LineError("Impulses can only be drawn in 2D plots.", series.line);
  const [x0, x1] = [Math.max(x.min, series.domain?.min ?? -Infinity), Math.min(x.max, series.domain?.max ?? Infinity)];
  const [y0, y1] = [Math.max(y.min, series.domain2?.min ?? -Infinity), Math.min(y.max, series.domain2?.max ?? Infinity)];
  if (!(x1 > x0 && y1 > y0)) {
    const [axis2, name] = x1 > x0 ? [y, "y"] : [x, "x"];
    throw new LineError(`"${label}" lies outside the plotted range, ${name}: ${axis2.min} to ${axis2.max}.`, series.line);
  }
  const n = spec.resolution ?? GRID2;
  const steps2 = (min, max) => Array.from({ length: n + 1 }, (_, i) => min + (max - min) * i / n);
  const g = compile(series.node);
  const scope = { ...spec.parameters };
  const f = (a, b) => {
    scope[spec.variable] = a;
    scope[spec.variable2] = b;
    return g(scope);
  };
  const xs = steps2(x0, x1);
  const ys = steps2(y0, y1);
  const zs = xs.map((a) => ys.map((b) => f(a, b)));
  if (!zs.some((row) => row.some(Number.isFinite))) throw new LineError(`"${label}" has no real values in the plotted range.`, series.line);
  return { f, xs, ys, zs, color: null, others: [] };
}
function xyRange(domains, values) {
  if (domains.length === 0) return values.length ? fit(values) : DEFAULT_X;
  const overlaps = (d) => !d || d.max > DEFAULT_X.min && d.min < DEFAULT_X.max;
  return takeIn(domains.every(overlaps) ? DEFAULT_X : defaultRange(domains), values);
}
function equalUnits(box) {
  const unit = Math.max(box.x.max - box.x.min, box.y.max - box.y.min, (box.z.max - box.z.min) / BOX_HEIGHT);
  const around = (r2, span) => {
    const middle = (r2.min + r2.max) / 2;
    return { ...r2, min: middle - span / 2, max: middle + span / 2 };
  };
  return { x: around(box.x, unit), y: around(box.y, unit), z: around(box.z, unit * BOX_HEIGHT) };
}
function surfaceLabel(series) {
  const expression = pretty(series.written);
  const conditions = [series.domain, series.domain2].filter((d) => d !== null).map((d) => d.text);
  return (series.label ? `${series.label} = ${expression}` : expression) + (conditions.length ? ` (${conditions.join(", ")})` : "");
}
function objectLabel(path) {
  const shown2 = `(${path.written.map(pretty).join(", ")})`;
  const ranges = path.domains.filter((d) => d.text).map((d) => d.text);
  return (path.label ? `${path.label} = ${shown2}` : shown2) + (ranges.length ? ` (${ranges.join(", ")})` : "");
}
function labels(spec, series) {
  const name = (v) => pretty({ kind: "variable", name: v });
  const one = series.length === 1 ? series[0] : null;
  const field = series.length === 0 ? spec.fields[0]?.variables : void 0;
  const zDefault = one?.transfer && one.label && !one.label.startsWith("|") ? `|${one.label}|` : one?.label ?? (series.length ? null : field ? name(field[2]) : "z");
  return {
    x: spec.xLabel ?? (series.length ? name(spec.variable) : field ? name(field[0]) : "x"),
    y: spec.yLabel ?? (series.length && spec.variable2 ? name(spec.variable2) : field ? name(field[1]) : "y"),
    z: spec.zLabel ?? zDefault
  };
}

// src/core/index.ts
function renderPlot(source, options = {}) {
  let read;
  try {
    read = extractAll(source);
  } catch (e) {
    if (e instanceof ExtractError) return { ok: false, ...toProblem(e) };
    throw e;
  }
  const { spec } = read;
  spec.gradient = options.gradient ?? "viridis";
  const problems = read.problems.map(toProblem);
  const svg = draw(spec, source, options, problems);
  if (svg === null) return { ok: false, ...problems[0] ?? { line: 1, message: "Nothing could be drawn." } };
  return { ok: true, svg, notes: spec.notes, spec, errors: problems };
}
function draw(spec, source, options, problems) {
  if (spec.dimensions === 2) return renderFlat(spec, source, options, problems);
  if (spec.contour === "map" && spec.variable2 && spec.paths3d.length === 0) return renderContourMap(spec, source, options, problems);
  return renderSpace(spec, problems);
}

// src/quartz/remark.ts
var GRADIENTS2 = ["viridis", "ink"];
var esc2 = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function problemHtml(problem, cls) {
  const caret = problem.detail ? `<pre>${esc2(problem.detail.text)}
${" ".repeat(problem.detail.position)}^</pre>` : "";
  return `<div class="${cls}"><div>${esc2(`Line ${problem.line}: ${problem.message}`)}</div>${caret}</div>`;
}
function plotHtml(source, options = {}) {
  const result = renderPlot(source, { followSystemTheme: false, gradient: options.gradient ?? "viridis" });
  if (!result.ok) {
    return { html: `<div class="quick-plot">${problemHtml(result, "quick-plot-error")}</div>`, errors: [`Line ${result.line}: ${result.message}`] };
  }
  const left = result.errors.map((p) => problemHtml(p, "quick-plot-error quick-plot-line-error")).join("");
  return { html: `<div class="quick-plot">${result.svg}${left}</div>`, errors: result.errors.map((p) => `Line ${p.line}: ${p.message}`) };
}
function remarkQuickPlot(options = {}) {
  if (options.gradient !== void 0 && !GRADIENTS2.includes(options.gradient)) {
    throw new Error(`Quick Plot: gradient must be ${GRADIENTS2.map((g) => `"${g}"`).join(" or ")}, not ${JSON.stringify(options.gradient)}.`);
  }
  return (tree, file) => {
    visit(tree, "code", (node) => {
      if (node.lang !== "plot") return;
      const { html, errors } = plotHtml(node.value, options);
      for (const error of errors) console.warn(`Quick Plot: ${file.data?.slug ?? file.path}: ${error}`);
      const replaced = node;
      replaced.type = "html";
      replaced.value = html;
      delete replaced.lang;
      delete replaced.meta;
    });
  };
}

// src/quartz/plugin.ts
var QUICK_PLOT_CSS = `
.quick-plot { color: var(--darkgray); margin: 1em 0; }
.quick-plot-svg { display: block; width: 100%; max-width: 640px; height: auto; margin: 0 auto; }
.quick-plot-error { color: var(--secondary); }
.quick-plot-error pre { margin: 0.4em 0 0; }
.quick-plot-line-error { font-size: 0.85em; text-align: center; }
`.trim();
function QuickPlot(opts) {
  const options = { gradient: opts?.gradient ?? "viridis" };
  return {
    name: "QuickPlot",
    markdownPlugins: () => [[remarkQuickPlot, options]],
    externalResources: () => ({ css: [{ content: QUICK_PLOT_CSS, inline: true }] })
  };
}
export {
  QUICK_PLOT_CSS,
  QuickPlot as default,
  plotHtml,
  remarkQuickPlot
};
