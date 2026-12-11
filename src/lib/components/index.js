/**
 * Everything a lesson needs, in one import:
 *   import { Exercise, Hint, Solution, Choice, Callout, Figure, FunctionPlot } from '#components';
 * Parameterised exercises also use P (a value in text) and M (maths with values); hard ones Steps and Step.
 */
export { default as Exercise } from './lesson/Exercise.svelte';
export { default as Hint } from './lesson/Hint.svelte';
export { default as Solution } from './lesson/Solution.svelte';
export { default as Choice } from './lesson/Choice.svelte';
export { default as Callout } from './lesson/Callout.svelte';
export { default as Tex } from './lesson/Tex.svelte';
export { default as Figure } from './lesson/Figure.svelte';
export { default as P } from './lesson/P.svelte';
export { default as M } from './lesson/M.svelte';
export { default as Steps } from './lesson/Steps.svelte';
export { default as Step } from './lesson/Step.svelte';
export { default as FadedExample } from './lesson/FadedExample.svelte';
export { default as Line } from './lesson/Line.svelte';

export { default as JSXBoard } from './plots/JSXBoard.svelte';
export { default as FunctionPlot } from './plots/FunctionPlot.svelte';
export { default as Plotly } from './plots/Plotly.svelte';
export { default as Surface3D } from './plots/Surface3D.svelte';
export { default as Slider } from './plots/Slider.svelte';
export { colors, series } from './plots/palette.js';
