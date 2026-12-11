/**
 * Parameterised exercises: exercises whose numbers change, so that a review asks the learner
 * to redo the maths rather than recall "588".
 *
 *   <Exercise id="box" params={{ s: [16, 30, 2], x: [2, 5] }} where="x < s/2" answer="x*(s - 2*x)^2">
 *
 * A param is one of
 *   [min, max]               integers from min to max
 *   [min, max, step]         min, min + step, ... up to max (step may be a decimal, e.g. 0.5)
 *   { list: [...] }          one of these values
 *   { min, max, step, value } or { list, value }   the same, with an explicit default value
 *
 * The *default variant* (each param's `value`, else its min or first list entry) is what a
 * lesson shows first, so the server-rendered HTML is stable. Other variants are drawn from a
 * seeded random generator, so a variant can be reproduced from its seed.
 *
 * Expressions (`answer`, `where`, <P e="...">, `{...}` in <M t="...">) are math.js
 * expressions over the param names.
 */
import { math, normalise, variablesIn, checkAnswer } from './answers.js';

/** How many draws `sample` makes before deciding that `where` can't be satisfied. */
const MAX_TRIES = 500;

/**
 * @typedef {{ values: number[], value?: number }} Param  every allowed value, and the default
 * @typedef {Record<string, number>} Values               param name -> value
 */

/**
 * The allowed values of each param.
 * @param {Record<string, any>} spec the `params` prop
 * @returns {Record<string, Param>}
 */
export function normaliseParams(spec) {
	/** @type {Record<string, Param>} */
	const out = {};
	for (const [name, p] of Object.entries(spec ?? {})) {
		// e, i and E are math.js constants: a param with that name would silently not be substituted
		if (name in math) throw new Error(`params: "${name}" is a math.js name (a constant or function); choose another name`);
		let min, max, step, list, value;
		if (Array.isArray(p)) [min, max, step = 1] = p;
		else if (p && typeof p === 'object') ({ min, max, step = 1, list, value } = p);
		else throw new Error(`params: "${name}" must be [min, max], [min, max, step] or { list: [...] }`);
		if (list) out[name] = { values: [...list], value };
		else {
			if (!(Number.isFinite(min) && Number.isFinite(max) && step > 0 && max >= min))
				throw new Error(`params: "${name}" needs numbers min <= max and a positive step`);
			const values = [];
			// count steps instead of adding them up, so 0.1 steps don't drift (0.30000000000000004)
			for (let i = 0; min + i * step <= max + 1e-9; i++) values.push(roundNoise(min + i * step));
			out[name] = { values, value };
		}
	}
	return out;
}

/** A small seeded random generator (mulberry32): the same seed gives the same variant. @param {number} seed */
export function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** A fresh seed for a new variant. */
export const newSeed = () => Math.floor(Math.random() * 2 ** 32);

/**
 * Evaluates a math.js expression with the param values.
 * @param {string | number} expr @param {Values} values
 */
export function evaluate(expr, values) {
	if (typeof expr === 'number') return expr;
	return math.evaluate(normalise(expr), { ...values });
}

/** True when `where` holds (or there is none). @param {string | undefined} where @param {Values} values */
export function satisfies(where, values) {
	if (!where) return true;
	const r = evaluate(where, values);
	return r === true || (typeof r === 'number' && r !== 0);
}

/**
 * The default variant: each param's `value`, else its first allowed value. If that breaks
 * `where`, the first combination in order that satisfies it, so it is still deterministic.
 * Never throws, so a broken `where` can't break a page.
 * @param {Record<string, any>} spec @param {string} [where]
 * @returns {Values}
 */
export function defaultValues(spec, where) {
	const params = normaliseParams(spec);
	/** @type {Values} */
	const values = {};
	for (const [name, p] of Object.entries(params)) values[name] = p.value ?? p.values[0];
	if (satisfies(where, values)) return values;
	// the first combination in order (smallest values first) that meets `where`
	const names = Object.keys(params);
	const index = names.map(() => 0);
	for (let n = 0; n < 10000; n++) {
		const v = Object.fromEntries(names.map((name, i) => [name, params[name].values[index[i]]]));
		if (satisfies(where, v)) return v;
		// next combination: the last param changes fastest
		let k = names.length - 1;
		while (k >= 0 && ++index[k] >= params[names[k]].values.length) index[k--] = 0;
		if (k < 0) break;
	}
	try {
		return sample(spec, where, 0);
	} catch {
		return values; // `where` can't be met: an authoring error, reported by selfCheck in dev
	}
}

