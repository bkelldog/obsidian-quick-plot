# Quick Plot: user guide

Quick Plot draws plots of functions, curves, surfaces and vector fields from
math written the way you'd write it by hand. This guide covers everything it can do so far.

> [!tip] This page is itself a note
> Copy it into your vault and every `plot` example below renders as a live
> plot, so you can see each feature and edit the examples to experiment.

## Your first plot

Put an expression in a code block whose language is `plot`:

```plot
x^2 - 2
```

Quick Plot draws it from x = −5 to 5 and fits the y-axis to the curve. The
legend shows how your input was read, here `x² − 2`, so if Quick Plot
misunderstood something you'll see it straight away.

## Writing expressions

Write math the way you'd type it into a calculator, paste it from LaTeX, or
use Unicode symbols. All of these work:

| You write | Quick Plot reads |
|---|---|
| `2x`, `3xy`, `x(x + 1)`, `(x + 1)(x − 1)` | multiplication, with or without `*` |
| `x^2`, `x**2`, `x²` | powers |
| `e^-x`, `2^-x` | a sign can start an exponent |
| `sin x`, `sin 2x`, `ln 2x + 1` | functions without parentheses take the term after them |
| `sin x cos x` | `sin(x)·cos(x)`: a new function starts a new term |
| `sin^2 x` | `sin(x)²` |
| `sin^-1 x` | `asin(x)`, the inverse |
| `\|x − 1\|` | absolute value |
| `√x`, `sqrt x`, `\sqrt{x}`, `\sqrt[3]{x}` | roots |
| `\frac{1}{x}`, `\cdot`, `\pi`, `\left( \right)` | LaTeX, with or without `$…$` around it |
| `2πx`, `θ`, `ω`, `×`, `÷`, `−` | Unicode |
| `\omega t`, `omega t`, `\omega_0`, `V_{in}` | Greek letters and subscripts (see below) |

### Greek letters and subscripts

Write a Greek letter in any of three ways:

- **With a backslash,** as in LaTeX and KaTeX: `\omega`.
- **As the symbol:** `ω`.
- **As a plain word standing alone:** `omega`. "Alone" means no letters touch
  it: spaces, brackets, operators, a number in front (`2omega`) or a subscript
  after (`omega_0`) are all fine. With letters touching, it's an ordinary run
  of letters multiplied together: `omegat` is o·m·e·g·a·t, and `etax` is
  e·t·a·x. Write `omega t` or `\omega t` for ω·t.

- **All of the alphabet:** `\alpha` to `\omega`, and the capitals LaTeX has:
  `\Gamma \Delta \Theta \Lambda \Xi \Pi \Sigma \Upsilon \Phi \Psi \Omega`.
- **Variant forms:** `\varepsilon \vartheta \varphi \varrho \varsigma` are
  the same variables as `\epsilon \theta \phi \rho \sigma`.
- **Greek letters are always variables.** The one exception is π: `\pi`, `π`
  and the plain word `pi` are all the constant 3.14159….

Subscripts make a new variable name, as in LaTeX:

| You write | Variable |
|---|---|
| `x_0`, `x₀` | x₀ |
| `\omega_0`, `ω₀` | ω₀ |
| `V_{in}`, `x_{max}` | Vᵢₙ, xₘₐₓ |
| `R_L` | R_L (Unicode has no subscript capitals) |
| `x_1y` | x₁ · y: without braces, a subscript is one character |

A subscript can hold letters and digits, and only variables can have one.
Greek and subscripted names work everywhere a variable can go: in
expressions, parameters (`\omega_0 = 2pi`), names (`f(\sigma, \omega) = …`),
conditions (`for \theta > 0`) and `var:`.

```plot
\omega_0 = 2pi
\tau = 1.5
V(t) = e^{-t/\tau} \sin(\omega_0 t) for t >= 0
x: -1 to 6
```

### Exponents: the one rule to know

An exponent is a single term, as on a calculator. So `x^2x` means **x² · x**,
not x^(2x), and `e^-2t` means **e⁻² · t**. To put more than one term in an
exponent, use parentheses: `x^(2x)`, `e^(-2t)`.

When a power is followed directly by another factor, as in `x^2x`, a note
under the plot says how it was read:

```plot
x^2x
x: -3 to 3
```

### Small mistakes are forgiven

A missing `)` at the end is added for you, and a note says so:

```plot
sin(x + 1
```

## Several curves

Put one expression per line, or several on a line separated by `;`. Each
curve gets its own colour and legend entry.

```plot
sin x
cos x; sin^2 x
x: -2pi to 2pi
```

## Colours, thickness and dashes

Give a curve a style by adding square brackets at the end of its line, with
any of these separated by commas:

| Style | Examples |
|---|---|
| a colour name | `red`, `orange`, `amber`, `yellow`, `green`, `teal`, `cyan`, `blue`, `navy`, `skyblue`, `indigo`, `purple`, `pink`, `brown`, `gray`, `black`, `white` |
| a hex colour | `#e11d48`, `#e14` |
| a light and a dark colour | `navy / skyblue` |
| a thickness | `thin` (1), `normal` (2), `thick` (3), or a number with `px`: `1.5px`, `4px` |
| a dash pattern | `dashed`, `dotted`, `solid` |

```plot
sin x [blue, thick]
cos x [black, dashed]
sin x cos x [yellow, dotted, 3px]
e^(-x^2) [navy / skyblue, 1.5px]
x: -pi to pi
```

- **Where the brackets go:** at the very end, after any condition:
  `y = x^2 for x > 0 [red, dashed]`.
- **Brackets holding math are left alone**, so `x^2 [x + 1]` is still
  x²·(x + 1). A bare number is math too: write `3px`, not `3`.
