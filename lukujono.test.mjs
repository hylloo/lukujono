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

function edellinenTehtavasta(t) {
  const viimeinen = t.kohdat[t.kohdat.length - 1];
  return { avain: t.avain, paikka: viimeinen.oikeaIndeksi };
}

function tarkistaTehtava(t, taso, rngNimi) {
  assert.ok(t.jono.length === 4 || t.jono.length === 5, `${rngNimi}: jonon pituus 4 tai 5`);
  assert.equal(t.taso, taso, `${rngNimi}: taso`);
  assert.equal(t.askel, 1, `${rngNimi}: askel on 1`);
  assert.equal(t.suunta, taso === 1 ? 1 : -1, `${rngNimi}: suunta`);

  // Puuttuvat: 1 tai 2, nousevassa järjestyksessä, ei ensimmäinen ruutu.
  assert.ok(Array.isArray(t.puuttuvat), `${rngNimi}: puuttuvat on taulukko`);
  assert.ok(t.puuttuvat.length >= 1 && t.puuttuvat.length <= 2, `${rngNimi}: 1 tai 2 puuttuvaa, oli ${t.puuttuvat.length}`);
  for (let g = 0; g < t.puuttuvat.length; g++) {
    const i = t.puuttuvat[g];
    assert.ok(Number.isInteger(i) && i >= 1 && i <= t.jono.length - 1, `${rngNimi}: puuttuva indeksi ${i}`);
    if (g > 0) assert.ok(i > t.puuttuvat[g - 1], `${rngNimi}: puuttuvat nousevassa järjestyksessä`);
  }
  const nollat = t.jono
    .map((x, i) => (x === null ? i : -1))
    .filter((i) => i >= 0);
  assert.deepEqual(nollat, t.puuttuvat, `${rngNimi}: nollat ovat puuttuvat`);

  // Kohdat: yksi per puuttuva, samassa järjestyksessä.
  assert.equal(t.kohdat.length, t.puuttuvat.length, `${rngNimi}: kohdat ja puuttuvat saman mittaiset`);
  const taytetty = t.jono.slice();
  for (let g = 0; g < t.kohdat.length; g++) {
    const k = t.kohdat[g];
    assert.equal(k.indeksi, t.puuttuvat[g], `${rngNimi}: kohdan indeksi`);
    assert.ok(Number.isInteger(k.oikea), `${rngNimi}: oikea kokonaisluku`);
    taytetty[k.indeksi] = k.oikea;

    assert.equal(k.vaihtoehdot.length, 4, `${rngNimi}: 4 vaihtoehtoa`);
    assert.equal(new Set(k.vaihtoehdot).size, 4, `${rngNimi}: vaihtoehdot uniikkeja`);
    for (const v of k.vaihtoehdot) {
      assert.ok(Number.isInteger(v), `${rngNimi}: vaihtoehto kokonaisluku`);
      assert.ok(v >= ALUE_MIN && v <= ALUE_MAX, `${rngNimi}: vaihtoehto alueella 0-10: ${v}`);
    }
    assert.ok(k.vaihtoehdot.includes(k.oikea), `${rngNimi}: oikea on mukana`);
    assert.equal(k.vaihtoehdot[k.oikeaIndeksi], k.oikea, `${rngNimi}: oikeaIndeksi`);
    if (g > 0) {
      assert.notEqual(
        k.oikeaIndeksi,
        t.kohdat[g - 1].oikeaIndeksi,
        `${rngNimi}: vastauspaikka ei toistu peräkkäisissä kohdissa`
      );
    }
  }

  // Täytetty jono on aidosti askelen mukainen ja alueella 0-10.
  for (const luku of taytetty) {
    assert.ok(Number.isInteger(luku), `${rngNimi}: kokonaisluku ${luku}`);
    assert.ok(luku >= ALUE_MIN && luku <= ALUE_MAX, `${rngNimi}: luku alueella 0-10: ${luku}`);
  }
  for (let i = 1; i < taytetty.length; i++) {
    assert.equal(taytetty[i] - taytetty[i - 1], t.suunta, `${rngNimi}: askel jonossa`);
  }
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
      edellinen = edellinenTehtavasta(t);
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
        assert.notEqual(
          t.kohdat[0].oikeaIndeksi,
          edellinen.paikka,
          `taso ${taso}, kierros ${i}: tehtävän ensimmäinen kohta`
        );
      }
      edellinen = edellinenTehtavasta(t);
    }
  }
});

test('sekä yksi että kaksi puuttuvaa numeroa esiintyvät', () => {
  for (const taso of [1, 2]) {
    const rng = siemenRng(4242 + taso);
    const maarat = new Set();
    let edellinen = null;
    for (let i = 0; i < 50; i++) {
      const t = Lukujono.generoiTehtava(taso, rng, edellinen);
      maarat.add(t.puuttuvat.length);
      edellinen = edellinenTehtavasta(t);
    }
    assert.deepEqual([...maarat].sort(), [1, 2], `taso ${taso}`);
  }
});

test('puuttuva voi olla keskellä tai lopussa', () => {
  const rng = siemenRng(31337);
  let keskella = false;
  let lopussa = false;
  let edellinen = null;
  for (let i = 0; i < 200; i++) {
    const t = Lukujono.generoiTehtava(1, rng, edellinen);
    edellinen = edellinenTehtavasta(t);
    if (t.puuttuvat.length === 1) {
      if (t.puuttuvat[0] === t.jono.length - 1) lopussa = true;
      else keskella = true;
    }
  }
  assert.ok(keskella, 'keskellä puuttuva puuttuu otoksesta');
  assert.ok(lopussa, 'lopussa puuttuva puuttuu otoksesta');
});

test('20 tehtävän otos käyttää kaikkia 4 vastauspaikkaa', () => {
  const rng = siemenRng(20261224);
  let edellinen = null;
  const paikat = new Set();
  for (let i = 0; i < 20; i++) {
    const t = Lukujono.generoiTehtava(1, rng, edellinen);
    for (const k of t.kohdat) paikat.add(k.oikeaIndeksi);
    edellinen = edellinenTehtavasta(t);
  }
  assert.equal(paikat.size, 4, `paikat: ${[...paikat].join(',')}`);
});

test('tuntematon taso heittää virheen', () => {
  assert.throws(() => Lukujono.generoiTehtava(3, siemenRng(1), null));
});
