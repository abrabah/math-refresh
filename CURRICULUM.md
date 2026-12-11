# Curriculum

The planned lessons of every module, as file names in `src/lib/content/<module>/`.
The URL of a lesson is `/learn/<module>/<slug>` (the file name without the number and `.svx`).
Link between lessons with these URLs, e.g. `[the chain rule](/learn/calculus/chain-rule)`.

## foundations — Foundations

**Numbers & algebra**
- 01-numbers-and-arithmetic: number sets (ℕ, ℤ, ℚ, ℝ), number line, order of operations, negatives, absolute value
- 02-fractions-decimals-percentages: fraction arithmetic, decimals, percentages, ratios and proportion, units
- 03-exponents-and-roots: exponent laws, negative and fractional exponents, roots, scientific notation
- 04-algebraic-expressions: variables, expanding, factoring, special products, simplifying
- 05-linear-equations-and-inequalities: solving linear equations, rearranging formulas, inequalities, absolute value equations
- 06-quadratic-equations: factoring, completing the square, quadratic formula, discriminant
- 07-systems-of-equations: substitution, elimination, graphical view, word problems
- 08-sequences-and-summation: arithmetic and geometric sequences, sigma notation, sums

**Functions & trigonometry**
- 09-functions: definition, notation, domain and range, graphs, piecewise functions
- 10-composition-and-inverse-functions: composition, one-to-one, inverse functions
- 11-graph-transformations: shifts, stretches, reflections, even and odd functions
- 12-linear-functions: slope, intercepts, point-slope form, linear models
- 13-polynomials-and-rational-functions: degree, roots, end behaviour, division, asymptotes
- 14-exponential-functions: growth and decay, the number e, compound interest
- 15-logarithms: definition, log laws, solving exponential equations, log scales (dB, pH)
- 16-right-triangle-trigonometry: angles, degrees and radians, sin/cos/tan in right triangles, Pythagoras
- 17-unit-circle-and-trig-functions: unit circle, graphs of sin/cos/tan, amplitude, period, phase
- 18-trig-identities-and-equations: Pythagorean, sum and double angle identities, solving trig equations, inverse trig

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## calculus — Calculus

**Limits & continuity**
- 01-what-is-calculus: the two big questions (rates and accumulation), a roadmap
- 02-limits-intuitively: limits from tables and graphs, one-sided limits, when limits fail
- 03-computing-limits: limit laws, algebraic techniques, squeeze theorem, sin(x)/x
- 04-limits-at-infinity: horizontal and vertical asymptotes, infinite limits, dominant terms
- 05-continuity: definition, types of discontinuity, Intermediate Value Theorem

**Derivatives**
- 06-the-derivative: (written — the model lesson)
- 07-differentiation-rules: constant, power, sum, product and quotient rules
- 08-derivatives-of-trig-exp-log: derivatives of sin, cos, tan, e^x, ln x, a^x
- 09-chain-rule: composition, Leibniz form, combining rules
- 10-implicit-differentiation: implicit curves, derivatives of inverse functions, logarithmic differentiation
- 11-higher-derivatives: second derivative, acceleration, notation, concavity preview

**Applications of derivatives**
- 12-related-rates
- 13-linear-approximation: tangent line approximation, differentials, error estimation
- 14-extreme-values: critical points, Extreme Value Theorem, Mean Value Theorem
- 15-curve-sketching: increasing/decreasing, first and second derivative tests, concavity, inflection points
- 16-optimization: modelling and solving optimisation problems
- 17-lhopitals-rule: indeterminate forms

**Integrals**
- 18-antiderivatives: indefinite integrals, basic rules, initial value problems
- 19-area-and-riemann-sums: approximating area, sigma notation, left/right/midpoint sums
- 20-the-definite-integral: definition, properties, signed area
- 21-fundamental-theorem: both parts, net change
- 22-substitution: u-substitution for indefinite and definite integrals

**Integration techniques**
- 23-integration-by-parts
- 24-trigonometric-integrals: powers of sin/cos, trigonometric substitution
- 25-partial-fractions
- 26-improper-integrals

