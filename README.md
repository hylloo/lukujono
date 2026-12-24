# Lukujono

Satunnaisia lukujonotehtäviä kuusivuotiaalle. Yksi staattinen sivu, ei buildia, ei palvelinta, ei riippuvuuksia, ei tallennusta eikä analytiikkaa.

Sivu: https://hylloo.github.io/lukujono/

## Tehtävät

- Lukualue 0-10, askel 1.
- Puuttuvia numeroita on 1 tai 2. Ensimmäinen ruutu näkyy aina.
- Esim. 3, 4, ?, 6, 7 (yksi puuttuva) tai 2, ?, 4, ?, 6 (kaksi puuttuvaa).
- Tehtävä näytetään sekä ruutuina että lukujanana 0-10: ruuduissa näkyvä luku on pisteinä (yhtä monta pisteitä kuin luku, yli 5 kahdessa rivissä), puuttuva ruutu on ? ja oikein vastattu ruutu näyttää numeron vihreänä. Lukujanalla näkyvät luvut ovat pisteitä ja numerot ovat pisteiden päällä, puuttuvat ovat onttoja pisteitä (?) ja täytetyt vihreitä.
- Taso 1: eteenpäin. Taso 2: taaksepäin. Oletus taso 1, aikuinen vaihtaa oikeasta yläkulmasta.
- Puuttuvat täytetään vasemmalta oikealle: aktiivinen ruutu on sininen, odottavat harmaita. 4 vaihtoehtoa per ruutu, yksi oikea. Väärä vastaus harmaaksi, ruutu jää, saa yrittää uudelleen. Kahden väärän jälkeen näkyy vihje (+1 / −1).
- Kun kaikki puuttuvat on täytetty: vihreä kuitti ja seuraava tehtävä 1,2 sekunnin kuluttua.
- Näppäimistö: 1-4 valitsee vastauksen vasemmalta oikealle, Enter siirtyy seuraavaan tehtävään (kun kaikki puuttuvat on täytetty).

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