- **Spelling with a label also works:** `color: red`, `width: 3`.
- **The legend** shows each curve's colour, thickness and dashes. End dots
  take the curve's colour and grow with its thickness.

### Styling every curve at once

| Option | What it does | Example |
|---|---|---|
| `thickness:` | the line thickness of every curve without its own | `thickness: 1.5`, `thickness: thick` |
| `colors:` (or `colours:`) | the colours used in order, instead of the defaults | `colors: teal, pink, #8b5a2b` |
| `contrast:` | `off` uses your colours exactly, without the dark-mode adjustment below | `contrast: off` |

A curve's own `[style]` wins over these. Without `colors:`, curves are red,
blue, green, amber, purple and teal, in that order.

### Dark mode

Every curve has a colour for light pages and one for dark pages, and the plot
switches between them by itself. It follows Obsidian's light and dark themes
and the light or dark theme on your published site. Elsewhere it follows the
device's setting.

- **Contrast is kept automatically.** Each colour is checked against a light
  and a dark page and kept at a contrast of at least 4.5:1, the standard
  for readable text. A colour that's too pale for a light page, like
  `yellow`, is darkened there, and one that's too dark for a dark page, like
  `black` or `navy`, is lightened there. Colours that already stand out are
  left exactly as they are.
- **To choose the dark-mode colour yourself,** write both: `[navy / skyblue]`.
  The dark one is still checked for contrast.
- **To turn the adjustment off,** add `contrast: off`. Each colour is then
  used exactly as written, in both themes.
- **Axes, tick labels, titles and the legend text** always use your theme's
  text colour.

## Naming curves

Give a curve a name with `=`, and the legend shows it:

```plot
y = x^3 - 3x
f(x) = 3x^2 - 3
x: -2.5 to 2.5
```

A name like `f(t) = …` also tells Quick Plot that `t` is the variable. A name
can also be a magnitude, like `|H(\omega)| = 1/sqrt(1 + \omega^2)`.

You can also write a name and a colon in front of an expression, like
`Position: t^2`. This doesn't work with the option names below (`x`, `y`,
`title`, …), which always mean the option.

### Using one function in another

Once a curve has a name like `f(x) = …`, other lines can use it, the way
you would on paper:

```plot
f(x) = x^2
g(x) = 2 f(x)
h(x) = f(x - 1) + 3
```

Write what goes into the function in parentheses, and it takes the place of
the function's variable: `f(x - 1)` is `(x - 1)^2`, and `f(2t)` is
`(2t)^2`. Functions can use other functions, as in `f(g(x))`, and can be
used above the line that defines them.

A function with a number in it gives a value, so it can set a parameter:

```plot
f(x) = x^2
c = f(3)
c - x
```

Functions of two variables work the same way, and make surfaces:

```plot
F(σ, ω) = 1/sqrt(σ^2 + ω^2)
|G(σ, ω)| = 2 F(σ, ω) for σ > 0
```

Names can be one letter or a word, like `gain(x) = 3x`. A function needs its
parentheses: `gain x` is an error. A one-letter name without them, like the
`x` in `y = 2x` after `x(t) = cos t`, is still the variable. A function can't
use itself, like `f(x) = f(x - 1) + 1`.

Every named function is drawn. To show only some of them, define the others
in a separate plot block.

## Parameters

Give a letter a value on its own line and use it in the curves:

```plot
a = 0.5
w = 2pi
e^(-a t) sin(w t)
x: 0 to 8
```

- **Parameters can build on earlier ones**, like `b = 3a`. A parameter must
  come after any parameter it uses, but curves can use a parameter defined
  anywhere in the block.
- **`y`, `f`, `g`, `h`, `p`, `q`, `r`, `s`, `v` and `i` are curve names**, so
  `y = 2` draws a flat line at 2 rather than defining a parameter.
- **Any other single letter** set to a plain value (`k = 2`) is a parameter.

## The x-axis variable

Quick Plot picks the variable on the x-axis for you:

1. `x`, if any line uses it.
2. Otherwise, the only letter that isn't a parameter or a constant. So
   `e^-t u(t)` is plotted against `t`.
3. If several letters are left over, `t`, `s`, `omega` and `theta` are
   preferred, in that order.

To choose it yourself, add a `var:` line:

```plot
a b
var: b
a = 3
```

## Conditions: drawing a curve only part of the way

Add a condition to draw a curve only where it holds. There are three ways to
write one, and they all mean the same thing:

| Form | Example |
|---|---|
| a word: `for`, `where`, `if` or `when` | `x^2 for x > 3` |
| curly braces, as in Desmos | `x^2 {x > 3}` |
| after a comma | `x^2, x > 3` |

```plot
x^2 for x > 3
```

What you can write in a condition:

- **One side:** `x > 3`, `x <= 2`, or flipped, `3 < x`.
- **Both sides:** `0 < x < 2pi`, `-1 <= x < 1`.
- **Combined with `and`:** `x >= 0 and x < 2`. If two bounds are on the same
  side, the tighter one wins.
- **Expressions and parameters as bounds:** `x < 2pi`, `x < a`.
- **Any comparison spelling:** `<=`, `>=`, `≤`, `≥`, and LaTeX `\le`,
  `\leq`, `\ge`, `\geq`, `\lt`, `\gt`.

Where a condition cuts a curve off, Quick Plot draws a dot: **filled** if the
end point is included (`≤`, `≥`) and **hollow** if it isn't (`<`, `>`). The
legend shows the condition after the expression.

### Piecewise functions

Write each piece on its own line, with its condition:

```plot
y = x^2 for x < 0
y = x for 0 <= x < 1
y = 2 - x for x >= 1
x: -2 to 3
```

### How conditions affect the x-axis