/**
 * A random variant that satisfies `where`.
 * @param {Record<string, any>} spec @param {string | undefined} where @param {number} seed
 * @returns {Values}
 * @throws when no variant satisfying `where` was found
 */
export function sample(spec, where, seed) {
	const params = normaliseParams(spec);
	const random = rng(seed);
	for (let i = 0; i < MAX_TRIES; i++) {
		/** @type {Values} */
		const values = {};
		for (const [name, p] of Object.entries(params)) values[name] = p.values[Math.floor(random() * p.values.length)];
		if (satisfies(where, values)) return values;
	}
	throw new Error(`no values satisfy where="${where}" after ${MAX_TRIES} tries`);
}

/** Removes floating-point noise: 0.30000000000000004 → 0.3. @param {number} x */
const roundNoise = (x) => (Number.isFinite(x) ? Number(x.toPrecision(12)) : x);

/**
 * A number as a person would write it: integers stay integers, no floating-point noise,
 * at most `digits` decimal places when given.
 * @param {unknown} x @param {number} [digits]
 * @returns {string}
 */
export function formatNumber(x, digits, fixed) {
	if (typeof x === 'boolean') return String(x);
	const n = Number(x);
	if (!Number.isFinite(n)) return String(x);
	let r = roundNoise(n);
	if (Object.is(r, -0)) r = 0;
	// money: whole amounts as they are, others with cents (0.20, not 0.2)
	if (fixed === 'money') fixed = Number.isInteger(Number(r.toFixed(2))) ? 0 : 2;
	// fixed: exactly this many decimals (0.20, not 0.2)
	if (fixed !== undefined) return (Object.is(Number(r.toFixed(fixed)), -0) ? 0 : r).toFixed(fixed);
	if (digits !== undefined) r = Number(r.toFixed(digits));
	if (Object.is(r, -0)) r = 0;
	return String(r);
}

/**
 * Value of an expression as text. A math.js result that isn't a plain number (a matrix, a
 * complex number) is formatted by math.js.
 * @param {string | number} expr @param {Values} values @param {number} [digits]
 */
export function formatValue(expr, values, digits, fixed) {
	const v = evaluate(expr, values);
	if (typeof v === 'number' || typeof v === 'boolean') return formatNumber(v, digits, fixed);
	return math.format(v, { precision: 12 });
}

/**
 * Replaces the param names in an expression by their values, keeping every other variable:
 * "a*x^2" with a = 3 → "3 * x ^ 2". Negative values are bracketed by math.js.
 * @param {string} expr @param {Values} values
 */
export function substituteExpression(expr, values) {
	const node = math.parse(normalise(expr)).transform((n, _path, parent) => {
		const isCall = parent?.type === 'FunctionNode' && /** @type {any} */ (parent).fn === n;
		if (n.type === 'SymbolNode' && !isCall && /** @type {any} */ (n).name in values) {
			const v = values[/** @type {any} */ (n).name];
			// A negative value goes in brackets, so b^2 with b = -4 is (-4)^2 = 16, not -4^2 = -16.
			const constant = new math.ConstantNode(v);
			return v < 0 ? new math.ParenthesisNode(constant) : constant;
		}
		return n;
	});
	// 'keep': the brackets written in the expression, and the ones added above, stay.
	return node.toString({ parenthesis: 'keep', implicit: 'show' });
}

/**
 * An answer (or a listed mistake) with the param values put in. Expressions without any other
 * variable become numbers; arrays are resolved entry by entry; text and Boolean answers, and
 * answers of exercises without params, are returned unchanged.
 * @param {any} answer @param {Values | null} values @param {string} [type]
 */
