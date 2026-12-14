/* Algoritmos de ordenamiento como generadores: cada yield es una operación básica (una comparación o un movimiento).
   Cada uno ordena el arreglo a en el lugar y lleva la cuenta en st.cmp (comparaciones) y st.mov (movimientos). Sin DOM. */
(function (raiz) {
  "use strict";
  function* burbuja(a, st) {
    var n = a.length, cambio, i, j, t;
    for (i = 0; i < n - 1; i++) {
      cambio = false;
      for (j = 0; j < n - 1 - i; j++) {
        st.cmp++; yield { c: [j, j + 1] };
        if (a[j] > a[j + 1]) { t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; st.mov++; cambio = true; yield { m: [j, j + 1] }; }
      }
      if (!cambio) return;
    }
  }
  function* seleccion(a, st) {
    var n = a.length, i, j, min, t;
    for (i = 0; i < n - 1; i++) {
      min = i;
      for (j = i + 1; j < n; j++) { st.cmp++; yield { c: [j, min] }; if (a[j] < a[min]) min = j; }
      if (min !== i) { t = a[i]; a[i] = a[min]; a[min] = t; st.mov++; yield { m: [i, min] }; }
    }
  }
  function* insercion(a, st) {
    var n = a.length, i, j, v;
    for (i = 1; i < n; i++) {
      v = a[i]; j = i - 1;
      while (j >= 0) {
        st.cmp++; yield { c: [j, j + 1] };
        if (a[j] > v) { a[j + 1] = a[j]; st.mov++; yield { m: [j + 1] }; j--; } else break;
      }
      if (j + 1 !== i) { a[j + 1] = v; st.mov++; yield { m: [j + 1] }; }
    }
  }
  function* shell(a, st) {
    var n = a.length, gaps = [701, 301, 132, 57, 23, 10, 4, 1].filter(function (g) { return g < n; }), k, i, j, v, g;
    if (!gaps.length) gaps = [1];
    for (k = 0; k < gaps.length; k++) {
      g = gaps[k];
      for (i = g; i < n; i++) {
        v = a[i]; j = i;
        while (j >= g) {
          st.cmp++; yield { c: [j - g, j] };
          if (a[j - g] > v) { a[j] = a[j - g]; st.mov++; yield { m: [j] }; j -= g; } else break;
        }
        if (j !== i) { a[j] = v; st.mov++; yield { m: [j] }; }
      }
    }
  }
  function* mezcla(a, st) {
    var aux = a.slice();
    function* ms(lo, hi) {
      if (hi - lo < 1) return;
      var mid = (lo + hi) >> 1, i, j, k;
      yield* ms(lo, mid); yield* ms(mid + 1, hi);
      for (k = lo; k <= hi; k++) aux[k] = a[k];
      i = lo; j = mid + 1;
      for (k = lo; k <= hi; k++) {
        if (i > mid) { a[k] = aux[j++]; }
        else if (j > hi) { a[k] = aux[i++]; }
        else { st.cmp++; yield { c: [i, j] }; if (aux[j] < aux[i]) a[k] = aux[j++]; else a[k] = aux[i++]; }
        st.mov++; yield { m: [k] };
      }
    }
    yield* ms(0, a.length - 1);
  }
  function* rapido(a, st) {
    function* qs(lo, hi) {
      if (lo >= hi) return;
      var mid = (lo + hi) >> 1, t, p, i, j;
      /* pivote al medio, llevado al final */
      if (mid !== hi) { t = a[mid]; a[mid] = a[hi]; a[hi] = t; st.mov++; yield { m: [mid, hi], p: hi }; }
      p = a[hi]; i = lo;
      for (j = lo; j < hi; j++) {
        st.cmp++; yield { c: [j], p: hi };
        if (a[j] < p) { if (i !== j) { t = a[i]; a[i] = a[j]; a[j] = t; st.mov++; yield { m: [i, j], p: hi }; } i++; }
      }
      if (i !== hi) { t = a[i]; a[i] = a[hi]; a[hi] = t; st.mov++; yield { m: [i, hi], p: i }; }
      yield* qs(lo, i - 1); yield* qs(i + 1, hi);
    }
    yield* qs(0, a.length - 1);
  }
  function* monticulo(a, st) {
    var n = a.length, i, t;
    function* baja(i, n) {
      for (;;) {
        var l = 2 * i + 1, r = l + 1, m = i;
        if (l < n) { st.cmp++; yield { c: [l, m] }; if (a[l] > a[m]) m = l; }
        if (r < n) { st.cmp++; yield { c: [r, m] }; if (a[r] > a[m]) m = r; }
        if (m === i) return;
        t = a[i]; a[i] = a[m]; a[m] = t; st.mov++; yield { m: [i, m] }; i = m;
      }
    }
    for (i = (n >> 1) - 1; i >= 0; i--) yield* baja(i, n);
    for (i = n - 1; i > 0; i--) { t = a[0]; a[0] = a[i]; a[i] = t; st.mov++; yield { m: [0, i] }; yield* baja(0, i); }
  }
  var ALGOS = [
    { id: "burbuja", nom: "Burbuja", gen: burbuja, mejor: "O(n)", medio: "O(n²)", peor: "O(n²)", mem: "O(1)", est: true, desc: "Recorre la lista comparando vecinos y los cambia si están al revés. En cada pasada el mayor sube hasta el final, como una burbuja. Se detiene si una pasada no cambia nada." },
    { id: "seleccion", nom: "Selección", gen: seleccion, mejor: "O(n²)", medio: "O(n²)", peor: "O(n²)", mem: "O(1)", est: false, desc: "Busca el menor de lo que falta y lo pone al principio. Hace pocos movimientos (como máximo n − 1), pero siempre compara casi todo con todo." },
    { id: "insercion", nom: "Inserción", gen: insercion, mejor: "O(n)", medio: "O(n²)", peor: "O(n²)", mem: "O(1)", est: true, desc: "Toma cada elemento y lo mete en su lugar entre los que ya están ordenados, como al ordenar cartas en la mano. Es muy rápido si la lista ya viene casi ordenada." },
    { id: "shell", nom: "Shell", gen: shell, mejor: "O(n log n)", medio: "depende de los saltos", peor: "O(n²)", mem: "O(1)", est: false, desc: "Es inserción con saltos: primero ordena elementos lejanos entre sí y va achicando el salto hasta 1. Así los elementos viajan rápido a su zona." },
    { id: "mezcla", nom: "Mezcla (merge)", gen: mezcla, mejor: "O(n log n)", medio: "O(n log n)", peor: "O(n log n)", mem: "O(n)", est: true, desc: "Divide la lista por la mitad, ordena cada mitad y las mezcla. Siempre hace n log n, a cambio de usar memoria extra." },
    { id: "rapido", nom: "Rápido (quicksort)", gen: rapido, mejor: "O(n log n)", medio: "O(n log n)", peor: "O(n²)", mem: "O(log n)", est: false, desc: "Elige un pivote (aquí el del medio), deja a un lado los menores y al otro los mayores, y repite en cada lado. Es de los más veloces en la práctica." },
    { id: "monticulo", nom: "Montículo (heapsort)", gen: monticulo, mejor: "O(n log n)", medio: "O(n log n)", peor: "O(n log n)", mem: "O(1)", est: false, desc: "Arma un montículo (un árbol donde cada padre es mayor que sus hijos) y va sacando el mayor para dejarlo al final. Garantiza n log n sin memoria extra." }
  ];
  /* Orden inicial. rnd() devuelve un número en [0,1). */
  function creaArreglo(n, orden, rnd) {
    var a = [], i, j, t; rnd = rnd || Math.random;
    for (i = 0; i < n; i++) a.push(i + 1);
    if (orden === "inverso") a.reverse();
    else if (orden === "casi") { var k = Math.max(2, Math.round(n * 0.05)); for (i = 0; i < k; i++) { j = Math.floor(rnd() * n); var m = Math.floor(rnd() * n); t = a[j]; a[j] = a[m]; a[m] = t; } }
    else if (orden === "pocos") { var niveles = 5; a = a.map(function () { return 1 + Math.floor(rnd() * niveles) * Math.ceil(n / niveles); }); }
    else { for (i = n - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } }
    return a;
  }
  var API = { ALGOS: ALGOS, creaArreglo: creaArreglo };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else raiz.Orden = API;
})(typeof window !== "undefined" ? window : this);
