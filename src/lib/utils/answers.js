/**
 * Checking the learner's answers.
 *
 * All parsing of math input is done by math.js (https://mathjs.org), so the
 * learner can type things like `2x^2 - 3`, `sqrt(2)/2`, `pi/4`, `e^(-x)`, `ln(x)`.
 * `readInput` first rewrites the usual handwritten forms that math.js doesn't know:
 * `sin x`, `sin^2 x`, `sin^-1 x`, `lnx`, `√2`, `|x|`, `log_2 8`, `90°`, `∞`, `x⁴`, `½`.
 *
 * Answer types (the `type` prop on <Exercise>):
 *   number         a single value; the input may be an expression like 1/3 or sqrt(2)
 *   expr           an expression in one or more variables, compared at random points
 *   antiderivative like expr, but any constant difference (+C) is accepted
 *   vector         a list of numbers, e.g. "1, 2, 3" or "(1,2,3)" or "[1,2,3]"
 *   matrix         e.g. "[1,2;3,4]" or "[[1,2],[3,4]]"
 *   set            numbers in any order, e.g. roots "2, -3", "x = 2 or x = -3", "±2"
 *   text           a word or phrase (case-insensitive); answer may be a list of accepted strings
 *   bool           a Boolean expression, compared with a truth table (see boolean.js)
 * (Multiple choice and self-checked exercises are handled in Exercise.svelte.)
 *
 * Numbers count as right within the relative tolerance `tol` (default 0.2%), and also when
 * they are the expected value correctly rounded to 3 or more significant digits.
 */
import { create, all } from 'mathjs';
import { booleanEquivalent } from './boolean.js';

export const math = create(all);
// Friendly aliases that learners commonly type.
math.import(
	{
		ln: (/** @type {any} */ x) => math.log(x),
		arcsin: math.asin,
		arccos: math.acos,
		arctan: math.atan,
		nCr: math.combinations,
		nPr: math.permutations
	},
	{ override: false }
);

const DEFAULT_TOL = 2e-3;
const SUPERSCRIPTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const FRACTIONS = { '½': '1/2', '⅓': '1/3', '⅔': '2/3', '¼': '1/4', '¾': '3/4', '⅕': '1/5', '⅙': '1/6', '⅛': '1/8' };

/** Turns common typography into plain math.js syntax. Used for answers, plots and input. @param {string} input */
export function normalise(input) {
	return String(input)
		.trim()
		.replace(/[−–—]/g, '-')
		.replace(/[×·⋅∙]/g, '*')
		.replace(/÷/g, '/')
		.replace(/π/g, 'pi')
		.replace(/∞/g, 'Infinity')
		.replace(/∛/g, 'cbrt')
		.replace(/√/g, 'sqrt')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, (m) => {
			const p = [...m].map((c) => SUPERSCRIPTS[/** @type {keyof typeof SUPERSCRIPTS} */ (c)]).join('');
			return /^\d+$/.test(p) ? `^${p}` : `^(${p})`;
		})
		.replace(/[½⅓⅔¼¾⅕⅙⅛]/g, (c) => `(${FRACTIONS[/** @type {keyof typeof FRACTIONS} */ (c)]})`)
		// a single letter before "(" is a product, x(x+1) = x*(x+1), unless it is a math.js name
		.replace(/(?<![A-Za-z_])([A-Za-z])\s*\(/g, (m, v) => (v in math ? m : `${v}*(`));
}

// ----- reading what the learner typed -----

/** Functions that may be written without brackets: "sin x", "ln 2", "sqrt 2", "sinx". Longest first. */
const BARE_FUNCTIONS = ['arcsin', 'arccos', 'arctan', 'log10', 'sinh', 'cosh', 'tanh', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'log2', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'exp', 'ln', 'log'];
const TRIG = new Set(['sin', 'cos', 'tan', 'sec', 'csc', 'cot']);