export function resolveAnswer(answer, values, type) {
	if (!values || Object.keys(values).length === 0 || type === 'text' || type === 'bool') return answer;
	if (Array.isArray(answer)) return answer.map((a) => resolveAnswer(a, values, 'number'));
	if (typeof answer !== 'string') return answer;
	const expr = substituteExpression(answer, values);
	if (variablesIn(expr).length > 0 || type === 'expr' || type === 'antiderivative') {
		// tidy for display when the answer is revealed: (5 - 1) * x + 15 - 14 → 4 * x + 1
		try {
			return math.simplify(expr).toString();
		} catch {
			return expr;
		}
	}
	const v = math.evaluate(expr);
	return typeof v === 'number' ? roundNoise(v) : expr;
}

// ----- LaTeX with params, for <M t="..."> -----

/** Commands whose {...} argument is text or a name, never a param expression. */
const TEXT_COMMANDS = /\\(?:text\w*|math(?:rm|bf|it|sf|tt|cal|bb|frak)|operatorname|begin|end|color|textcolor|label|tag|mbox|hbox|unit)\s*$/;

/**
 * True when `inner` (the inside of a {...} group) is an expression in the params alone, such
 * as "s", "2*x" or "s - 2x". Plain numbers and LaTeX ("\frac", "x_1") are not.
 * @param {string} inner @param {Values} values
 */
function isParamExpression(inner, values) {
	if (!inner.trim() || /[\\{}_&]/.test(inner)) return false;
	try {
		const names = variablesIn(inner);
		return names.length > 0 && names.every((n) => n in values);
	} catch {
		return false;
	}
}

/**
 * LaTeX with `{expr}` groups replaced by their values: "x({s} - 2x)" with s = 20 → "x(20 - 2x)".
 * A group is replaced when everything in it is a param or a number, so "\frac{a}{2}" works
 * too when a is a param. Signs are tidied: "+ {b}" with b = -3 gives "- 3", "- {b}" gives
 * "+ 3", and a negative value after \cdot, \times or ^ is put in brackets.
 * @param {string} tex @param {Values} values @param {number} [digits]
 */
