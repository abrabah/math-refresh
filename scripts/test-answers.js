#!/usr/bin/env node
/**
 * Quick checks of the answer checker (src/lib/utils/answers.js): natural inputs that must be
 * accepted, and near misses that must be rejected. Run: node scripts/test-answers.js
 */
import { checkAnswer } from '../src/lib/utils/answers.js';
import { defaultValues, sample, resolveAnswer, substituteTex, formatNumber, normaliseParams, matchMistake, selfCheck } from '../src/lib/utils/params.js';
import { buildExplainRequest, MODEL } from '../src/lib/ai/explain.js';

/** @type {[string, object, boolean][]} input, spec, expected */
const cases = [
	// rounding: 3+ significant digits, correctly rounded
	['1.29', { answer: '9/7' }, true],
	['1.28', { answer: '9/7' }, false],
	['1.3', { answer: '9/7' }, false],
	['0.714', { answer: '5/7' }, true],
	['0.71', { answer: '5/7' }, false],
	['-0.167', { answer: '-1/6' }, true],
	['1.29', { answer: '9/7', tol: 1e-4 }, false],
	['1.29, 0.714', { type: 'vector', answer: ['9/7', '5/7'] }, true],
	['1.28, 0.714', { type: 'vector', answer: ['9/7', '5/7'] }, false],
	// tolerance is relative, also for tiny values
	['1.05e-8', { answer: 1e-8, tol: 0.01 }, false],
	['1.00e-8', { answer: 1e-8, tol: 0.01 }, true],
	['0', { answer: 0 }, true],
	// notation
	['sin x', { answer: 'sin(x)' }, true],
	['sin^2(x)', { answer: 'sin(x)^2' }, true],
	['sin^2(x)', { answer: 'sin(x^2)' }, false],
	['sin^-1(x)', { answer: 'asin(x)', domain: [-0.9, 0.9] }, true],
	['sinxcosx', { answer: 'sin(x)cos(x)' }, true],
	['sinh x', { answer: 'sin(x)' }, false],
	['lnx', { answer: 'ln(x)' }, true],
	['√2/2', { answer: 'sqrt(2)/2' }, true],
	['√x+1', { answer: 'sqrt(x+1)' }, false],
	['|x-1|', { answer: 'abs(x-1)', domain: [-2, 2] }, true],
	['log_2(8)', { answer: 3 }, true],
	['inf', { answer: 'Infinity' }, true],
	['-inf', { answer: 'Infinity' }, false],
	['x⁴', { answer: 'x^4' }, true],
	['1,000', { answer: 1000 }, true],
	['1.2x10^-3', { answer: 0.0012 }, true],
	['X^2', { answer: 'x^2' }, true],
	// units and angles
	['18 km/h', { answer: 5, unit: 'm/s' }, true],
	['5 km/h', { answer: 5, unit: 'm/s' }, false],
	['500 cm', { answer: 5, unit: 'm' }, true],
	['25%', { answer: 25, unit: '%' }, true],
	// temperatures: °C, °F and K convert as readings; bare C/F after a number is a temperature
	['20', { answer: 20, unit: '°C' }, true],
	['20 °C', { answer: 20, unit: '°C' }, true],
	['68 °F', { answer: 20, unit: '°C' }, true],
	['68F', { answer: 20, unit: '°C' }, true],
	['293.15 K', { answer: 20, unit: '°C' }, true],
	['20 C', { answer: 20, unit: '°C' }, true],
	['20°', { answer: 20, unit: '°C' }, true],
	['-40 °C', { answer: -40, unit: '°F' }, true],
	['68', { answer: 20, unit: '°C' }, false],
	['21 °C', { answer: 20, unit: '°C' }, false],
	['90°', { answer: 'pi/2' }, true],
	['90', { answer: 'pi/2' }, false],
	['sin(30°)', { answer: 0.5 }, true],
	['sin(30)', { answer: 0.5 }, false],
	// sets and constants
	['x = 2 or x = -3', { type: 'set', answer: [-3, 2] }, true],
	['±2', { type: 'set', answer: [-2, 2] }, true],
	['±3', { type: 'set', answer: [-2, 2] }, false],
	['x^3/3 + c', { type: 'antiderivative', answer: 'x^3/3' }, true],
	['x^3/3 + C*x', { type: 'antiderivative', answer: 'x^3/3' }, false],
	['2x + C', { answer: '2x' }, false],
	['F = AB + C', { type: 'bool', answer: 'AB + C', vars: ['A', 'B', 'C'] }, true]
];