Without an `x:` line, the x-axis widens or moves to take in every curve's
condition, plus a small margin:

- `x^2 for x > 3` alone shows about 3 to 13. A one-sided condition reaches 10
  units past its bound.
- `0 < x < 1` alone shows just 0 to 1.
- A curve with no condition still asks for −5 to 5, so mixing one in widens
  the axis to cover that too.

With an `x:` line, the axis is exactly what you asked for, and each curve is
drawn only where its condition and the axis overlap.

## Shading, points and lines

Lines starting with `fill`, `point`, `label`, `vline` or `hline` add to the
plot instead of drawing a curve. They work in 2D plots only.

### Shading an area

`fill` shades the area between a curve and the x-axis, the way an integral
is drawn. Add an interval to shade part of the way:

```plot
f(x) = x^2
fill f(x), 0 to 2
x: -1 to 3
```

Give two curves to shade the area between them:

```plot
sin x
cos x
fill sin x, cos x, pi/4 to 5pi/4
x: 0 to 2pi
```

- The interval can be written like a range (`0 to 2`, `[0, pi]`, `-1..1`) or
  like a condition (`fill x^2 for 0 < x < 1`). Without one, the whole plot
  is shaded.
- `fill` only shades. Write the curve on its own line too if you want its
  edge drawn.
- The shading takes the colour of the curve it shades when that curve is
  plotted, or the first curve's colour otherwise. Give it a colour of its own
  with a style: `fill x^2, 0 to 1 [green]`.
- Area below the x-axis is shaded in a second colour (blue, or red when
  the curve is blue), as in a textbook's signed area. `[unsigned]` shades it
  all in one colour. Shading between two curves is always one colour.
- It stops where a curve is undefined, so `fill sqrt(x), -1 to 4` shades
  from 0.
- `shade` means the same as `fill`.

### Points and labels

`point` draws a dot. Put a label in quotes after it, and list several points
with commas:

```plot
x^3 - 3x
point (1, -2) "min", (-1, 2) "max"
x: -2.5 to 2.5
```

- Coordinates can use parameters and functions:
  `point (2, f(2)) "f(2)"`.
- A label goes above and to the right of its point, or wherever there's room
  near an edge. Choose with `[above]`, `[below]`, `[left]` or `[right]`.
- `[open]` draws a hollow dot, as for a value a curve leaves out:
  `point (0, 1) [open]`.
- `label (3, 2) "text"` writes text centred at a spot, with no dot.
- Points and labels are drawn in your text colour unless you give them one:
  `point (1, 2) "peak" [red]`.

### Vertical and horizontal lines

`vline` and `hline` draw dashed lines across the plot, for asymptotes,
bounds and thresholds. A label in quotes goes at the line's end:

```plot
1/(x - 1)
vline x = 1 "x = 1" [red]
hline y = 0
```

- `vline x = 1` and `vline 1` mean the same, and so do `hline y = 2` and
  `hline 2`.
- List several with commas: `vline x = -pi, x = pi`.
- Styles work as for curves, so `[solid]`, `[thick]` or a colour change the
  line.

Points and horizontal lines widen the y-axis so they show. Anything outside
the x-axis range isn't drawn.

## Calculus: derivatives, tangents and Riemann sums

### Derivatives

A prime after a function's name is its derivative, for functions you define
and built-in ones alike:

```plot
f(x) = x^3 - 3x
f'(x)
f''(x)
x: -2.5 to 2.5
```

- `f'(2x)` is f′ evaluated at 2x, as in calculus, not the derivative of f(2x).
- Use `'` or `′`. `sin'(x)` is cos x.
- Derivatives are worked out exactly, not estimated, so they can be used
  anywhere an expression can: `g(x) = f'(x)^2`.
- A jump differentiates to an impulse, as in a signals course: the
  derivative of `u(t)` is `\dirac(t)`, and of `|t|` is `sgn(t)`. `floor`,
  `ceil` and `round` have derivative 0 between their jumps.

```plot
x(t) = u(t) - u(t - 2)
y(t) = x'(t)
x: -1 to 3
```

### Tangent lines

`tangent f(x) at a` draws the tangent line at x = a, dashed, with a dot
where it touches the curve. The legend gives its equation:

```plot
f(x) = sin x
tangent f(x) at pi/4
x: -pi to pi
```

- `at x = 1` and `at 1` mean the same.
- Style it like a curve, `tangent x^2 at 1 [red, solid]`, or replace the
  legend entry with your own text in quotes: `tangent x^2 at 1 "slope 2"`.

### Riemann sums

`riemann f(x), a to b, n` draws n rectangles approximating the area under
f from a to b:

```plot
x^2/4 + 1
riemann x^2/4 + 1, 0 to 4, 8 [mid]
x: -0.5 to 4.5
```

- The height of each rectangle comes from its left edge by default. Choose
  with `[left]`, `[right]`, `[mid]`, or `[trapezoid]` for the trapezoid rule.
- `n = 8` and `8` mean the same. Up to 1000 pieces.
- Rectangles below the x-axis are shaded in a second colour, as `fill` does;
  `[unsigned]` turns that off.

## Discrete-time signals

Square brackets make a signal discrete: it's drawn as stems at each whole
number, as in a DSP textbook.

```plot
x[n] = 0.8^n u[n]
x: -3 to 12
```

- A curve is discrete when its name has brackets, `x[n] = …`, when it uses
  brackets after a name, as in `u[n]`, or when it's styled `[stem]`:
  `cos(pi n / 4) [stem]`.
- `\dirac[n]` is the discrete impulse δ[n]: 1 at n = 0 and 0 elsewhere.
- Discrete signals defined with brackets can be used in other lines:
  `y[n] = x[n] - x[n - 1]`.
