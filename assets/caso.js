/* Funciones comunes de las páginas de caso: tema, índice y gráficos de barras. */
(function () {
  "use strict";
  var raiz = document.documentElement, graficos = [], dibujar = function () {};
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var formato = new Intl.NumberFormat("es-CL", { useGrouping: "always", maximumFractionDigits: 1 });
  function todos(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function color(n) { return getComputedStyle(raiz).getPropertyValue(n).trim(); }

  var valores = {
    id: "valores",
    afterDatasetsDraw: function (g) {
      var c = g.ctx, h = g.options.indexAxis === "y", o = g.options.plugins.valores || {};
      c.save(); c.fillStyle = color("--tinta"); c.font = '700 13px "Schibsted Grotesk", sans-serif';
      c.textAlign = h ? "left" : "center"; c.textBaseline = h ? "middle" : "bottom";
      g.data.datasets.forEach(function (d, k) {
        g.getDatasetMeta(k).data.forEach(function (b, i) {
          var v = d.data[i], t = v === 0 && o.cero ? o.cero : (o.antes || "") + formato.format(v);
          c.fillText(t, h ? b.x + 7 : b.x, h ? b.y : b.y - 5);
        });
      });
      c.restore();
    }
  };

  /* o: {h: horizontal, antes: prefijo, cero: texto para el cero, unidad: texto del globo} */
  function barras(id, etiquetas, series, o) {
    o = o || {};
    var cat = { grid: { display: false }, border: { color: color("--linea") }, ticks: { color: color("--gris"), autoSkip: false, maxRotation: 0, font: { family: '"Schibsted Grotesk"', size: 13 } } };
    var val = { display: false, beginAtZero: true, grace: "17%" };
    graficos.push(new Chart(document.getElementById(id), {
      type: "bar",
      data: { labels: etiquetas.map(function (e) { return !o.h && innerWidth < 760 ? e.split(" ") : e; }), datasets: series.map(function (s) {
        return { label: s.nombre || "", data: s.datos.slice(), backgroundColor: Array.isArray(s.color) ? s.color.map(color) : color(s.color), borderRadius: 4, maxBarThickness: o.h ? 30 : 60, categoryPercentage: 0.76, barPercentage: 0.92 };
      }) },
      options: {
        indexAxis: o.h ? "y" : "x", responsive: true, maintainAspectRatio: false, animation: quieto ? false : { duration: 550 },
        interaction: { mode: "index", axis: o.h ? "y" : "x", intersect: false },
        scales: o.h ? { y: cat, x: val } : { x: cat, y: val },
        plugins: { legend: { display: false }, valores: o, tooltip: { displayColors: series.length > 1, callbacks: {
          title: function (t) { return etiquetas[t[0].dataIndex]; },
          label: function (t) { return (t.dataset.label ? t.dataset.label + ": " : "") + (t.raw === 0 && o.cero ? o.cero : (o.antes || "") + formato.format(t.raw) + (o.unidad ? " " + o.unidad : "")); }
        } } }
      },
      plugins: [valores]
    }));
  }
  function redibujar() { graficos.forEach(function (g) { g.destroy(); }); graficos = []; dibujar(); }

  function tema(t) {
    raiz.setAttribute("data-theme", t);
    todos(".tema").forEach(function (b) { b.textContent = t === "dark" ? "Modo claro" : "Modo oscuro"; });
    try { localStorage.setItem("portafolio-tema", t); } catch (e) { /* sin almacenamiento */ }
    redibujar();
  }
  todos(".tema").forEach(function (b) { b.onclick = function () { tema(raiz.getAttribute("data-theme") === "dark" ? "light" : "dark"); }; });

  if ("IntersectionObserver" in window) {
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) todos(".indice a").forEach(function (a) { a.classList.toggle("activo", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-15% 0px -70% 0px" });
    todos("article section").forEach(function (s) { ojo.observe(s); });
  }

  window.Caso = {
    barras: barras,
    iniciar: function (f) {
      var t = null; dibujar = f || dibujar;
      try { t = localStorage.getItem("portafolio-tema"); } catch (e) { /* sin almacenamiento */ }
      tema(t === "dark" ? "dark" : "light");
      if (document.fonts) document.fonts.ready.then(redibujar);
    },
    /* Grupo de botones excluyentes: llama a f(valor) y redibuja */
    opciones: function (sel, f) {
      var bs = todos(sel + " button");
      bs.forEach(function (b) { b.onclick = function () { bs.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); f(b.dataset.v); redibujar(); }; });
    }
  };
})();
