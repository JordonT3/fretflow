# Fretflow

**Free, open-source guitar learning and worship music toolkit.**

Fretflow brings fretboard exploration, chord learning, transposition, and focused practice into one accessible workspace. It is designed for beginners, students, self-taught guitarists, and musicians preparing for rehearsals and worship sets. No account, paid subscription, or backend is required.

## Features

- **Interactive fretboard:** explore eight scales and four tunings with up to 22 frets; switch between note names, interval degrees, and dots. Select any fret to see its pitch and relationship to the scale.
- **Music theory:** study scale notes, intervals, and diatonic triads for seven-note scales.
- **Chord explorer:** select a root and nine chord qualities; view chord tones and standard-tuning open/movable diagrams.
- **Chord transposer:** paste chord symbols, select original and target keys, preserve chord extensions and slash basses, and copy or download the result.
- **Capo helper:** find which chord-shape key produces the desired sounding key for any capo position.
- **Practice:** quiz yourself on fretboard notes, use a visual and audible metronome, and log practice time locally.

## Run locally

Requires a modern browser and Python 3. There are no runtime dependencies.

```sh
git clone https://github.com/JordonT3/fretflow-.git
cd fretflow-
npm start
```

Open **http://localhost:8000**. Alternatively, run `python3 -m http.server 8000` from the project directory without installing Node.

## Tests

With Node.js 20 or newer:

```sh
npm test
```

The tests verify note and enharmonic conversion, scale construction, diatonic triads, chord transposition, formatting preservation, and chord voicing pitch classes.

## Deploy

This is a static web application. On GitHub Pages, select **Settings → Pages → Deploy from a branch**, choose `main` and `/ (root)`, and save. It can also be hosted on any static hosting service. No API keys are needed.

## Privacy and accessibility

Practice sessions are stored in the browser's local storage. They are not sent to a server or synchronized across devices. The app supports keyboard navigation, visible focus indicators, labeled controls, and a horizontally scrollable fretboard.

Fretflow uses pitch-class notation, not strict harmonic spelling for every key (for example, F♯ may appear instead of G♭ or E♯ depending on your selected accidentals). Chord diagrams are in standard tuning. The transposer accepts chord-only text, rather than automatically detecting chords in lyrics.

## Contributing

Ideas, bug reports, documentation improvements, and code contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). The long-term goal is to build a community-maintained, free educational resource for musicians.

## Roadmap

- More tunings and chord voicings, including finger assignments
- Expanded theory lessons and exercises
- Custom practice routines and progress insights
- Improved contextual note spelling
- Community-contributed lessons and practice materials

Licensed under the [MIT License](LICENSE).
