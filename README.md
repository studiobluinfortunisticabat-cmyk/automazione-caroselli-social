# automazione-caroselli-social

Genera i caroselli social di Studio Primi da un file di contenuti.

## Uso

Serve Node.js con Playwright e Chromium.

```bash
node genera.js contenuti/G06.json
```

In `output/<id>/` crea:

- il PDF del carosello, da caricare su LinkedIn;
- le stesse pagine in PNG 1080x1350, per Instagram, Facebook e TikTok;
- `testi.md`, con le didascalie e i punti da verificare.

Se un testo non sta nella slide, il generatore si ferma e indica quale.

## Cartelle

- `contenuti/`: un file JSON per carosello. `**testo**` mette in evidenza, `\n` va a capo.
- `assets/`: logo e font Poppins (licenza OFL inclusa).
- `caroselli-pronti/`: PDF di "7 errori", creato da slide esistenti e non rigenerabile da qui.
- `output/`: file generati, esclusi da Git.

## Stato

- "Incidente con lesioni" (`G06`): approvato, uscita confermata martedì 5 gennaio 2027 alle 18:30. LinkedIn: programmato in Buffer. Facebook, Instagram e TikTok: da programmare.
- "6 fasi di una pratica" (`G10`): bozza da approvare.
- Buffer: collegato, per ora solo con LinkedIn. Mancano Facebook, Instagram e TikTok.