/** What may follow a coefficient: a variable letter, a bracket, or a maths command like \\sin or \\pi. */
const COEFFICIENT_FOLLOWER = /^(?:[A-Za-z(]|\\(?:sin|cos|tan|sec|csc|cot|sinh|cosh|tanh|ln|log|exp|sqrt|pi|theta|alpha|beta|gamma|omega|lambda|mu|sigma|phi|frac|dfrac|tfrac|left|mathbf|vec|hat|bar)\b)/;

export function substituteTex(tex, values, digits) {
	let out = '';
	let i = 0;
	while (i < tex.length) {
		const open = tex.indexOf('{', i);
		if (open < 0) break;
		const close = tex.indexOf('}', open);
		const inner = close < 0 ? '' : tex.slice(open + 1, close);
		const before = out + tex.slice(i, open);
		// "\{" is a literal brace, and "\text{...}" holds text
		if (close < 0 || tex[open - 1] === '\\' || TEXT_COMMANDS.test(before) || !isParamExpression(inner, values)) {
			out = before + '{';
			i = open + 1;
			continue;
		}
		let text = formatValue(inner, values, digits);
		let prefix = before;
		if (text.startsWith('-')) {
			const sign = prefix.match(/([+-])\s*$/);
			if (sign) {
				// + -3 → - 3, - -3 → + 3
				prefix = prefix.slice(0, sign.index) + (sign[1] === '+' ? '-' : '+') + ' ';
				text = text.slice(1);
			} else if (/(?:\\cdot|\\times|\^|\*)\s*$/.test(prefix)) text = `(${text})`;
		}
		const after = tex.slice(close + 1);
		// x^{1} → x: an exponent of 1 disappears, with its ^
		if (text === '1' && /\^\s*$/.test(prefix)) {
			out = prefix.replace(/\^\s*$/, '');
			i = close + 1;
			continue;
		}
		// {a}x with a = 1 → x, and a = -1 → -x: a coefficient of 1 isn't written
		// (only before a variable, a bracket or a maths command, never in a subscript or after a digit)
		if ((text === '1' || text === '-1') && !/(?:[_\d.]|_\{)\s*$/.test(prefix) && COEFFICIENT_FOLLOWER.test(after)) {
			out = prefix + (text === '-1' ? '-' : '');
			i = close + 1;
			continue;
		}
		// keep the braces: x^{12} and \frac{3}{4} need them, and elsewhere they are harmless
		out = `${prefix}{${text}}`;
		i = close + 1;
	}
	return out + tex.slice(i);
}

/**
 * Text with $...$ math, for `why` explanations and the "Explain my mistake" answer: returns
 * segments to render ({ math } with params substituted, or { text }).
 * @param {string} text @param {Values | null} [values]
 * @returns {{ text?: string, math?: string }[]}
 */
export function splitMath(text, values) {
	/** @type {{ text?: string, math?: string }[]} */
	const parts = [];
	const re = /\$\$([^$]+)\$\$|\$([^$\n]+)\$/g;
	let last = 0;
	let m;
	while ((m = re.exec(text))) {
		if (m.index > last) parts.push({ text: text.slice(last, m.index) });
		const tex = m[1] ?? m[2];
		parts.push({ math: values ? substituteTex(tex, values) : tex });
		last = m.index + m[0].length;
	}
	if (last < text.length) parts.push({ text: text.slice(last) });
	return parts;
}

// ----- authoring checks (dev only) -----

/**
 * The expected answer written as a learner would type it, for self-checks.
 * @param {any} answer @param {string} [type]
 */
export function answerAsInput(answer, type) {
	if (Array.isArray(answer) && type === 'text') return String(answer[0]);
	if (Array.isArray(answer)) return JSON.stringify(answer).replace(/"/g, '');
	return String(answer);
}

/**
 * Authoring mistakes in an exercise (or a step): its own answer must pass its check, for the
 * default variant and for `variants` random ones; `where` must be satisfiable; and a listed
 * mistake must not count as correct. Returns messages, empty when all is well.
 * @param {{ answer: any, type?: string, tol?: number, vars?: string[], domain?: [number, number], unit?: string,
 *           params?: Record<string, any>, where?: string, mistakes?: { answer: any, why: string }[] }} spec
 * @param {number} [variants]
 * @returns {string[]}
 */
export function selfCheck(spec, variants = 12) {
	const check = checkAnswer;
	const { params, where, mistakes = [], ...rest } = spec;
	/** @type {(Values | null)[]} */
	let variantsToTry = [null];
	if (params) {
		try {
			if (!satisfies(where, defaultValues(params, where))) throw new Error(`no values satisfy where="${where}"`);
			variantsToTry = [defaultValues(params, where)];
			for (let seed = 1; seed <= variants; seed++) variantsToTry.push(sample(params, where, seed * 7919));
		} catch (err) {
			return [`params/where: ${/** @type {Error} */ (err).message}.`];
		}
	}
	const errors = new Set();
	for (const values of variantsToTry) {
		const at = values ? ` with ${JSON.stringify(values)}` : '';
		try {
			const answer = resolveAnswer(rest.answer, values, rest.type);
			const input = answerAsInput(answer, rest.type);
			const result = check(input, { ...rest, answer });
			if (!result.correct) errors.add(`its own answer ${input} fails the check${at} (${result.message ?? 'not equal'}). Check type/vars/domain.`);
			for (const m of mistakes) {
				const wrong = answerAsInput(resolveAnswer(m.answer, values, rest.type), rest.type);
				if (check(wrong, { ...rest, answer }).correct) errors.add(`the listed mistake ${wrong} counts as correct${at}.`);
			}
		} catch (err) {
			errors.add(`its answer could not be evaluated${at}: ${/** @type {Error} */ (err).message}.`);
		}
		if (errors.size >= 3) break;
	}
	return [...errors];
}

/**
 * The explanation of a listed mistake that `input` matches, using the same checker as the
 * answer (so "6*x" matches a listed "6x"). Undefined when it matches none.
 * @param {string} input @param {{ answer: any, why: string }[] | undefined} mistakes
 * @param {import('./answers.js').AnswerSpec} spec the exercise's answer spec, answer already resolved
 * @param {Values | null} values
 */
export function matchMistake(input, mistakes, spec, values) {
	for (const m of mistakes ?? []) {
		try {
			if (checkAnswer(input, { ...spec, answer: resolveAnswer(m.answer, values, spec.type) }).correct) return m.why;
		} catch {
			/* a mistake that can't be compared doesn't match */
		}
	}
	return undefined;
}