**Applications of integrals**
- 27-area-between-curves
- 28-volumes: discs, washers, shells
- 29-arc-length-and-surface-area
- 30-physics-and-engineering-applications: work, average value, centre of mass, fluid pressure

**Sequences & series**
- 31-sequences
- 32-infinite-series: geometric series, telescoping, harmonic series, divergence test
- 33-convergence-tests: integral, comparison, ratio, root, alternating series
- 34-power-series: radius and interval of convergence, operations
- 35-taylor-series: Taylor and Maclaurin series, remainder, common series, approximations
- 36-parametric-and-polar: parametric curves, polar coordinates, calculus in both

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## linear-algebra — Linear Algebra

**Vectors & systems**
- 01-vectors: geometric and algebraic view, addition, scaling, linear combinations
- 02-dot-product: length, angle, orthogonality, projection
- 03-cross-product: definition, area, torque, right-hand rule
- 04-lines-and-planes: vector and parametric equations in 2D/3D
- 05-linear-systems-and-gaussian-elimination: row operations, echelon forms, solution sets
- 06-matrices-and-operations: matrix arithmetic, matrix-vector product, matrix multiplication
- 07-matrix-inverse: inverses, solving Ax=b, elementary matrices, LU (brief)
- 08-determinants: computation, properties, geometric meaning (area/volume scaling)

**Spaces, eigenvalues & applications**
- 09-linear-transformations: matrices as transformations (rotation, scaling, shear, projection), composition
- 10-vector-spaces-and-subspaces
- 11-span-independence-and-basis: span, linear independence, basis, dimension, coordinates
- 12-rank-and-null-space: column space, null space, rank–nullity
- 13-eigenvalues-and-eigenvectors
- 14-diagonalization: diagonalisation, matrix powers, Markov chains
- 15-orthogonality-and-gram-schmidt: orthogonal bases, orthogonal matrices, Gram–Schmidt, QR
- 16-least-squares: normal equations, data fitting
- 17-svd-and-pca: singular value decomposition, low-rank approximation, principal component analysis

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## multivariable — Multivariable Calculus

- 01-functions-of-several-variables: surfaces, level curves, contour plots
- 02-partial-derivatives
- 03-tangent-planes-and-chain-rule: linearisation, differentials, multivariable chain rule
- 04-gradient-and-directional-derivatives
- 05-multivariable-optimization: critical points, second derivative test, absolute extrema
- 06-lagrange-multipliers
- 07-double-integrals: iterated integrals, Fubini, general regions
- 08-polar-coordinates-in-integrals
- 09-triple-integrals: rectangular, cylindrical, spherical
- 10-vector-fields-and-line-integrals: work, conservative fields, potential functions
- 11-greens-theorem: circulation, flux in the plane, curl and divergence
- 12-surface-integrals-divergence-and-stokes

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## differential-equations — Differential Equations

- 01-what-is-a-differential-equation: modelling, order, solutions, slope fields
- 02-separable-equations
- 03-first-order-linear-equations: integrating factor, mixing problems, RC circuits
- 04-modelling-with-first-order-equations: growth, Newton's cooling, logistic growth, falling objects
- 05-autonomous-equations-and-stability: equilibria, phase lines, stability
- 06-eulers-method: numerical solutions, step size and error
- 07-second-order-linear-homogeneous: characteristic equation, real/repeated/complex roots
- 08-nonhomogeneous-equations: undetermined coefficients, variation of parameters
- 09-mechanical-and-electrical-vibrations: mass-spring-damper, RLC, damping, resonance
- 10-systems-of-linear-odes: matrix form, eigenvalue method, phase portraits
- 11-nonlinear-systems: linearisation, predator–prey, pendulum
- 12-partial-differential-equations-intro: heat and wave equations, separation of variables (preview)

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## probability-statistics — Probability & Statistics

**Describing data & probability**
- 01-describing-data: types of data, mean, median, mode, histograms
- 02-spread-and-shape: variance, standard deviation, quartiles, box plots, skew, outliers
- 03-probability-basics: sample spaces, events, axioms, addition rule, complements
- 04-counting: multiplication principle, permutations, combinations
- 05-conditional-probability-and-bayes: conditional probability, independence, Bayes' theorem, medical-test example
- 06-random-variables-and-expectation: discrete random variables, expected value, variance
- 07-discrete-distributions: Bernoulli, binomial, geometric, Poisson
- 08-continuous-distributions: pdf, cdf, uniform, exponential
- 09-normal-distribution: standard normal, z-scores, 68–95–99.7 rule

