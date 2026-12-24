# Lukujono

Satunnaisia lukujonotehtäviä kuusivuotiaalle. Yksi staattinen sivu, ei buildia, ei palvelinta, ei riippuvuuksia, ei tallennusta eikä analytiikkaa.

Sivu: https://hylloo.github.io/lukujono/

## Tehtävät

- Lukualue 0-10, askel 1.
- Tyyppi 1: puuttuva luku jonossa (esim. 3, 4, ?, 6, 7).
- Tyyppi 2: seuraava luku (esim. 2, 3, 4, ?).
- Taso 1: eteenpäin. Taso 2: taaksepäin. Oletus taso 1, aikuinen vaihtaa oikeasta yläkulmasta.
- 4 vaihtoehtoa, yksi oikea. Väärä vastaus harmaaksi, tehtävä jää, saa yrittää uudelleen. Kahden väärän jälkeen näkyy vihje (+1 / −1).
- Oikea vastaus: vihreä kuitti ja täytetty jono, seuraava tehtävä 1,2 sekunnin kuluttua.
- Näppäimistö: 1-4 valitsee vastauksen vasemmalta oikealle, Enter siirtyy seuraavaan tehtävään (kun vastaus on oikein).

## Tiedostot

| Tiedosto | Mitä |
|---|---|
| `index.html` | koko käyttöliittymä: HTML, CSS ja UI-logiikka |
| `lukujono.js` | tehtävägeneraattori, puhdas moduuli (`window.Lukujono` selaimessa, `require` Nodessa) |
| `lukujono.test.mjs` | generaattorin testit (`node --test`) |

## Ajo paikallisesti

Avaa `index.html` selaimessa, tai aja testit:

```
node --test
```

## Julkaisu

GitHub Pages `main`-haaran juuresta. Ei workflowta.
