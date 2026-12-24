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
  var PUUTTUVIA_MIN = 1;
  var PUUTTUVIA_MAX = 2;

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
   *
   * Palauttaa: { taso, suunta, askel, pituus, jono, puuttuvat, kohdat, avain }
   * jono: luvut, puuttuvat kohdat null
   * puuttuvat: puuttuvien indeksit nousevassa järjestyksessä
   * kohdat: yksi per puuttuva, järjestyksessä: { indeksi, oikea, vaihtoehdot, oikeaIndeksi }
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
      var puuttuvienMaara = kokonaisluku(rng, PUUTTUVIA_MIN, PUUTTUVIA_MAX);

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

      // Puuttuvat indeksit: 1..pituus-1, ei ensimmäinen ruutu.
      var ehdokkaatIndeksit = [];
      for (var j = 1; j < pituus; j++) ehdokkaatIndeksit.push(j);
      var puuttuvat = sekoita(rng, ehdokkaatIndeksit)
        .slice(0, puuttuvienMaara)
        .sort(function (a, b) { return a - b; });

      var jono = luvut.slice();
      puuttuvat.forEach(function (indeksi) {
        jono[indeksi] = null;
      });

      // Kohdat vasemmalta oikealle: jokaiselle oma 4 vaihtoehdon joukko.
      var kohdat = [];
      var viimePaikka = typeof ed.paikka === 'number' ? ed.paikka : null;
      var ok = true;
      for (var g = 0; g < puuttuvat.length; g++) {
        var indeksi = puuttuvat[g];
        var oikea = luvut[indeksi];

        // Harhauttajat: oikea +-1, +-2, +-3 alueella 0-10.
        var ehdokkaat = [];
        for (var d = 1; d <= 3; d++) {
          var pienempi = oikea - d;
          var suurempi = oikea + d;
          if (pienempi >= ALUE_MIN) ehdokkaat.push(pienempi);
          if (suurempi <= ALUE_MAX) ehdokkaat.push(suurempi);
        }
        var harhauttajat = sekoita(rng, ehdokkaat).slice(0, 3);
        if (harhauttajat.length < 3) {
          ok = false;
          break;
        }

        var vaihtoehdot = sekoita(rng, harhauttajat.concat([oikea]));
        var oikeaIndeksi = vaihtoehdot.indexOf(oikea);

        // Oikea vastaus ei samaan paikkaan kahdesti peräkkäin (myös kohtien välillä).
        if (viimePaikka !== null && oikeaIndeksi === viimePaikka) {
          var kohde = kokonaisluku(rng, 0, 2);
          if (kohde >= oikeaIndeksi) kohde += 1;
          vaihtoehdot[oikeaIndeksi] = vaihtoehdot[kohde];
          vaihtoehdot[kohde] = oikea;
          oikeaIndeksi = kohde;
        }
        viimePaikka = oikeaIndeksi;

        kohdat.push({
          indeksi: indeksi,
          oikea: oikea,
          vaihtoehdot: vaihtoehdot,
          oikeaIndeksi: oikeaIndeksi
        });
      }
      if (!ok) continue;

      var avain = jono.join(',') + '|' + puuttuvat.join(',') + '|' + suunta;
      if (avain === ed.avain) continue;

      return {
        taso: taso,
        suunta: suunta,
        askel: ASKEL,
        pituus: pituus,
        jono: jono,
        puuttuvat: puuttuvat,
        kohdat: kohdat,
        avain: avain
      };
    }
    throw new Error('tehtävän arvonta epäonnistui');
  }

  root.Lukujono = {
    ALUE_MIN: ALUE_MIN,
    ALUE_MAX: ALUE_MAX,
    ASKEL: ASKEL,
    PUUTTUVIA_MIN: PUUTTUVIA_MIN,
    PUUTTUVIA_MAX: PUUTTUVIA_MAX,
    generoiTehtava: generoiTehtava
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = globalThis.Lukujono;
}