- Discrete and continuous curves can share a plot, so a sampled signal can
  sit on top of the signal it came from.
- A discrete signal can have up to 2000 stems; set the range with `x:`.

```plot
x[n] = cos(pi n / 4) [stem]
y[n] = \dirac[n] - \dirac[n - 3] [stem]
x: -2 to 10
```

## Complex numbers and Bode plots

`j` (or `i`) is the imaginary unit, so a transfer function can be written
directly. A plot needs real numbers, so take its magnitude, angle or a
part:

| Function | Gives |
|---|---|
| `abs(z)`, `\|z\|` | magnitude |
| `dB(z)` | magnitude in decibels, 20 log₁₀\|z\| |
| `arg(z)`, `angle(z)` | angle in radians, from −π to π |
| `deg(θ)` | radians to degrees: `deg(arg(z))` |
| `Re(z)`, `Im(z)` | real and imaginary parts |
| `conj(z)` | complex conjugate |

```plot
|H(jω)| = dB(1/(1 + jω/10))
x: 0.1 to 1000 log
xlabel: \omega (rad/s)
ylabel: |H(j\omega)| (dB)
```

- `jω`, `j omega` and `j*w` all work.
- A value that stays complex, like `1 + j x`, isn't drawn.
- To use `j` or `i` as an ordinary variable, give it a value (`j = 3`) or
  name it in `var:`.
- A label like `H(jω)` is shown as written.

### Log axes

Put `log` before or after a range to make that axis logarithmic, with ticks
at powers of 10 and fainter grid lines between:

```plot
1/x^2
x: 0.1 to 100 log
y: 0.0001 to 100 log
```

- `x: log 0.1 to 1000` works too.
- Without a range, `xscale: log` or `yscale: log` makes the axis
  logarithmic and fits it. A log x-axis with no range shows 0.01 to 100.
- A log axis has to start above 0. Values at or below 0 aren't drawn on a
  log y-axis.
- Impulses can't go on a log y-axis, since they rise from 0.

## Parametric and polar curves

A pair in parentheses is a parametric curve, (x(t), y(t)):

```plot
(cos 3t, sin 2t)
```

`r = …` using θ (or φ) is a polar curve:

```plot
r = cos(2θ)
```

- The curve runs over 0 to 2π unless a condition says otherwise:
  `(t cos t, t sin t) for 0 <= t <= 6pi`.
- A parametric curve uses one variable besides its parameters. Any letter
  works: `(cos s, sin s)`.
- Name one like any curve: `c(t) = (cos t, sin t)`, or `r(θ) = 1 + cos θ`.
- Drawn alone, parametric and polar curves keep their shape: one unit is
  as long across as up, so a circle is round. Mixed with ordinary curves,
  the axes fit everything, and you can set them with `x:` and `y:`.

## Equations: implicit curves

An equation in x and y draws the curve where it holds, even when it isn't
a function of x:

```plot
x^2 + y^2 = 1
x^2/4 + y^2 = 1
```

- Any equation whose left side isn't a name is read this way:
  `y^2 = x^3 - x + 1`, `x^2 - y^2 = 1`, `sin(x y) = 0.5`.
- So is one with y on both sides, `y = y^2 + x`, and `x = …` using y:
  `x = y^2`.
- `y = x^2` is still an ordinary curve, and `a = 2` a parameter.
- Drawn alone, the axes fit the curve, a unit as long across as up (unless
  that would squash it into a sliver). Mixed with other curves, the axes
  fit those, and you can set them with `x:` and `y:`.
- Equations can't have conditions; set the axes instead.

```plot
y^2 = x^3 - x + 1
```

## 3D plots: functions of two variables

Use both `x` and `y` in an expression and Quick Plot draws a surface,
z = f(x, y):

```plot
z = x^2 - y^2
x: -2 to 2
y: -2 to 2
```

The surface is shaded and coloured by height, from violet at the bottom to
yellow at the top, inside a box with gridded back walls. (A Quartz site can
use the "ink" scale instead, with the plugin's `gradient: ink` option: tan
through red to orange on light pages, and gray through red to cream on dark
ones.)

### Choosing the two variables

- **`x` and `y`** together always make a 3D plot. In a 2D plot, `y` is only
  ever a name (`y = x^2`), so 2D plots are unaffected.
- **Other pairs** need saying, with `var:` or with a name that lists them:

```plot
f(\sigma, \omega) = 1/sqrt(\sigma^2 + \omega^2)
x: -2 to 2
y: -2 to 2
z: 0 to 4
```

or `var: s, t` with `sin(s) cos(t)`. The first variable goes along the x-axis
and the second along the y-axis.

- **Parameters work as in 2D:** `a = 2` then `z = a x y`. Any other letter in
  a surface needs a value.

### Ranges and labels in 3D

In a 3D plot, `x:` and `y:` set the ranges of the two inputs, and `z:` sets
the height range. All three take the same forms as in 2D.

- **Without `x:` and `y:`**, both inputs run from −5 to 5.
- **Without `z:`**, the height fits the surface, ignoring spikes that shoot
  off to infinity.
- **Parts outside the `z:` range** are cut off at the top or bottom of the
  box, so a tall spike looks like a column with its top sliced off.
- **Axis labels** default to the two variable names. Set them with `xlabel:`
  and `ylabel:`, and label the height axis with `zlabel:`. A single named
  surface (`z = …`, `f(x, y) = …`) uses its name as the height label.

### Conditions in 3D

Conditions work on surfaces as they do on curves, on either variable or
both. The surface is drawn only where the condition holds, and the axes keep
their range, so you can see the part that's left out. Here's the Laplace
transform of the unit step, 1/s, which only converges for σ > 0:

