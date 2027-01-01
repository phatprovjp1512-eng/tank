# Another body

`--body DIR` before the command takes the files of another folder: `python3 paper_doll.py --body my_body dress ...`

- `body.png`: 512 x 448, the same rows and columns, transparent, hard edges. It wears underwear in turquoise (each pixel: blue more than 60 over red, green more than 40 over red, blue over 85) and is bald and without a face.
- `body.json`: `stand` (walking picture with the feet together), `split` and `lift` (what comes up in which picture), and for each pose `row`, `col`, `root` (the pixel that stays in place: hip or feet), `hand` (where a thing is held), `behind` (seen from the back), `seated`.

**Every garment belongs to exactly one body.** Settle the body before the first garment is painted.

## Other proportions, by code

Lengths and radii are the numbers in `A` and `body()` of `kit/figure.py`. Change them, then make body and wardrobe again: all samples follow.
