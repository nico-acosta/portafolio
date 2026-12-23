/* Cuerda pulsada por guía de onda (Karplus-Strong extendido): púa, posición de pulsación, brillo y afinación fraccionaria.
   gcc -O3 -march=native -ffast-math -shared -fPIC -o cuerda.so cuerda.c */
#include <stdlib.h>
#include <math.h>
#include <string.h>
static unsigned s = 1;
static double azar(void) { s = s * 1664525u + 1013904223u; return (s >> 8) / 8388608.0 - 1.0; }
void cuerda(double f, double sr, int n, double t60, double brillo, double pos, double dureza, unsigned sem, float *out) {
  s = sem * 2654435761u + 1; double per = sr / f; double a = brillo; /* filtro de lazo de un polo: y = (1-b)x + b y1 */
  double b = 1.0 - a, ret = b / (1 - b); int N = (int)floor(per - ret - 0.3); if (N < 2) N = 2; double fr = per - ret - N, c = (1 - fr) / (1 + fr);
  double g = pow(10.0, -3.0 / (f * t60)); double *d = calloc(N, sizeof(double)); int P = (int)(N * pos); if (P < 1) P = 1;
  double lp = 0; for (int i = 0; i < N; i++) { double tri = i < P ? (double)i / P : (double)(N - i) / (N - P); lp += dureza * (azar() - lp); d[i] = lp * 0.75 + (tri - 0.5) * 0.9; }
  double m = 0; for (int i = 0; i < N; i++) m += d[i]; m /= N; for (int i = 0; i < N; i++) d[i] -= m;
  double y1 = 0, ax = 0, ay = 0; int k = 0;
  for (int i = 0; i < n; i++) { double x = d[k]; out[i] = (float)x; y1 = (1 - b) * x + b * y1; double v = y1 * g, o = c * v + ax - c * ay; ax = v; ay = o; d[k] = o; if (++k >= N) k = 0; }
  free(d);
}