```plot
|F(\sigma, \omega)| = 1/sqrt(\sigma^2 + \omega^2) for \sigma > 0
x: -2 to 2
y: -2 to 2
z: 0 to 4
resolution: high
```

Join conditions on the two variables with `and`:

```plot
x^2 - y^2 for x > -1 and -2 <= y <= 1
```

- **Ranges:** without `x:` or `y:`, the axes stay at −5 to 5 when the
  condition overlaps them, as `σ > 0` does. A condition entirely outside,
  like `x > 20`, moves the axis to fit it, as in 2D.
- **Detail:** the whole grid of faces goes on the part that's drawn, so a
  surface cut to a quarter of the box is drawn in finer detail.
- **No end dots:** unlike curves, surfaces don't mark whether the edge is
  included (`<` and `<=` look the same).

### Changing the viewing angle

`view:` takes two angles in degrees: the **elevation** (how far above the
floor you look from) and the **azimuth** (how far round you turn). The
default is `view: 28, -55`.

```plot
sin(sqrt(x^2 + y^2))
view: 50, 20
title: Ripples, seen from higher up
```

### Resolution

A surface is drawn as a grid of faces, 41 along each side by default. For
fine detail, such as a sharp peak or fast ripples, raise it with
`resolution:`:

| Value | Faces per side | Size of the plot |
|---|---|---|
| `low` | 21 | about 40 KB |
| `medium` | 41, the default | about 150 KB |
| `high` | 81 | about 600 KB |
| `max` | 151 | about 2 MB |
| a number, 10 to 200 | that many (rounded up to an odd number) | |

Higher resolutions make bigger plots, which slow down long notes and
published pages, so save `high` and `max` for the plots that need them.

```plot
f(\sigma, \omega) = 1/sqrt(\sigma^2 + \omega^2)
x: -2 to 2
y: -2 to 2
z: 0 to 4
resolution: high
```

Where a surface goes higher or lower than the box (here, the peak above 4),
it's cut off at the box's top or bottom, and faces that climb steeply near
it are split finer, so the peak's sides curve smoothly. Where it jumps
across a pole, as
`1/(x + y)` does along x = −y, the faces across the pole are left out, so
the two sides aren't joined by a wall:

```plot
f(\sigma, \omega) = 1/(\sigma + \omega)
```

### Several surfaces, and surface colours

Put one surface per line. With more than one, each gets a single colour
instead of the height colours. Give a surface its own colour the same way
as a curve, `z = x^2 + y^2 [teal]`, or set them all with `colors:`.
Thickness and dashes don't apply to surfaces. Surface colours are
contrast-adjusted for light pages, but don't switch with dark mode.

```plot
x y / 4
1 - (x^2 + y^2)/10
```

Where two surfaces cross, the faces are cut along the crossing, so the
line where they meet is drawn cleanly:

```plot
z = x^2 + y^2 - 2
z = 2 - x^2 - y^2 [orange]
x: -2 to 2
y: -2 to 2
z: -2 to 2
```

### Contours

`contour: map` draws a surface flat, as a contour map: a line at each of
about ten round heights, coloured by height and labelled with its value.

```plot
x^2 - y^2
contour: map
x: -2 to 2
y: -2 to 2
```

`contour: floor` keeps the 3D surface and draws its contours on the floor
of the box underneath:

```plot
z = sin(x) cos(y)
contour: floor
x: -3 to 3
y: -3 to 3
```

- `levels: 5` sets about how many contour lines; `levels: -1, 0, 1` sets
  the heights themselves.
- `contour: on` means the same as `contour: map`; `contour: off` is the
  default.
- A contour map is a flat plot, so it's as wide as a 2D plot.

### Transfer functions over the s-plane

A transfer function written as `H(s) = …`, with a capital letter and the
variable s, is drawn over the s-plane, with s = σ + jω: the surface is
|H(σ + jω)|.

```plot
H(s) = (s + 2)/(s^2 + 2s + 5)
x: -4 to 2
y: -4 to 4
z: 0 to 3
```

- Each pole is marked with a cross on the floor, with a dashed line rising
  through it, and each zero with a ring. Poles and zeros are found within
  the plotted σ and ω ranges.
- The jω-axis, σ = 0, is traced along the surface: that's the frequency
  response |H(jω)|.
- The z-axis is labelled |H(s)|, and the axes σ and ω. Set the ranges with
  `x:` (σ), `y:` (ω) and `z:`.
- Any capital works: `F(s)`, `G(s)`, `X(s)`. A lowercase `h(s)`, or a
  function of another letter, is an ordinary curve. `splane: on` draws
  every curve in s over the s-plane.
- With `contour: map`, it's a flat pole-zero plot with contours of |H|:

```plot
H(s) = (s + 2)/(s^2 + 2s + 5)
contour: map
```

### 3D curves and surfaces

Three coordinates in parentheses make a 3D parametric curve:

```plot
(cos t, sin t, t/(2pi)) for 0 <= t <= 6pi
```

With two variables, they make a surface, like a sphere or a torus:

```plot
(sin v cos u, sin v sin u, cos v) for 0 <= u <= 2pi and 0 <= v <= pi
```

- Each variable runs from 0 to 2π unless a condition says otherwise.
- Curves, surfaces and z = f(x, y) surfaces can share a plot; a curve
  passing behind a surface is hidden by it.
- Drawn alone, they keep their shape: a sphere is round. With a z = f(x, y)
  surface, the box fits that and can be set with `x:`, `y:` and `z:`.
- Mind `u`: written before brackets, `u(…)` is the unit step, so write
  `(2 + cos v) cos u`, not `cos u (2 + cos v)`.

### Limits of the 3D plotter

- **Conditions** can only limit each variable to a range, like `σ > 0` or
  `-1 < y < 1`. A region like `x^2 + y^2 < 1` isn't supported yet.