**Inference**
- 10-joint-distributions-and-correlation: joint distributions, covariance, correlation, independence
- 11-law-of-large-numbers-and-clt
- 12-sampling-and-estimation: populations and samples, estimators, bias, standard error
- 13-confidence-intervals
- 14-hypothesis-testing: null and alternative, p-values, errors of type I/II, power
- 15-t-tests-and-comparing-groups: one-sample, two-sample, paired
- 16-chi-square-tests: goodness of fit, independence
- 17-linear-regression: least squares line, R², residuals, inference on slope
- 18-statistical-thinking: experimental design, confounding, p-hacking, Simpson's paradox

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## boolean-algebra — Logic & Boolean Algebra

- 01-propositional-logic: statements, connectives, translating English
- 02-truth-tables-and-equivalence: tautologies, contradictions, logical equivalence, De Morgan
- 03-implication-quantifiers-and-proof: conditionals, converse/contrapositive, ∀/∃, proof techniques
- 04-sets-and-venn-diagrams: set operations, Venn diagrams, link to logic
- 05-binary-and-number-systems: binary, octal, hexadecimal, two's complement, binary arithmetic
- 06-boolean-algebra-laws: axioms, laws, simplification
- 07-canonical-forms: minterms, maxterms, sum of products, product of sums
- 08-karnaugh-maps
- 09-logic-gates: AND, OR, NOT, NAND, NOR, XOR, universal gates, circuit diagrams
- 10-combinational-circuits: adders, multiplexers, decoders, comparators
- 11-sequential-logic: latches, flip-flops, counters, finite state machines

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## complex-transforms — Complex Numbers & Transforms

- 01-complex-numbers: arithmetic, conjugate, complex plane
- 02-polar-form-and-eulers-formula: modulus, argument, e^{iθ}, multiplication as rotation
- 03-powers-and-roots-of-complex-numbers: De Moivre, roots of unity, complex exponential and logarithm
- 04-phasors-and-ac-circuits: sinusoids as phasors, impedance, AC circuit analysis
- 05-signals-and-systems: signals, LTI systems, impulse response, convolution
- 06-fourier-series: periodic signals as sums of sinusoids, coefficients, Gibbs phenomenon
- 07-fourier-transform: spectrum, properties, common transform pairs
- 08-discrete-fourier-transform-and-fft: sampling, aliasing, DFT, FFT, spectral analysis
- 09-laplace-transform: definition, table, properties
- 10-solving-odes-with-laplace: inverse Laplace, partial fractions, initial value problems
- 11-transfer-functions-and-stability: poles and zeros, stability, frequency response, Bode plots
- 12-z-transform-and-discrete-systems: z-transform, difference equations, digital filters

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on

## numerical-methods — Numerical Methods

- 01-floating-point-and-errors: representation, rounding, cancellation, absolute/relative error, conditioning
- 02-root-finding: bisection, Newton's method, secant method, convergence rates
- 03-interpolation: polynomial (Lagrange/Newton), Runge's phenomenon, splines
- 04-numerical-differentiation: finite differences, truncation vs rounding error
- 05-numerical-integration: trapezoid, Simpson, error, adaptive and Gaussian quadrature
- 06-solving-linear-systems-numerically: LU decomposition, pivoting, condition number
- 07-iterative-methods: Jacobi, Gauss–Seidel, convergence
- 08-ode-solvers: Euler, improved Euler, Runge–Kutta 4, step size, stiffness
- 09-optimization-algorithms: gradient descent, Newton's method in nD, line search
- 10-eigenvalue-algorithms: power iteration, inverse iteration, QR algorithm (idea)
- 11-monte-carlo-methods: random sampling, Monte Carlo integration, error ~ 1/√N

**Mixed problems**
- 99-mixed-problems: harder problems that combine several lessons (and earlier modules); each lists what it builds on
