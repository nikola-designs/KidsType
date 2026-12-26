# Kids Type

**Let them press every key.**

Kids love typing on a real computer. Parents worry about what they will click, delete or break. Kids Type turns the browser into a full-screen page where every key makes a letter and a sound, first words come to life, and only a grown-up knows the way out.

## How it works

- **Every key does something.** Letters appear big and in color. Each press plays a different note.
- **`Esc` and `F1` to `F12`** each have a picture and a tune: ghost, rocket, rainbow, ice cream, butterfly, balloon, robot, frog, octopus, cupcake, bee, mushroom, crown.
- **`Shift`, `Ctrl`, `Alt`, `Windows`/`⌘` and `Caps Lock`** make letters jump, the cursor flip, letters wobble, confetti fly and colors change. Arrows and the rest leave a cut-out shape.
- **Words come to life, in English and Serbian.** `dog` or `pas`, `sun` or `sunce`, `smile` or `osmeh` turn into a picture, even inside a mash like `KJDOG`. Serbian works with or without accents, and in Cyrillic. Other first words get confetti.
- **Animals make their sound:** dog, cat, bird, duck, cow, pig, sheep, frog and bee. Fish and octopus bubble, and the car honks.
- **Crayons.** Draw anywhere on the page while typing. The eraser removes crayon, never letters.
- **Full pages turn by themselves** and are kept for the parent.
- **The way out:** hold `Ctrl + Shift + U` (`⌘ + Shift + U` on a Mac) for about a second. The reminder in the top right corner pulses every five seconds.
- **For parents:** save any page as PNG or JPEG, or print it.

## What the browser can and cannot lock

Kids Type runs full screen and blocks ordinary shortcuts. In Chrome and Edge it also captures most system keys. No website can block everything: holding `Esc` always leaves full screen, and `Ctrl + Alt + Del` always works. If full screen is lost, play carries on and the next key or click brings it back. On many Macs the top row controls brightness and volume unless `Fn` is held. On Windows, pressing `Shift` five times can open Sticky Keys unless that shortcut is turned off.

Pages are stored only in the browser they were made in. Nothing is uploaded.

## Run it

```bash
npm install
npm run dev
```

## Code

- `components/Playground.tsx`: keys, words, crayons, page turns and the way out
- `components/Sheet.tsx`: a page and its animations
- `lib/words.ts`: words and the pictures they show
- `lib/art.ts`: the drawings
- `lib/sound.ts`: notes, tunes and speech
- `lib/animals.ts`: animal voices
- `lib/export.ts`: PNG, JPEG and print