- **Holes:** where a surface is undefined, as `sqrt(x)` is for x < 0, it's
  left out, so the plot shows a hole.
- **Grid size:** the surface is drawn as a grid of faces. Faces that climb
  steeply, as beside a pole, are split finer automatically; for other fine
  detail, raise `resolution:` or narrow the range.
- **Painting order:** faces are painted back to front. Surfaces that cross
  are cut along the crossing, but two parametric surfaces passing through
  each other can still show small mistakes there.
- **No perspective:** the box is drawn without it, as in most textbook
  figures.

## Vector fields

A vector field draws an arrow at each point of a grid. Quick Plot only draws
one when you ask for it, in either of two ways:

- **Put a `\vec` on the name:** `\vec{F}(x, y) = …`, `\vec{F(x, y)} = …`,
  `\vec F(x, y) = …` or just `\vec{F} = …`. `\overrightarrow` and `\vv`
  work too.
- **Start the line with `field`** (or `vector field`, or `quiver`):
  `field (-y, x)` or `field F(x, y) = (-y, x)`.

```plot
\vec{F}(x, y) = -y \hat{x} + x \hat{y}
point (1, 2) "(1, 2)"
```

Without either, nothing becomes a field: `F(x, y) = -y + x` is still a
surface, and `F(x, y) = (-y, x)` is read as a parametric curve, whose error
suggests the field forms.

### Writing the components

Each of these is the same field:

| You write | |
|---|---|
| `(-y, x)` | a tuple |
| `\langle -y, x \rangle`, `⟨-y, x⟩`, `<-y, x>` | angle brackets |
| `\begin{pmatrix} -y \\ x \end{pmatrix}` | a column vector (`bmatrix` and `matrix` too), on one line |
| `-y \hat{x} + x \hat{y}` | unit vectors: `\hat{x}`, `\hat{y}`, `\hat{z}`, or `\hat{i}`, `\hat{j}`, `\hat{k}` |
| `-y x̂ + x ŷ` | Unicode unit vectors: `x̂ ŷ ẑ î ĵ k̂` |

With unit vectors, every term needs exactly one, and a direction you leave out
is 0: `2y \hat{y}` is (0, 2y).

### 2D and 3D

Two components make a field in the plane, and three a field in space, drawn
in a 3D box:

```plot
\vec{F}(x, y, z) = 2x \hat{x} - 2y \hat{y} - 2x \hat{z}
```

The variables are x, y (and z) unless the name gives others, like
`\vec{G}(u, v) = (v, -u)`.

### How the arrows are drawn

- **Length:** arrows are in proportion to the vectors, scaled so the longest
  nearly fills its grid cell. If a few vectors are far larger than the rest,
  as near a point where the field blows up, those are cut short so the others
  don't shrink to dots.
- **Colour:** a single field is coloured by the size of its vectors, on the
  same scale as a surface. Give it a colour, like `[blue]`, or draw several
  fields, and each gets one colour.
- **Where they start:** in 2D, each arrow starts at its point. In 3D, arrows
  are centred on their points so the ones at the walls stay inside the box.
- **Axes:** a 2D field alone gets axes with equal units, so a rotation looks
  round, unless you set `x:`.

Two options change the arrows:

| Option | What it does | Default |
|---|---|---|
| `density:` | arrows along each side: `sparse` (9), `normal` (17), `dense` (27), or a number from 2 to 60 | 17 in 2D, 7 per side in 3D |
| `arrows:` | `scaled` (in proportion to the vectors) or `equal` (all one length, coloured by size) | `scaled` |

```plot
field (x, y)
arrows: equal
density: sparse
```