/** Index of the ")" matching the "(" at `open`, or -1. @param {string} s @param {number} open */
function matchParen(s, open) {
	let depth = 0;
	for (let i = open; i < s.length; i++) {
		if (s[i] === '(') depth++;
		else if (s[i] === ')' && --depth === 0) return i;
	}
	return -1;
}

/**
 * The argument of a function written at s[i...]: a bracket group, or a bare argument like
 * "x", "2x", "pi", "x^2", "2", stopping before the next function name.
 * @param {string} s @param {number} i @returns {{ arg: string, end: number } | null}
 */
function readArgument(s, i) {
	while (s[i] === ' ') i++;
	if (s[i] === '(') {
		const close = matchParen(s, i);
		return close < 0 ? null : { arg: s.slice(i + 1, close), end: close + 1 };
	}
	const m = s.slice(i).match(/^(\d+(?:\.\d+)?)?([A-Za-z]+)?(\^(?:\d+|[A-Za-z]|\(-?\d+\)))?/);
	if (!m || !(m[1] || m[2])) return null;
	let [, digits = '', letters = ''] = m;
	// "xcosx": the argument stops where the next function name starts
	for (let k = 0; k < letters.length; k++) {
		if (BARE_FUNCTIONS.some((f) => letters.startsWith(f, k))) {
			letters = letters.slice(0, k);
			break;
		}
	}
	// a word followed by "(" or a known function is not an argument
	const after = s.slice(i + digits.length + letters.length);
	if (letters && (/^\s*\(/.test(after) || typeof (/** @type {any} */ (math))[letters] === 'function')) letters = '';
	if (!digits && !letters) return null;
	const power = letters === (m[2] ?? '') && m[3] ? m[3] : '';
	const arg = digits + letters + power;
	return { arg, end: i + arg.length };
}

/**
 * Rewrites function notation math.js doesn't read: sin x, sinx, sin^2 x, sin^-1 x, log_2 8, log3(9).
 * @param {string} s @param {string[]} vars
 */
function functionNotation(s, vars) {
	const names = BARE_FUNCTIONS.join('|');
	// log_2(8), log_{2} 8, log3(9): logarithm to a base
	s = s.replace(/(?<![A-Za-z_])log_\{?(\d+(?:\.\d+)?|e)\}?/g, 'log__$1').replace(/(?<![A-Za-z_])log(\d+)(?=\s*\()/g, (m, b) => (b === '2' || b === '10' ? m : `log__${b}`));
	const re = new RegExp(`(?<![A-Za-z_])(?:log__(\\d+(?:\\.\\d+)?|e)|(${names})(\\s*\\^\\s*(?:\\(\\s*-?\\d+\\s*\\)|-?\\d+))?)`, 'g');
	let m;
	while ((m = re.exec(s))) {
		const [whole, base, fn, powerText] = m;
		const word = s.slice(m.index).match(/^[A-Za-z_0-9]+/)?.[0] ?? '';
		// whole words that are known (sinh, log10, exp) or variables are left alone, unless glued to an argument
		if (fn && !powerText && (vars.includes(word) || (word !== fn && word in math))) continue;
		const followedByParen = /^\s*\(/.test(s.slice(m.index + whole.length));
		if (fn && !powerText && followedByParen) continue; // already sin(x)
		const a = readArgument(s, m.index + whole.length);
		if (!a) continue;
		let replacement;
		if (base) replacement = `log(${a.arg}, ${base})`;
		else if (powerText) {
			const power = powerText.replace(/[\s^()]/g, '');
			if (power === '-1') {
				if (!TRIG.has(fn)) continue;
				replacement = `a${fn}(${a.arg})`;
			} else replacement = `${fn}(${a.arg})^(${power})`;
		} else replacement = `${fn}(${a.arg})`;
		// the rest is read on its own, so "sinxcosx" continues with "cosx"
		return s.slice(0, m.index) + replacement + functionNotation(s.slice(a.end), vars);
	}
	return s;
}

/**
 * What the learner typed, in math.js syntax: typography, |x|, degrees, ∞, function notation,
 * and capitalised names from phone keyboards ("Sin(x)", "In(x)").
 * @param {string} input @param {string[]} [vars]
 */
export function readInput(input, vars = []) {
	let s = String(input)
		.trim()
		// temperatures before angles: 20 °C, 68°F, 20 ℃
		.replace(/℃/g, ' degC ')
		.replace(/℉/g, ' degF ')
		.replace(/°\s*([CF])(?![A-Za-z])/g, ' deg$1 ')
		.replace(/°/g, ' deg ')
		.replace(/\^\{([^{}]*)\}/g, '^($1)')
		.replace(/(?<![A-Za-z_])(?:inf|infinity|infty)(?![A-Za-z_])/gi, 'Infinity')
		.replace(/(?<![A-Za-z_])Pi(?![A-Za-z_])/g, 'pi')
		.replace(/(?<![A-Za-z_])In(?=\s*\()/g, 'ln')
		.replace(/(?<![A-Za-z_])([A-Z][a-z]+)(?=\s*\()/g, (w) => (!(w in math) && w.toLowerCase() in math ? w.toLowerCase() : w));
	// |x| is abs(x) (innermost pairs first)
	for (let k = 0; k < 3 && /\|[^|]+\|/.test(s); k++) s = s.replace(/\|([^|]+)\|/g, 'abs($1)');
	return normalise(functionNotation(normalise(s), vars));
}

/** Drops a leading "y =" or "f(x) =" so learners may write the whole equation. @param {string} s */
function rightHandSide(s) {
	const parts = String(s).split('=');
	return parts.length === 2 ? parts[1] : s;
}

/** @param {unknown} v */
function toNumber(v) {
	if (typeof v === 'number') return v;
	if (v && typeof v === 'object' && 'im' in v && 're' in v) {
		// complex: accept only if (almost) real
		const c = /** @type {{re:number, im:number}} */ (v);
		return Math.abs(c.im) < 1e-12 ? c.re : NaN;
	}
	if (v && typeof v === 'object' && 'toNumber' in v && !isUnit(v)) return /** @type {any} */ (v).toNumber();
	return NaN;
}

/** @param {unknown} v */
const isUnit = (v) => !!v && typeof v === 'object' && /** @type {any} */ (v).type === 'Unit';
/** @param {any} unit math.js unit */
const isTemperature = (unit) => !!unit?.equalBase?.(math.unit('K'));
const TEMPERATURE_SCALES = [['degC', '°C'], ['degF', '°F'], ['K', 'K']];

/**
 * True when a is within the relative tolerance of b. Purely relative, so tol means the same
 * for 1e-8 as for 1e8; when b is exactly 0 a tiny absolute margin is used instead.
 * `floor` adds an absolute margin, for expressions sampled where values pass near 0.
 * @param {number} a @param {number} b @param {number} tol relative tolerance @param {number} [floor]
 */
export function close(a, b, tol, floor = 0) {
	if (!Number.isFinite(b)) return a === b; // ±Infinity
	const margin = b === 0 ? Math.max(tol * 1e-3, 1e-9) : tol * Math.abs(b);
	return Math.abs(a - b) <= Math.max(margin, floor);
}

/**
 * True when `text` is a plain decimal (like "1.29", "-0.167", "1.2e-3", "1290") with at least
 * 3 significant digits, and it is `expected` correctly rounded to that many digits.
 * So 1.29 is accepted for 9/7 = 1.2857..., even though it is 0.3% off.
 * @param {string} text @param {number} expected
 */
export function roundedCorrectly(text, expected) {
	const m = String(text).trim().match(/^[+-]?(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
	if (!m || !(m[1] || m[2]) || !Number.isFinite(expected)) return false;
	const [, whole = '', decimals = '', exp = '0'] = m;
	let digits = (whole + decimals).replace(/^0+/, '');
	// trailing zeros of a whole number (1300) don't show precision
	let lastPlace = -decimals.length;
	if (!decimals) {
		const zeros = digits.length - digits.replace(/0+$/, '').length;
		digits = digits.replace(/0+$/, '');
		lastPlace = zeros;
	}
	if (digits.length < 3) return false;
	const halfUnit = 0.5 * 10 ** (lastPlace + Number(exp));
	return Math.abs(Number(text) - expected) <= halfUnit * (1 + 1e-9);
}

/** Evaluates a constant expression to a number. @param {string|number} s */
export function evalNumber(s) {
	if (typeof s === 'number') return s;
	return toNumber(math.evaluate(normalise(s)));
}

/** Plain-number input as typed, for the rounding rule: "1,000" and "1 000" lose their separators. @param {string} s */
function plainNumberText(s) {
	const t = s.trim();
	if (/^[+-]?\d{1,3}([, ]\d{3})+(\.\d+)?$/.test(t)) return t.replace(/[, ]/g, '');
	if (/^[+-]?\d+,\d+$/.test(t)) return t.replace(',', '.'); // decimal comma, 3,14
	return t;
}

/**
 * Removes the exercise's unit when the learner typed it ("5 m/s", "€12", "25%" with unit %),
 * and converts a different unit of the same kind ("18 km/h" when the unit is m/s).
 * @param {string} text @param {string | undefined} unit
 * @returns {{ text: string, unit?: any }}
 */
function splitUnit(text, unit) {
	if (!unit) return { text };
	const u = unit.trim();
	const t = text.trim();
	const lower = t.toLowerCase();
	// the unit as typed, "5 m/s" or "3 fish", but not the "m" of "500 cm"
	if (lower.endsWith(u.toLowerCase()) && t.length > u.length && !/[A-Za-z]/.test(t[t.length - u.length - 1])) return { text: t.slice(0, -u.length) };
	if (/^[$€£]/.test(u) && t.startsWith(u)) return { text: t.slice(u.length) };
	try {
		const mathUnit = math.unit(normalise(u.replace(/°/g, 'deg').replace(/Ω/g, 'ohm')).replace(/\s+/g, ''));
		return { text, unit: mathUnit };
	} catch {
		return { text };
	}
}

/**
 * Converts a math.js Unit value (from input like "90°", "5 km") to a plain number in the
 * exercise's unit, or radians for an angle. Undefined when it can't be converted.
 * @param {any} value @param {any} unit math.js unit of the exercise, if any
 */
function fromUnit(value, unit) {
	try {
		if (unit && value.equalBase(unit)) return value.toNumber(unit.formatUnits());
		if (!unit && value.equalBase(math.unit('rad'))) return value.toNumber('rad');
	} catch {
		/* incompatible */
	}
	return undefined;
}

/** "degC" → "°C". @param {string} u */
const unitLabel = (u) => u.replace(/^deg([CF])$/, '°$1');
/** A number as a learner would write it: 68, 20.5, 293.15. @param {number} x */
const roundTo = (x) => String(Number(x.toPrecision(6)));

/** A hint for a wrong number, when the mistake is a common one. @param {number} got @param {number} want @param {string} input @param {any} unit */
function numberHint(got, want, input, unit) {
	if (want === 0 || !Number.isFinite(want)) return undefined;
	const angleInDegrees = unit && unit.equalBase?.(math.unit('rad')) && unit.formatUnits() === 'deg';
	if (isTemperature(unit)) {
		const target = unit.formatUnits();
		for (const [scale, label] of TEMPERATURE_SCALES) {
			if (scale === target) continue;
			try {
				if (close(math.unit(got, scale).toNumber(target), want, DEFAULT_TOL))
					return `That is the temperature in ${label}. Give it in ${unitLabel(target)}, or type the unit (${roundTo(got)} ${label}).`;
			} catch {
				/* not convertible */
			}
		}
		return undefined; // a percentage, radian or sign hint makes no sense for a temperature
	}
	if (/(?<![A-Za-z])(sin|cos|tan|sec|csc|cot)\s*\(/.test(input)) {
		const deg = (/** @type {(x: number) => number} */ f) => (/** @type {any} */ x) => f((toNumber(x) * Math.PI) / 180);
		try {
			const scope = { sin: deg(Math.sin), cos: deg(Math.cos), tan: deg(Math.tan), sec: deg((x) => 1 / Math.cos(x)), csc: deg((x) => 1 / Math.sin(x)), cot: deg((x) => 1 / Math.tan(x)) };
			if (close(toNumber(math.evaluate(input, scope)), want, DEFAULT_TOL))
				return 'Those are degrees: here sin, cos and tan take radians. Write sin(pi/6), or sin(30°) to use degrees.';
		} catch {
			/* not evaluable that way */
		}
	}
	// The lessons write log x for base 10 (decibels, pH), but in answers log(x) is ln(x).
	if (/(?<![A-Za-z])log\s*\((?![^()]*,)/.test(input)) {
		try {
			if (close(toNumber(math.evaluate(input, { log: (/** @type {any} */ x) => Math.log10(toNumber(x)) })), want, DEFAULT_TOL))
				return 'Here log(x) means the natural log ln(x). For base 10, type log10(x).';
		} catch {
			/* not evaluable that way */
		}
	}
	const angleOrNone = !unit || unit.equalBase?.(math.unit('rad'));
	if (angleOrNone && !angleInDegrees && close((got * Math.PI) / 180, want, DEFAULT_TOL)) return 'That looks like degrees. Give the angle in radians (for example pi/2), or type the ° sign.';
	if (angleOrNone && close((got * 180) / Math.PI, want, DEFAULT_TOL)) return 'That looks like radians. This answer is in degrees.';
	if (close(got / 100, want, DEFAULT_TOL)) return 'That looks like a percentage. Give it as a decimal (0.25), or type the % sign (25%).';
	if (close(got * 100, want, DEFAULT_TOL)) return 'Give it as a percentage: 25, not 0.25.';
	if (close(-got, want, DEFAULT_TOL)) return 'Check the sign.';
	if (close(got, want, 0.02)) return 'Close, but not accurate enough. Give at least 3 significant digits, or an exact form like 1/3.';
	return undefined;
}

/** True when a typed list entry matches: within tol, or correctly rounded. @param {number} got @param {number} want @param {string|undefined} text @param {number|undefined} tol */
function numberMatches(got, want, text, tol) {
	if (close(got, want, tol ?? DEFAULT_TOL)) return true;
	// the rounding rule never makes a stricter tolerance looser
	return (tol === undefined || tol >= DEFAULT_TOL) && text !== undefined && roundedCorrectly(text, want);
}

/**
 * Evaluates input to a flat list of numbers plus its shape, and the text of each entry when
 * it can be split simply (for the rounding rule).
 * @param {string|number[]|number[][]} s @param {{ learner?: boolean, set?: boolean }} [opts]
 */
function evalArray(s, { learner = false, set = false } = {}) {
	if (Array.isArray(s)) {
		const m = math.matrix(/** @type {any} */ (s));
		return { size: m.size(), values: m.toArray().flat(Infinity).map((x) => evalNumber(/** @type {any} */ (x))), texts: [] };
	}
	let text = learner ? readInput(s) : normalise(s);
	// the empty set: {}, ∅ or "empty"
	if (/^(\{\s*\}|∅|empty|none|\[\s*\])$/i.test(text)) return { size: [0], values: [], texts: [] };
	if (learner) {
		text = text
			.replace(/^[<⟨](.*)[>⟩]$/, '[$1]') // ⟨1, 2, 3⟩
			.replace(/(?<![A-Za-z_])[A-Za-z]\w*\s*=(?!=)/g, '') // x = 1, y = 2
			.replace(/\s+(?:and|or)\s+/gi, ', ');
		if (/^-?[\d.]+(\s+-?[\d.]+)+$/.test(text)) text = text.replace(/\s+/g, ', '); // 1 2 3
		if (set) {
			// ±2 or 1 +- sqrt(2): both signs
			const pm = text.split(/±|\+\/-|\+-/);
			if (pm.length === 2 && !text.includes(',')) text = `${pm[0]}+${pm[1]}, ${pm[0]}-${pm[1]}`;
		}
	}
	// set braces {1, 2} and round brackets (1, 2) mean a list too
	if (/^\{.*\}$/.test(text)) text = `[${text.slice(1, -1)}]`;
	if (/^\(.*\)$/.test(text) && text.includes(',')) text = `[${text.slice(1, -1)}]`;
	if (!text.startsWith('[')) text = `[${text}]`;
	const result = math.evaluate(text);
	const m = math.matrix(result);
	const values = m.toArray().flat(Infinity).map(toNumber);
	// entry texts, when the list is flat and split by commas or semicolons only
	const inner = text.replace(/^\[+|\]+$/g, '');
	const texts = /[[\]()]/.test(inner) ? [] : inner.split(/[,;]/).map((t) => t.trim());
	return { size: m.size(), values, texts: texts.length === values.length ? texts : [] };
}

/** Names of the free variables in an expression. @param {string} s */
export function variablesIn(s) {
	const names = new Set();
	math.parse(normalise(s)).traverse((node, _path, parent) => {
		if (node.type === 'SymbolNode' && !(parent?.type === 'FunctionNode' && /** @type {any} */ (parent).fn === node)) {
			const name = /** @type {any} */ (node).name;
			if (!(name in math) || name === 'C') names.add(name);
		}
	});
	return [...names];
}

/**
 * Learners write "2xy" meaning 2*x*y; math.js would read a variable called "xy".
 * Splits words made only of known single-letter variables (and not followed by "(").
 * @param {string} s @param {string[]} vars
 */
function splitProducts(s, vars) {
	// "x(x+1)" means x*(x+1) when x is a variable, not a function call
	for (const v of vars) {
		if (!(v in math)) s = s.replace(new RegExp(`(?<![A-Za-z_])${v}\\s*\\(`, 'g'), `${v}*(`);
	}
	return s.replace(/(?<![A-Za-z_])[A-Za-z]{2,}(?![A-Za-z_0-9]|\s*\()/g, (word) =>
		!vars.includes(word) && !(word in math) && [...word].every((ch) => vars.includes(ch))
			? [...word].join('*')
			: word
	);
}

/** Names allowed as the constant of integration. */
const CONSTANTS = ['C', 'c', 'K', 'k'];

/**
 * Compares two expressions by evaluating them at random points.
 * @param {string} input
 * @param {string} answer
 * @param {{ vars?: string[], domain?: [number, number], tol?: number, upToConstant?: boolean }} opts
 */
function compareExpressions(input, answer, { vars, domain = [0.3, 2.7], tol = 1e-6, upToConstant = false }) {
	const names = vars ?? variablesIn(answer);
	let inputText = splitProducts(readInput(rightHandSide(input), names), names);
	const constants = upToConstant ? CONSTANTS.filter((c) => !names.includes(c)) : names.includes('C') ? [] : ['C'];
	let unknown = variablesIn(inputText).filter((v) => !names.includes(v) && !constants.includes(v));
	// "X" for "x": a capital letter typed for a single-letter variable
	for (const u of unknown) {
		const other = u === u.toLowerCase() ? u.toUpperCase() : u.toLowerCase();
		if (u.length === 1 && names.includes(other) && !names.includes(u)) inputText = inputText.replace(new RegExp(`(?<![A-Za-z_])${u}(?![A-Za-z_0-9])`, 'g'), other);
	}
	unknown = variablesIn(inputText).filter((v) => !names.includes(v) && !constants.includes(v));
	if (unknown.length) {
		const power = unknown.map((u) => u.match(/^([A-Za-z])(\d+)$/)).find((m) => m && names.includes(m[1]));
		const tip = power ? ` For a power write ${power[1]}^${power[2]}, for a product ${power[2]}${power[1]}.` : '';
		return { correct: false, invalid: true, message: `Unexpected variable: ${unknown.join(', ')}.${tip}` };
	}
	const f = math.compile(inputText);
	const g = math.compile(normalise(rightHandSide(answer)));

	// Constants (+C) get one fixed nonzero value, so "x^2/2 + Cx" is not mistaken for "x^2/2 + C".
	/** @type {Record<string, number>} */
	const fixed = {};
	for (const c of constants) fixed[c] = 0.7318 + Math.random();
	/** @type {[number, number][]} */
	const pairs = [];
	for (let i = 0; i < 12; i++) {
		/** @type {Record<string, number>} */
		const scope = { ...fixed };
		for (const v of names) scope[v] = domain[0] + Math.random() * (domain[1] - domain[0]);
		const b = toNumber(g.evaluate({ ...scope }));
		if (!Number.isFinite(b)) continue; // outside the domain of the answer
		const a = toNumber(f.evaluate({ ...scope }));
		if (!Number.isFinite(a)) return { correct: false };
		pairs.push([a, b]);
	}
	if (pairs.length < 3) throw new Error('Could not compare expressions (domain problem)');
	const offset = upToConstant ? pairs[0][0] - pairs[0][1] : 0;
	const floor = Math.max(tol * 1e-3, 1e-9);
	if (pairs.every(([a, b]) => close(a - offset, b, tol, floor))) return { correct: true };
	if (pairs.every(([a, b]) => close(-a, b, tol, floor)) && pairs.some(([, b]) => Math.abs(b) > 1e-9)) return { correct: false, message: 'Check the sign.' };
	if (!upToConstant && constants.length && /(?<![A-Za-z_])C(?![A-Za-z_0-9])/.test(inputText)) return { correct: false, message: 'Not quite. (+C belongs only to antiderivatives.)' };
	return { correct: false };
}

/**
 * @typedef {object} AnswerSpec
 * @property {string} [type]
 * @property {any} answer
 * @property {number} [tol]          relative tolerance
 * @property {string[]} [vars]       variable names for expr/bool
 * @property {[number, number]} [domain] sample interval for expr
 * @property {string} [unit]         unit shown after the input box; the learner may type it too
 */

/** @param {any} answer */
function inferType(answer) {
	if (typeof answer === 'number') return 'number';
	if (Array.isArray(answer)) return Array.isArray(answer[0]) ? 'matrix' : 'vector';
	return variablesIn(answer).length === 0 ? 'number' : 'expr';
}

/**
 * @param {string} input  what the learner typed
 * @param {AnswerSpec} spec
 * @returns {{ correct: boolean, message?: string, invalid?: boolean }}
 *   invalid: the input could not be read as an answer (typo, missing bracket, unit); not counted as a wrong try
 */
export function checkAnswer(input, spec) {
	const type = spec.type ?? (spec.vars ? 'expr' : inferType(spec.answer));
	if (!String(input).trim()) return { correct: false, invalid: true, message: 'Type an answer first.' };
	try {
		switch (type) {
			case 'number': {
				const split = splitUnit(String(rightHandSide(input)), spec.unit);
				if (isTemperature(split.unit)) {
					// "20 C", "68 F", "20°" mean temperatures here (not coulombs, farads or an angle)
					split.text = split.text.trim().replace(/(\d\.?)\s*°?\s*([CF])$/, '$1 deg$2').replace(/(\d\.?)\s*°$/, '$1');
				}
				const text = plainNumberText(split.text);
				const expression = readInput(text.replace(/^(\d[\d.]*)\s*[xX]\s*10\s*\^/, '$1*10^')); // 1.2x10^-3
				const raw = math.evaluate(expression);
				let value = toNumber(raw);
				const want = evalNumber(spec.answer);
				if (isUnit(raw)) {
					const converted = fromUnit(raw, split.unit);
					if (converted === undefined)
						return { correct: false, invalid: true, message: spec.unit ? `Type just the number, in ${spec.unit}.` : 'Type just the number, without a unit.' };
					value = converted;
				}
				if (Number.isNaN(value)) return { correct: false, invalid: true, message: 'That is not a number.' };
				const ok = numberMatches(value, want, isUnit(raw) ? undefined : text, spec.tol);
				return { correct: ok, message: ok ? undefined : numberHint(value, want, expression, split.unit) };
			}
			case 'expr':
			case 'antiderivative':
				return compareExpressions(input, spec.answer, {
					vars: spec.vars,
					domain: spec.domain,
					tol: spec.tol,
					upToConstant: type === 'antiderivative'
				});
			case 'vector':
			case 'matrix':
			case 'set': {
				const got = evalArray(input, { learner: true, set: type === 'set' });
				const want = evalArray(spec.answer);
				let a = got.values.map((value, i) => ({ value, text: got.texts[i] }));
				let b = want.values;
				if (type === 'set') {
					a = [...a].sort((x, y) => x.value - y.value);
					b = [...b].sort((x, y) => x - y);
				} else if (got.size.join() !== want.size.join() && a.length === b.length && type === 'vector') {
					// a column vector typed as a row is fine
				} else if (got.size.join() !== want.size.join()) {
					return { correct: false, message: `Expected size ${want.size.join('×')}, got ${got.size.join('×')}.` };
				}
				if (a.length !== b.length) return { correct: false, message: `Expected ${b.length} values, got ${a.length}.` };
				return { correct: a.every((x, i) => numberMatches(x.value, b[i], x.text, spec.tol)) };
			}
			case 'text': {
				const clean = (/** @type {string} */ s) =>
					String(s).trim().toLowerCase().replace(/[.!]+$/, '').replace(/^(the|a|an)\s+/, '').replace(/\s+/g, ' ');
				const accepted = (Array.isArray(spec.answer) ? spec.answer : [spec.answer]).map(clean);
				const typed = clean(input);
				// "0001 0100" for 00010100: spaces don't matter when no accepted answer has any
				return { correct: accepted.includes(typed) || accepted.some((a) => !a.includes(' ') && a === typed.replace(/ /g, '')) };
			}
			case 'bool':
				// "F = AB + C" is fine: the left-hand side is dropped
				return { correct: booleanEquivalent(String(input).replace(/^\s*[A-Za-z]\w*(\([^)]*\))?\s*=(?!=)/, ''), spec.answer, spec.vars) };
			default:
				throw new Error(`Unknown answer type "${type}"`);
		}
	} catch (err) {
		return { correct: false, invalid: true, message: `Could not read that: ${friendly(/** @type {Error} */ (err).message)}` };
	}
}

/** math.js error messages, shortened for learners. @param {string} message */
function friendly(message) {
	if (/Unexpected type of argument/.test(message)) return 'a function is missing its brackets, e.g. sin(x).';
	if (/domain problem/.test(message)) return 'it could not be compared. Try writing it another way.';
	const symbol = message.match(/Undefined (?:symbol|function) (\S+)/);
	if (symbol) return `"${symbol[1]}" is not a known name. Check the spelling, or put * between factors.`;
	return message;
}

/**
 * LaTeX preview of what the learner typed, or '' if it cannot be parsed.
 * @param {string} input @param {string[]} [vars]
 */
export function previewTex(input, vars = []) {
	if (!input.trim()) return '';
	try {
		return math.parse(splitProducts(readInput(input, vars), vars)).toTex({ parenthesis: 'auto', implicit: 'hide' });
	} catch {
		return '';
	}
}
