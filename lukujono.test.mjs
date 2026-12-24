import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const Lukujono = require('./lukujono.js');

// Deterministinen rng testeille (mulberry32).
function siemenRng(siemen) {
  let a = siemen >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALUE_MIN = 0;
const ALUE_MAX = 10;

function tarkistaTehtava(t, taso, rngNimi) {
  assert.ok(t.jono.length === 4 || t.jono.length === 5, `${rngNimi}: jonon pituus 4 tai 5`);
  assert.equal(t.taso, taso, `${rngNimi}: taso`);
  assert.equal(t.askel, 1, `${rngNimi}: askel on 1`);
  assert.equal(t.suunta, taso === 1 ? 1 : -1, `${rngNimi}: suunta`);
  assert.equal(t.jono.filter((x) => x === null).length, 1, `${rngNimi}: yksi puuttuva`);

  const nollat = t.jono
    .map((x, i) => (x === null ? i : -1))
    .filter((i) => i >= 0);
  assert.deepEqual(nollat, [t.puuttuvaIndeksi], `${rngNimi}: puuttuvaIndeksi osoittaa nollaan`);

  // Kaikki luvut kokonaislukuja alueella 0-10 ja peräkkäiset eroavat askelen verran.
  const taytetty = t.jono.slice();
  taytetty[t.puuttuvaIndeksi] = t.oikea;
  for (const luku of taytetty) {
    assert.ok(Number.isInteger(luku), `${rngNimi}: kokonaisluku ${luku}`);
    assert.ok(luku >= ALUE_MIN && luku <= ALUE_MAX, `${rngNimi}: luku alueella 0-10: ${luku}`);
  }
  for (let i = 1; i < taytetty.length; i++) {
    assert.equal(taytetty[i] - taytetty[i - 1], t.suunta, `${rngNimi}: askel jonossa`);
  }

  // Tehtävätyyppi: puuttuva keskellä tai seuraava lopussa.
  if (t.tyyppi === 'seuraava') {
    assert.equal(t.puuttuvaIndeksi, t.jono.length - 1, `${rngNimi}: seuraava on viimeinen`);
  } else if (t.tyyppi === 'puuttuva') {
    assert.ok(t.puuttuvaIndeksi >= 1 && t.puuttuvaIndeksi <= t.jono.length - 2, `${rngNimi}: puuttuva keskellä`);
  } else {
    assert.fail(`${rngNimi}: tuntematon tyyppi ${t.tyyppi}`);
  }

  // Vaihtoehdot: 4 uniikkia kokonaislukua alueella, oikea mukana, oikeaIndeksi osoittaa oikeaan.
  assert.equal(t.vaihtoehdot.length, 4, `${rngNimi}: 4 vaihtoehtoa`);
  assert.equal(new Set(t.vaihtoehdot).size, 4, `${rngNimi}: vaihtoehdot uniikkeja`);
  for (const v of t.vaihtoehdot) {
    assert.ok(Number.isInteger(v), `${rngNimi}: vaihtoehto kokonaisluku`);
    assert.ok(v >= ALUE_MIN && v <= ALUE_MAX, `${rngNimi}: vaihtoehto alueella 0-10: ${v}`);
  }
  assert.ok(t.vaihtoehdot.includes(t.oikea), `${rngNimi}: oikea on mukana`);
  assert.equal(t.vaihtoehdot[t.oikeaIndeksi], t.oikea, `${rngNimi}: oikeaIndeksi`);
}

test('taso 1 ja 2: 200 arvontaa kumpikin täyttää invariantit', () => {
  for (const taso of [1, 2]) {
    for (let siemen = 1; siemen <= 200; siemen++) {
      const t = Lukujono.generoiTehtava(taso, siemenRng(siemen), null);
      tarkistaTehtava(t, taso, `taso ${taso}, siemen ${siemen}`);
    }
  }
});

test('kahta samanlaista tehtävää ei tule peräkkäin', () => {
  for (const taso of [1, 2]) {
    const rng = siemenRng(12345 + taso);
    let edellinen = null;
    for (let i = 0; i < 500; i++) {
      const t = Lukujono.generoiTehtava(taso, rng, edellinen);
      assert.notEqual(t.avain, edellinen ? edellinen.avain : null, `taso ${taso}, kierros ${i}`);
      edellinen = { avain: t.avain, paikka: t.oikeaIndeksi };
    }
  }
});

test('oikea vastaus ei ole kahdesti peräkkäin samassa paikassa', () => {
  for (const taso of [1, 2]) {
    const rng = siemenRng(777 + taso);
    let edellinen = null;
    for (let i = 0; i < 500; i++) {
      const t = Lukujono.generoiTehtava(taso, rng, edellinen);
      if (edellinen) {
        assert.notEqual(t.oikeaIndeksi, edellinen.paikka, `taso ${taso}, kierros ${i}`);
      }
      edellinen = { avain: t.avain, paikka: t.oikeaIndeksi };
    }
  }
});

test('20 tehtävän otos käyttää kaikkia 4 vastauspaikkaa', () => {
  const rng = siemenRng(20261224);
  let edellinen = null;
  const paikat = new Set();
  for (let i = 0; i < 20; i++) {
    const t = Lukujono.generoiTehtava(1, rng, edellinen);
    paikat.add(t.oikeaIndeksi);
    edellinen = { avain: t.avain, paikka: t.oikeaIndeksi };
  }
  assert.equal(paikat.size, 4, `paikat: ${[...paikat].join(',')}`);
});

test('molemmat tehtävätyypit esiintyvät otoksessa', () => {
  for (const taso of [1, 2]) {
    const rng = siemenRng(99 + taso);
    const tyypit = new Set();
    let edellinen = null;
    for (let i = 0; i < 50; i++) {
      const t = Lukujono.generoiTehtava(taso, rng, edellinen);
      tyypit.add(t.tyyppi);
      edellinen = { avain: t.avain, paikka: t.oikeaIndeksi };
    }
    assert.deepEqual([...tyypit].sort(), ['puuttuva', 'seuraava'], `taso ${taso}`);
  }
});

test('tuntematon taso heittää virheen', () => {
  assert.throws(() => Lukujono.generoiTehtava(3, siemenRng(1), null));
});