Fields can share a plot with curves, surfaces and points. A field can't
have a condition (set where it's drawn with `x:` and `y:`), can't go on a
log axis, and a 2D field can't go in a 3D plot.

## Options

Options go on their own lines, as `name: value`, anywhere in the block. Names
aren't case sensitive.

| Option | What it does | Default |
|---|---|---|
| `x:` | the x-axis range | −5 to 5, or fitted to the conditions |
| `y:` | the y-axis range; in 3D, the second input's range | fitted to the curves; in 3D, −5 to 5 |
| `z:` | 3D only: the height range | fitted to the surfaces |
| `title:` | a title above the plot | none |
| `xlabel:` | the x-axis label | the variable's name, like *x* or *t* |
| `ylabel:` | the y-axis label | none; in 3D, the second variable's name |
| `zlabel:` | 3D only: the height axis label | the surface's name, if it has one |
| `view:` | 3D only: elevation and azimuth in degrees | `28, -55` |
| `resolution:` | 3D only: faces along each side, or `low`, `medium`, `high`, `max` | `medium` (41) |
| `grid:` | background grid lines | on |
| `legend:` | the legend | on |
| `var:` | the variable on the x-axis, or two for a 3D plot (`var: s, t`) | chosen for you |
| `thickness:` | line thickness for every curve | 2 |
| `colors:` | curve colours, in order | red, blue, green, amber, purple, teal |
| `contrast:` | `off` to use colours exactly, with no dark-mode adjustment | on |
| `density:` | vector fields only: arrows along each side, or `sparse`, `normal`, `dense` | `normal` (17) |
| `arrows:` | vector fields only: `scaled` or `equal` | `scaled` |

### Axis labels and titles

```plot
e^(-0.5t) sin(2pi t) for t >= 0
x: -1 to 8
title: Damped oscillation
xlabel: time (s)
ylabel: displacement (m)
```

A one-letter label, like the default *x*, is set in italics.

### Math in labels

Titles, axis labels, point labels and the legend understand a little LaTeX:

| Write | Shows |
|---|---|
| `V_{out}`, `x_0` | subscripts |
| `e^{-t}`, `x^2`, `e^-t` | superscripts |
| `\omega`, `\Delta t` | Greek letters: ω, Δt |
| `\le \ge \ne \pm \infty \to \cdot \times \deg` | ≤ ≥ ≠ ± ∞ → · × ° |
| `\frac{a}{b}`, `\sqrt{x}` | a/b, √x, written inline |
| `$x$`, `$f(t)$` | inside dollar signs, single letters are italic |

```plot
V_{out} = e^(-t/\tau) for t >= 0
\tau = 2
title: Discharge of $V_{out}$, \tau = 2 s
xlabel: $t$ (s)
ylabel: $V_{out}/V_0$
point (2, 0.3679) "$t = \tau$"
x: -1 to 8
```

Unicode works too: `ylabel: |H(jω)|`. A `_` or `^` with nothing after it,
or with a bracket after it as in `e^(x)`, stays as written.

### Ranges

`x:` and `y:` accept any of these:

| Write | Meaning |
|---|---|
| `-2 to 3`, `-2..3`, `[-2, 3]`, `from -2 to 3` | from −2 to 3 |
| `-1 < x < 1`, `-1 <= x <= 1` | from −1 to 1 |
| `> 3`, `x > 3` | from 3 to 13 (10 units) |
| `< 0`, `x <= 0` | from −10 to 0 |
| `0 to 2pi`, `-pi to pi` | ranges with π get π-based tick labels |
| `0.1 to 1000 log`, `log 0.1 to 1000` | a logarithmic axis (see [Log axes](#log-axes)) |

```plot
tan x
x: -2pi to 2pi
y: -5 to 5
```

Without a `y:` line, the y-axis fits the curves. If a curve shoots off to
infinity, as `tan x` and `1/x` do, the axis frames most of the curve and
ignores the tails. If a curve sits just above or below zero, the axis is
stretched to include zero, so a step or a decay shows its baseline.

### Grid and legend

```plot
|x| - 2
grid: off
legend: no
```

## Comments

Lines starting with `#`, `//` or `%` are ignored:

```plot
# a decaying exponential, switched on at t = 0
e^-t u(t)
x: -1 to 5
```

## Functions and constants

| Kind | Names |
|---|---|
| Trigonometric | `sin cos tan sec csc cot` |
| Inverse trigonometric | `asin acos atan`, also `arcsin arccos arctan` |
| Hyperbolic | `sinh cosh tanh` |
| Exponential and logarithms | `exp`, `ln` (natural), `log` (base 10), `log2` |
| Roots | `sqrt cbrt` |
| Rounding and sign | `floor ceil round sign sgn abs` |
| Several arguments | `min(a, b, …) max(a, b, …)` |
| Signals | `u(t)`, also `step(t)` and `heaviside(t)`: the unit step, with u(0) = 1 |
| | `rect(t)`: 1 for \|t\| ≤ ½, else 0 |
| | `sinc(t)`: sin(πt)/(πt), the normalised sinc |
| | `\dirac(t)`, also `dirac(t)`: the Dirac impulse, drawn as an arrow (see [Impulses](#impulses)) |
| Complex numbers | `abs arg angle Re Im conj dB deg`, with `j` or `i` (see [Complex numbers](#complex-numbers-and-bode-plots)) |
| Derivatives | `f'(x)`, `f''(x)`, `sin'(x)` (see [Derivatives](#derivatives)) |
| Constants | `pi` (or `π`), `e` |

- **Parentheses.** `sin cos tan sec csc cot`, their inverses, the hyperbolic
  functions, `exp ln log log2 sqrt cbrt arg Re Im` can be written without
  parentheses, as in `ln 2x`. The others need them, as in `floor(x)`.
- **`u` and `step` are also ordinary variables** when written without
  parentheses: `u(t)` is the unit step, but `u^2` is the variable u squared.
- **Variables.** Single letters, Greek letters (`\omega`, `ω`, `omega`) and
  subscripted names (`x_0`, `V_{in}`) are variables. `e` is always the
  constant.
- **Unknown words become letters.** A word Quick Plot doesn't know is read as
  single-letter variables multiplied together, so `cosec x` is read as
  `cos(ecx)`. The legend shows when this happens.
- **Odd roots of negatives are real:** `x^(1/3)` at −8 is −2. Other
  fractional powers of negatives are undefined and aren't drawn.

```plot
u(t) - u(t - 2)
rect(t - 4)
x: -1 to 6
```

### Impulses

`\dirac(t)` is the Dirac delta, δ(t). It has no value to draw, so it's
drawn the way textbooks draw it: an arrow from 0 up to the impulse's
weight. A weight other than 1 is written beside the arrow.

```plot
x(t) = u(t) - u(t - 2) + \dirac(t + 1) - 0.5 \dirac(t - 3)
x: -3 to 5
```

- **Where it goes.** `\dirac(t - 2)` is at t = 2. In general the impulse sits
  where the inside is zero.
- **Its weight.** The number or expression in front sets the weight:
  `3 \dirac(t - 1)` has weight 3. A factor that changes with t takes its value
  at the impulse, so `cos(t) \dirac(t - pi)` has weight cos π = −1 and points
  down.
- **Scaling inside.** `\dirac(2t - 4)` has weight ½ at t = 2, following the
  rule δ(g(t)) = δ(t − r)/|g′(r)| at each root r of g. So `\dirac(t^2 - 1)` is
  two impulses of weight ½, at −1 and 1.
- **Sums.** Impulses add to each other and to ordinary curves, as in an
  impulse train: `\dirac(t) + \dirac(t - 1) + \dirac(t - 2)`. Two impulses at
  the same place add their weights.
- **Not allowed.** An impulse can only be added, subtracted, or multiplied or
  divided by ordinary expressions. `\dirac(t)^2`, `sin(\dirac(t))`,
  `\dirac(t) \dirac(t - 1)` and `\dirac(t^2)` (which touches zero without
  crossing it) are errors, and impulses can't go in 3D plots.

The legend writes the impulse as δ. Plain `\delta` (or `δ`) is still the
Greek letter, a variable like any other.

## What the plot shows

- **Gaps and jumps.** A curve is never joined across a jump or an asymptote.
  Steps, `tan x` and `1/x` draw without false vertical lines.
- **Dots at jumps.** Where a curve jumps, a filled dot marks the value it
  takes there and a hollow dot the side it only approaches, as in a
  textbook. `u(t)` has a hollow dot at (0, 0) and a filled one at (0, 1),
  since u(0) = 1. `sgn x` gets hollow dots at −1 and 1 and a filled one at 0.
  Asymptotes get none.
- **Ends of a curve's domain.** Where a curve stops being defined, as `sqrt x`
  does at 0, the curve is drawn right up to the edge.
- **Sharp bends.** Extra points are added where a curve bends sharply, so
  narrow peaks and fast wiggles like `sin(1/x)` come out smooth.
- **Theme.** Axes and text use your theme's text colour and font, so plots
  follow light and dark mode.
- **Legend.** The legend goes in whichever corner of the plot the curves pass
  through least.
- **Colours.** Curves are coloured in order: red, blue, green, amber, purple,
  teal, then the cycle repeats, unless you style them (see
  [Colours, thickness and dashes](#colours-thickness-and-dashes)).

## When something goes wrong

If Quick Plot can't read or draw a line, it leaves that line out, draws the
rest, and shows the line number and what went wrong under the plot. For a
typing mistake, it also shows your expression, as it was read, with a `^`
under the problem:

```plot
x^2
sin(x +
```

When nothing at all can be drawn, or the plot as a whole doesn't make sense
(as when it isn't clear which variable goes on the x-axis), the message
shows instead of a plot.

Some messages you might see:

| Message | What to do |
|---|---|
| The expression ends too early | something is missing at the end, like the right side of `x +` |
| Unmatched ) | there's a `)` without a matching `(` |
| Unknown LaTeX command \foo | a LaTeX command Quick Plot doesn't know; write it in plain math instead |
| Only variables can have subscripts | a subscript after a function name, like `sin_0` |
| Unknown style "teel" | a word in the `[…]` at the end of a line isn't a colour, thickness or dash |
| min needs parentheses, like min(x) | write the function's arguments in parentheses |
| Which variable goes on the x-axis? | add a `var:` line, or give the other letters values |
| The condition uses t, but the x-axis variable is x | use the same variable in the condition as in the curve |
| … lies outside the plotted range | the curve's condition and the `x:` range don't overlap |
| … has no real values between … | the curve is undefined across the whole range, like `sqrt x` for x < 0 |
| This surface uses t, which isn't x or y | give the extra letter a value, or choose the two variables with `var:` |
| The condition uses t, but this surface's variables are x and y | use one or both of the surface's variables in the condition |
| "view:" … only applies to 3D plots | a 3D option in a 2D plot; it's ignored |
| Write the resolution as low, medium, high or max … | use one of those words or a number from 10 to 200 |
| f takes 1 argument | the function was called with a different number of values than its definition has |
| gain is a function, so it needs parentheses | write `gain(x)`, not `gain x` |
| f is defined in terms of itself | a function can't use itself; write it out instead |
| An impulse can only be added or scaled | `\dirac` is inside another function or a power; see [Impulses](#impulses) |
| An impulse's argument has to cross zero | the inside of `\dirac(…)` only touches zero, as `t^2` does |
| These functions are defined in terms of each other | two or more functions use each other in a loop |
| Write the shading as fill f(x) … | `fill` takes one or two curves, then an optional interval |
| Write a point as (x, y) … | a point's coordinates go in parentheses, like `point (1, 2)` |
| A point's position has to be a number | a coordinate uses a letter with no value; give it one, like `a = 2` |
| Give the label its text in quotes | `label` needs its text, like `label (1, 2) "peak"` |
| Shading, points, lines and tangents can only be drawn in 2D plots | remove them from the 3D plot |
| Only functions of one variable can have a prime | a prime goes after a function's name, as in `f'(x)` |
| f' needs a function of one variable | derivatives work on functions of one variable |
| Can't differentiate … | the function has no derivative Quick Plot knows, like `min` or `\dirac` |
| The curve has no tangent at … | the curve or its slope is undefined there |
| Write a Riemann sum as … | write the curve, the interval and the number of pieces |
| A discrete signal can have at most 2000 stems | narrow the range with `x:` |
| A log axis has to start above 0 | log axes can't include 0 or negative values |
| Impulses can't be drawn on a log y-axis | use a linear y-axis for impulses |
| A parametric curve runs along one variable | give the other letters values |
| The condition must be on t | a parametric curve's condition limits its parameter |
| … has no points in the plotted range | the equation's curve isn't on show; widen the axes, or check the equation |
| An equation is drawn in x and y, but this one uses t | give the other letter a value |
| Write contours as map, floor or off | the `contour:` option takes one of those |
| A 3D parametric curve runs along one variable and a surface along two | give the extra letters values |
| … can only be drawn in 2D plots | shading, points, lines, tangents and 2D curves go in 2D plots |

## Not supported yet

- conditions on 3D surfaces that mix the two variables, like `x^2 + y^2 < 1`
- plotting a data set from a table (points have to be written one by one)
- choosing the plot's size
- integrals as functions, like ∫₀ˣ f(t) dt
- complex numbers in parameters, like `a = 2 + 3j`
