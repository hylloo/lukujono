/* Lukujono: satunnaisten lukujonotehtävien generaattori.
 * Toimii selaimessa (klassinen skripti, window.Lukujono) ja Nodessa (require).
 * Ei riippuvuuksia, ei verkkoa.
 */
(function (root) {
  'use strict';

  var ALUE_MIN = 0;
  var ALUE_MAX = 10;
  var ASKEL = 1;
  var SUUNNAT = { 1: 1, 2: -1 }; // taso 1: eteenpäin, taso 2: taaksepäin

  function kokonaisluku(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function sekoita(rng, lista) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  /* generoiTehtava(taso, rng, edellinen)
   * taso: 1 (eteenpäin) tai 2 (taaksepäin)
   * rng: funktio, joka palauttaa [0, 1) -luvun
   * edellinen: null tai edellisen tehtävän { avain, paikka }
   */
  function generoiTehtava(taso, rng, edellinen) {
    if (taso !== 1 && taso !== 2) {
      throw new Error('tuntematon taso: ' + taso);
    }
    if (typeof rng !== 'function') {
      throw new Error('rng puuttuu');
    }
    var suunta = SUUNNAT[taso];
    var ed = edellinen || {};

    for (var yritys = 0; yritys < 100; yritys++) {
      var pituus = rng() < 0.5 ? 4 : 5;
      var tyyppi = rng() < 0.5 ? 'puuttuva' : 'seuraava';

      var alku;
      if (suunta === 1) {
        alku = kokonaisluku(rng, ALUE_MIN, ALUE_MAX - (pituus - 1));
      } else {
        alku = kokonaisluku(rng, ALUE_MIN + (pituus - 1), ALUE_MAX);
      }

      var luvut = [];
      for (var i = 0; i < pituus; i++) {
        luvut.push(alku + suunta * i);
      }

      var puuttuvaIndeksi;
      if (tyyppi === 'seuraava') {
        puuttuvaIndeksi = pituus - 1;
      } else {
        puuttuvaIndeksi = kokonaisluku(rng, 1, pituus - 2);
      }

      var oikea = luvut[puuttuvaIndeksi];
      var jono = luvut.slice();
      jono[puuttuvaIndeksi] = null;

      // Harhauttajat: oikea +-1, +-2, +-3 alueella 0-10.
      var ehdokkaat = [];
      for (var d = 1; d <= 3; d++) {
        var pienempi = oikea - d;
        var suurempi = oikea + d;
        if (pienempi >= ALUE_MIN) ehdokkaat.push(pienempi);
        if (suurempi <= ALUE_MAX) ehdokkaat.push(suurempi);
      }
      var harhauttajat = sekoita(rng, ehdokkaat).slice(0, 3);
      if (harhauttajat.length < 3) continue;

      var vaihtoehdot = sekoita(rng, harhauttajat.concat([oikea]));
      var oikeaIndeksi = vaihtoehdot.indexOf(oikea);

      // Oikea vastaus ei samaan paikkaan kahdesti peräkkäin.
      if (typeof ed.paikka === 'number' && oikeaIndeksi === ed.paikka) {
        var kohde = kokonaisluku(rng, 0, 2);
        if (kohde >= oikeaIndeksi) kohde += 1;
        vaihtoehdot[oikeaIndeksi] = vaihtoehdot[kohde];
        vaihtoehdot[kohde] = oikea;
        oikeaIndeksi = kohde;
      }

      var avain = jono.join(',') + '|' + puuttuvaIndeksi + '|' + suunta;
      if (avain === ed.avain) continue;

      return {
        taso: taso,
        suunta: suunta,
        askel: ASKEL,
        pituus: pituus,
        tyyppi: tyyppi,
        jono: jono,
        puuttuvaIndeksi: puuttuvaIndeksi,
        oikea: oikea,
        vaihtoehdot: vaihtoehdot,
        oikeaIndeksi: oikeaIndeksi,
        avain: avain
      };
    }
    throw new Error('tehtävän arvonta epäonnistui');
  }

  root.Lukujono = {
    ALUE_MIN: ALUE_MIN,
    ALUE_MAX: ALUE_MAX,
    ASKEL: ASKEL,
    generoiTehtava: generoiTehtava
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.Lukujono;
}
