/**
 * A small parser for Boolean expressions, used to check answers in the
 * Logic & Boolean Algebra module. Two expressions are equivalent when they
 * have the same truth table.
 *
 * Accepted notation (mix freely):
 *   NOT  : !A   ~A   ¬A   not A   A'      (postfix ' works after a variable or ")")
 *   AND  : A&B  A&&B  A*B  A·B  A∧B  A and B  AB   (AB = A AND B for single-letter variables)
 *   XOR  : A^B  A⊕B  A xor B
 *   OR   : A|B  A||B  A+B  A∨B  A or B
 *   constants: 0 1 true false
 * Precedence: NOT > AND > XOR > OR.
 */

const KEYWORDS = { and: '&', or: '|', not: '!', xor: '^', true: '1', false: '0' };

/**
 * Splits a word into known variable names (longest match first), or returns null.
 * @param {string} word @param {Set<string>} vars
 * @returns {string[] | null}
 */
function splitIntoVariables(word, vars) {
	if (word === '') return [];
	const names = [...vars].filter((v) => word.startsWith(v)).sort((a, b) => b.length - a.length);
	for (const name of names) {
		const rest = splitIntoVariables(word.slice(name.length), vars);
		if (rest) return [name, ...rest];
	}
	return null;
}

/** @param {string} src @param {Set<string>} [knownVars] */
function tokenize(src, knownVars) {
	/** @type {string[]} */
	const tokens = [];
	const s = src.replace(/&&/g, '&').replace(/\|\|/g, '|');
	let i = 0;
	while (i < s.length) {
		const c = s[i];
		if (/\s/.test(c)) { i++; continue; }
		if ('&*·∧'.includes(c)) { tokens.push('&'); i++; continue; }
		if ('|+∨'.includes(c)) { tokens.push('|'); i++; continue; }
		if ('^⊕'.includes(c)) { tokens.push('^'); i++; continue; }
		if ('!~¬'.includes(c)) { tokens.push('!'); i++; continue; }
		if ("'’".includes(c)) { tokens.push("'"); i++; continue; }
		if ('()01'.includes(c)) { tokens.push(c); i++; continue; }
		const word = s.slice(i).match(/^[A-Za-z_][A-Za-z_0-9]*/)?.[0];
		if (!word) throw new Error(`Unexpected character "${c}"`);
		i += word.length;
		const kw = KEYWORDS[/** @type {keyof typeof KEYWORDS} */ (word.toLowerCase())];
		if (kw) tokens.push(kw);
		else if (!knownVars || knownVars.has(word)) tokens.push(`$${word}`);
		else {
			// a run of variables written together, e.g. "AB" or "Q1Q0"
			const parts = splitIntoVariables(word, knownVars);
			if (!parts) throw new Error(`Unknown variable "${word}"`);
			tokens.push(...parts.map((v) => `$${v}`));
		}
	}
	return tokens;
}

/**
 * Recursive-descent parser producing a function (assignment) => boolean.
 * @param {string[]} tokens
 */
function parse(tokens) {
	let pos = 0;
	const peek = () => tokens[pos];
	const startsPrimary = (/** @type {string|undefined} */ t) => !!t && (t[0] === '$' || t === '(' || t === '!' || t === '0' || t === '1');

	/** @returns {(env: Record<string, boolean>) => boolean} */
	function or() {
		let left = xor();
		while (peek() === '|') { pos++; const l = left, r = xor(); left = (e) => l(e) || r(e); }
		return left;
	}
	function xor() {
		let left = and();
		while (peek() === '^') { pos++; const l = left, r = and(); left = (e) => l(e) !== r(e); }
		return left;
	}
	function and() {
		let left = not();
		while (peek() === '&' || startsPrimary(peek())) {
			if (peek() === '&') pos++; // explicit AND, otherwise juxtaposition
			const l = left, r = not();
			left = (e) => l(e) && r(e);
		}
		return left;
	}
	/** @returns {(env: Record<string, boolean>) => boolean} */
	function not() {
		if (peek() === '!') { pos++; const inner = not(); return (e) => !inner(e); }
		return postfix();
	}
	function postfix() {
		let value = primary();
		while (peek() === "'") { pos++; const v = value; value = (e) => !v(e); }
		return value;
	}
	/** @returns {(env: Record<string, boolean>) => boolean} */
	function primary() {
		const t = tokens[pos++];
		if (t === undefined) throw new Error('Expression ended unexpectedly');
		if (t === '0') return () => false;
		if (t === '1') return () => true;
		if (t === '(') {
			const inner = or();
			if (tokens[pos++] !== ')') throw new Error('Missing ")"');
			return inner;
		}
		if (t[0] === '$') { const name = t.slice(1); return (e) => !!e[name]; }
		throw new Error(`Unexpected "${t}"`);
	}

	const fn = or();
	if (pos < tokens.length) throw new Error(`Unexpected "${tokens[pos]}"`);
	return fn;
}

/** Variables used in an expression. @param {string} src @param {string[]} [vars] */
export function booleanVariables(src, vars) {
	return [...new Set(tokenize(src, vars && new Set(vars)).filter((t) => t[0] === '$').map((t) => t.slice(1)))];
}

/**
 * Compiles an expression to a function of an assignment object.
 * @param {string} src @param {string[]} [vars]
 */
export function compileBoolean(src, vars) {
	return parse(tokenize(src, vars && new Set(vars)));
}

/**
 * Truth table rows: [{ env, value }].
 * @param {string} src @param {string[]} vars
 */
export function truthTable(src, vars) {
	const f = compileBoolean(src, vars);
	const rows = [];
	for (let i = 0; i < 2 ** vars.length; i++) {
		/** @type {Record<string, boolean>} */
		const env = {};
		vars.forEach((v, k) => (env[v] = !!(i & (1 << (vars.length - 1 - k)))));
		rows.push({ env, value: f(env) });
	}
	return rows;
}

/**
 * True when the two expressions agree for every assignment of the variables.
 * @param {string} a @param {string} b @param {string[]} [vars]
 */
export function booleanEquivalent(a, b, vars) {
	const names = vars ?? booleanVariables(b);
	const f = compileBoolean(a, names);
	const g = compileBoolean(b, names);
	return truthTable(b, names).every(({ env }) => f(env) === g(env));
}
