# Kids Type

**Let them press every key.**

Kids love typing on a real computer. Parents worry about what they will click, delete or break. Kids Type turns the browser into a full-screen page where every key makes a letter and a sound, first words come to life, and only a grown-up knows the way out.

## How it works

- **Every key does something.** Letters appear big and in color. Each press plays a different note.
- **`Esc` and `F1` to `F12`** each have a picture and a tune: ghost, rocket, rainbow, ice cream, butterfly, balloon, robot, frog, octopus, cupcake, bee, mushroom, crown.
- **`Shift`, `Ctrl`, `Alt`, `Windows`/`⌘` and `Caps Lock`** make letters jump, the cursor flip, letters wobble, confetti fly and colors change. Arrows and the rest leave a cut-out shape.
- **Words come to life, in English and Serbian.** `dog` or `pas`, `sun` or `sunce`, `smile` or `osmeh` turn into a picture, even inside a mash like `KJDOG`. Serbian works with or without accents, and in Cyrillic. Other first words get confetti.
- **Animals make their sound:** dog, cat, bird, duck, cow, pig, sheep, frog and bee. Fish and octopus bubble, and the car honks.
- **Serbian words are spoken in Serbian** from recordings in `public/speech/sr`, so no Serbian voice is needed on the computer.
- **Letters mix three typefaces** at random, in three sizes: S, M and L.
- **Eleven crayons.** Draw anywhere on the page while typing. The eraser removes crayon, never letters.
- **Five instruments:** piano, xylophone, guitar, drums and shaker. Play them by touch or with the keyboard, or pick one of four public-domain tunes.
- **English and Serbian interface**, chosen on the start screen.
- **Full pages turn by themselves** and are kept for the parent, who can save them as PNG, JPEG or SVG, or print them. The last five are kept. In the SVG, letters are outlines, so it opens the same everywhere.
- **The way out:** hold `Esc` for about a second. The reminder in the top right corner pulses every five seconds.

## Browser or app

In the browser, Kids Type runs full screen and blocks ordinary shortcuts. In Chrome and Edge it also captures most system keys. No website can block everything. If full screen is lost, play carries on and the next key or click brings it back.

The desktop app locks more: app switching, closing and quitting are off while a child plays. `Ctrl + Alt + Del` on Windows, and the brightness, volume and power keys on a Mac, belong to the system and still work.

Pages are stored only on the computer they were made on. Nothing is uploaded, so keeping them costs nothing.

## Run it

```bash
npm install
npm run dev
```

To release the desktop app, raise the version in `desktop/package.json` and push to the `desktop-release` branch. GitHub builds the Mac and Windows files, tries to break out of the app, and puts them on the Releases page.

## Code

- `components/StartScreen.tsx`, `Hero.tsx`, `LaptopPage.tsx`, `Keyboard.tsx`: the start page, the live page on the laptop, and the keyboard that shows what each key does
- `components/Playground.tsx`: keys, words, crayons, page turns and the way out
- `components/Sheet.tsx`: a page and its animations
- `lib/words.ts`: words and the pictures they show
- `lib/art.ts`: the drawings
- `lib/sound.ts`: notes, tunes and speech
- `lib/animals.ts`: animal voices
- `lib/export.ts`: PNG, JPEG and print
- `lib/music.ts` and `components/Instruments.tsx`: instruments and tunes
- `lib/i18n.ts`: every text, in English and Serbian
- `desktop/`: the Mac and Windows app

## Credits

The start photograph was made with an AI image model; the page on its laptop is drawn live by the game. Typefaces: Familjen Grotesk, Grandstander, Alfa Slab One and Nunito, all under the SIL Open Font License. The Serbian recordings are computer-generated with [Supertonic](https://github.com/supertone-inc/supertonic). Its closest language is Croatian, so the words are Serbian and the accent may lean Croatian.

The signature on saved drawings is set in Caveat (SIL Open Font License). `lib/signature.ts` turns it into an outline, so the preview, PNG, JPEG, SVG and print are the same.