let failed = 0;

// ----- parameterised exercises (src/lib/utils/params.js) and listed mistakes -----
const box = { s: [16, 30, 2], x: [2, 5] };
/** @type {[string, () => unknown, unknown][]} name, computation, expected (compared as JSON) */
const paramCases = [
	['default values are each min', () => defaultValues(box, 'x < s/2'), { s: 16, x: 2 }],
	['explicit default value', () => defaultValues({ a: { min: 1, max: 9, value: 4 } }), { a: 4 }],
	['default meets where', () => defaultValues({ a: [1, 9] }, 'a > 6'), { a: 7 }],
	['same seed, same variant', () => JSON.stringify(sample(box, 'x < s/2', 7)) === JSON.stringify(sample(box, 'x < s/2', 7)), true],
	['sampled values respect where and step', () => [1, 2, 3, 4, 5].every((seed) => { const v = sample(box, 'x < s/2', seed); return v.x < v.s / 2 && v.s % 2 === 0; }), true],
	['decimal steps without float noise', () => normaliseParams({ h: [0.1, 0.5, 0.1] }).h.values, [0.1, 0.2, 0.3, 0.4, 0.5]],
	['list param', () => normaliseParams({ k: { list: [2, 3, 5] } }).k.values, [2, 3, 5]],
	['impossible where throws', () => { try { sample({ x: [1, 3] }, 'x > 5', 1); return 'no error'; } catch { return 'error'; } }, 'error'],
	['number answer evaluated', () => resolveAnswer('x*(s - 2*x)^2', { s: 20, x: 3 }), 588],
	['expr answer keeps its variables', () => resolveAnswer('a*x^2 + b', { a: 3, b: -2 }), '3 * x ^ 2 - 2'],
	['negative param squared is positive', () => resolveAnswer('b^2', { b: -4 }), 16],
	['negative param in an expr keeps its sign', () => checkAnswer('-2x^2 + 3', { answer: resolveAnswer('a*x^2 - b', { a: -2, b: -3 }) }).correct, true],
	['negative exponent param', () => resolveAnswer('2^b', { b: -1 }), 0.5],
	['revealed expr answer is simplified', () => resolveAnswer('(a - 1) * x + a * 3 - 14', { a: 5 }), '4 * x + 1'],
	['money keeps two decimals', () => formatNumber(0.2, undefined, 2), '0.20'],
	['coefficient 1 is not written', () => substituteTex('{a}x + {b}y', { a: 1, b: -1 }), 'x - y'],
	['exponent 1 is not written', () => substituteTex('x^{n}', { n: 1 }), 'x'],
	['1 before a unit is kept', () => substituteTex('{a} m', { a: 1 }), '{1} m'],
	['a param named e is rejected', () => { try { normaliseParams({ e: [1, 3] }); return 'accepted'; } catch { return 'rejected'; } }, 'rejected'],
	['array answer', () => resolveAnswer(['a', 'a + 1', 7], { a: 2 }), [2, 3, 7]],
	['text answer untouched', () => resolveAnswer('a', { a: 2 }, 'text'), 'a'],
	['no params: answer untouched', () => resolveAnswer('2x', null), '2x'],
	['formatNumber', () => [formatNumber(0.1 + 0.2), formatNumber(2 / 3, 3), formatNumber(12), formatNumber(-0)], ['0.3', '0.667', '12', '0']],
	['tex substitution', () => substituteTex('V({x}) = {x}\\cdot({s} - {2*x})^2', { s: 20, x: 3 }), 'V({3}) = {3}\\cdot({20} - {6})^2'],
	['tex signs tidied', () => substituteTex('y = {a}x + {b} - {c}', { a: 2, b: -3, c: -1 }), 'y = {2}x - {3} + {1}'],
	['tex leaves LaTeX and text alone', () => substituteTex('\\frac{a}{2} + \\text{a} + x^{2}', { a: 5 }), '\\frac{5}{2} + \\text{a} + x^{2}'],
	['resolved answer passes its check', () => checkAnswer('588', { answer: resolveAnswer('x*(s - 2*x)^2', { s: 20, x: 3 }) }).correct, true],
	['resolved expr passes its check', () => checkAnswer('3x^2 - 2', { answer: resolveAnswer('a*x^2 + b', { a: 3, b: -2 }) }).correct, true],
	['self-check passes a good exercise', () => selfCheck({ answer: 'x*(s - 2*x)^2', params: box, where: 'x < s/2' }), []],
	['self-check finds a variant that fails', () => selfCheck({ answer: 'log(x - 3)', params: { x: [1, 5] } }).length > 0, true],
	['self-check reports an impossible where', () => selfCheck({ answer: 'x', params: { x: [1, 3] }, where: 'x > 5' }).length, 1],
	['self-check: a mistake equal to the answer', () => selfCheck({ answer: '2x', mistakes: [{ answer: 'x*2', why: '' }] }).length, 1],
	// mistakes are matched with the answer's checker, with params
	['mistake matched (expr)', () => matchMistake('3*(x^2 + 1)^2', [{ answer: '3(x^2+1)^2', why: 'chain' }], { answer: '6x(x^2+1)^2' }, null), 'chain'],
	['mistake not matched', () => matchMistake('5', [{ answer: '3(x^2+1)^2', why: 'chain' }], { answer: '6x(x^2+1)^2' }, null), undefined],
	['mistake matched (number, rounded)', () => matchMistake('0.333', [{ answer: '1/3', why: 'inverted' }], { answer: 3 }, null), 'inverted'],
	['mistake with params', () => matchMistake('392', [{ answer: 'x*(s - x)^2', why: 'base' }], { answer: 288 }, { s: 16, x: 2 }), 'base'],
	['mistake vector', () => matchMistake('2, 1', [{ answer: [2, 1], why: 'swapped' }], { type: 'vector', answer: [1, 2] }, null), 'swapped'],
	// the "Explain my mistake" request (src/lib/ai/explain.js)
	['explain: model, effort, fallbacks, no thinking param', () => { const r = /** @type {any} */ (buildExplainRequest({ question: 'Q', expected: '2', answer: '3' })); return [r.model, r.output_config.effort, r.fallbacks, r.betas[0], 'thinking' in r, r.max_tokens]; }, [MODEL, 'low', 'default', 'server-side-fallback-2026-07-01', false, 2000]],
	['explain: message has question, variant, answers and unit', () => buildExplainRequest({ question: 'Find $V$.', values: { s: 16, x: 2 }, expected: '288', answer: '392', unit: 'cm³' }).messages[0].content, '<exercise>\nFind $V$.\n</exercise>\n\n<variant>The numbers in this version of the exercise: s = 16, x = 2</variant>\n\n<expected_answer>288 cm³</expected_answer>\n\n<learner_answer>392 cm³</learner_answer>\n\nExplain what is wrong with my answer, without giving me the expected answer.'],
	['explain: system prompt forbids the final answer', () => /Do NOT give the final answer/.test(buildExplainRequest({ question: 'Q', expected: '2', answer: '3' }).system), true]
];
for (const [name, run, expected] of paramCases) {
	let got;
	try {
		got = run();
	} catch (err) {
		got = `threw ${/** @type {Error} */ (err).message}`;
	}
	if (JSON.stringify(got) !== JSON.stringify(expected)) {
		failed++;
		console.log(`FAIL ${name}: got ${JSON.stringify(got)}, expected ${JSON.stringify(expected)}`);
	}
}

for (const [input, spec, expected] of cases) {
	for (let i = 0; i < 5; i++) {
		const result = checkAnswer(input, /** @type {any} */ (spec));
		if (result.correct !== expected) {
			failed++;
			console.log(`FAIL ${JSON.stringify(input)} with ${JSON.stringify(spec)}: got ${result.correct} (${result.message ?? ''})`);
			break;
		}
	}
}
const total = cases.length + paramCases.length;
console.log(failed ? `${failed} of ${total} failed` : `All ${total} checks pass`);
process.exit(failed ? 1 : 0);
