/** Pure music-theory helpers; all pitch classes use C = 0. */
export const SHARPS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const FLATS = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
export const mod = n => ((n % 12) + 12) % 12;
export const noteName = (n, flats = false) => (flats ? FLATS : SHARPS)[mod(n)];
export function pitchClass(name) {
  const match = /^([A-Ga-g])([#b♯♭]{0,2})$/.exec(name.trim());
  if (!match) return null;
  return mod(SHARPS.indexOf(match[1].toUpperCase()) + [...match[2]].reduce((n,c)=>n+(c==='b'||c==='♭'?-1:1),0));
}
export const TUNINGS = {
  Standard: [40,45,50,55,59,64],
  'Drop D': [38,45,50,55,59,64],
  DADGAD: [38,45,50,55,57,62],
  'Open G': [38,43,50,55,59,62]
};
export const SCALES = {
  Major: { offsets:[0,2,4,5,7,9,11], degrees:['1','2','3','4','5','6','7'] },
  'Natural minor': { offsets:[0,2,3,5,7,8,10], degrees:['1','2','♭3','4','5','♭6','♭7'] },
  'Major pentatonic': { offsets:[0,2,4,7,9], degrees:['1','2','3','5','6'] },
  'Minor pentatonic': { offsets:[0,3,5,7,10], degrees:['1','♭3','4','5','♭7'] },
  Blues: { offsets:[0,3,5,6,7,10], degrees:['1','♭3','4','♭5','5','♭7'] },
  Dorian: { offsets:[0,2,3,5,7,9,10], degrees:['1','2','♭3','4','5','6','♭7'] },
  Mixolydian: { offsets:[0,2,4,5,7,9,10], degrees:['1','2','3','4','5','6','♭7'] },
  Chromatic: { offsets:[0,1,2,3,4,5,6,7,8,9,10,11], degrees:['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'] }
};
export const CHORDS = {
  Major: {suffix:'', intervals:[0,4,7], degrees:['1','3','5']},
  Minor: {suffix:'m', intervals:[0,3,7], degrees:['1','♭3','5']},
  'Dominant 7': {suffix:'7', intervals:[0,4,7,10], degrees:['1','3','5','♭7']},
  'Major 7': {suffix:'maj7', intervals:[0,4,7,11], degrees:['1','3','5','7']},
  'Minor 7': {suffix:'m7', intervals:[0,3,7,10], degrees:['1','♭3','5','♭7']},
  Sus2: {suffix:'sus2', intervals:[0,2,7], degrees:['1','2','5']},
  Sus4: {suffix:'sus4', intervals:[0,5,7], degrees:['1','4','5']},
  Diminished: {suffix:'dim', intervals:[0,3,6], degrees:['1','♭3','♭5']},
  Augmented: {suffix:'aug', intervals:[0,4,8], degrees:['1','3','♯5']}
};
export function scaleNotes(root,scale,flats=false) {
  return SCALES[scale].offsets.map(n=>noteName(root+n,flats));
}
export function diatonicTriads(root,scale,flats=false) {
  const offsets = SCALES[scale].offsets;
  if (offsets.length !== 7) return [];
  const numerals=['I','II','III','IV','V','VI','VII'];
  return offsets.map((a,i)=>{
    const third=mod(offsets[(i+2)%7]-a), fifth=mod(offsets[(i+4)%7]-a);
    const quality=third===4?(fifth===8?'aug':'major'):(fifth===6?'dim':'minor');
    const suffix={major:'',minor:'m',dim:'dim',aug:'aug'}[quality];
    return { degree: (quality==='minor'||quality==='dim'?numerals[i].toLowerCase():numerals[i])+(quality==='dim'?'°':quality==='aug'?'+':''), name:noteName(root+a,flats)+suffix, root:mod(root+a), quality };
  });
}
const chordPattern=/^([A-G](?:[#b♯♭])?)((?:maj|min|dim|aug|sus|add|omit|no|M|m|[+°ø#b♯♭()\d-])*)(?:\/([A-G](?:[#b♯♭])?))?$/;
export function transposeChord(chord, semitones, flats=false) {
  const m=chordPattern.exec(chord);
  if(!m) return chord;
  return noteName(pitchClass(m[1])+semitones,flats)+m[2]+(m[3]?'/'+noteName(pitchClass(m[3])+semitones,flats):'');
}
/** Chord symbols only; whitespace, bars, section names, and unrecognized tokens stay intact. */
export function transposeProgression(text,semitones,flats=false) {
  return text.split(/([\s|,;]+)/).map(token=>{
    const wrapped=/^(\[|\()?([^\[\]]+?)(\]|\))?$/.exec(token);
    if (wrapped && ((wrapped[1]==='['&&wrapped[3]===']')||(wrapped[1]==='('&&wrapped[3]===')'))) {
      return wrapped[1]+transposeChord(wrapped[2],semitones,flats)+wrapped[3];
    }
    return transposeChord(token,semitones,flats);
  }).join('');
}
const OPEN = {
  '0:Major':[-1,3,2,0,1,0], '2:Major':[-1,-1,0,2,3,2],
  '4:Major':[0,2,2,1,0,0], '7:Major':[3,2,0,0,0,3], '9:Major':[-1,0,2,2,2,0],
  '2:Minor':[-1,-1,0,2,3,1], '4:Minor':[0,2,2,0,0,0], '9:Minor':[-1,0,2,2,1,0],
  '0:Dominant 7':[-1,3,2,3,1,0], '2:Dominant 7':[-1,-1,0,2,1,2],
  '4:Dominant 7':[0,2,0,1,0,0], '7:Dominant 7':[3,2,0,0,0,1], '9:Dominant 7':[-1,0,2,0,2,0],
  '0:Major 7':[-1,3,2,0,0,0], '2:Major 7':[-1,-1,0,2,2,2],
  '4:Major 7':[0,2,1,1,0,0], '7:Major 7':[3,2,0,0,0,2], '9:Major 7':[-1,0,2,1,2,0],
  '2:Minor 7':[-1,-1,0,2,1,1], '4:Minor 7':[0,2,2,0,3,0], '9:Minor 7':[-1,0,2,0,1,0],
  '2:Sus2':[-1,-1,0,2,3,0], '9:Sus2':[-1,0,2,2,0,0],
  '2:Sus4':[-1,-1,0,2,3,3], '4:Sus4':[0,2,2,2,0,0], '9:Sus4':[-1,0,2,2,3,0]
};
const E_SHAPES = {
  Major:[0,2,2,1,0,0], Minor:[0,2,2,0,0,0], 'Dominant 7':[0,2,0,1,0,0],
  'Major 7':[0,2,1,1,0,0], 'Minor 7':[0,2,0,0,0,0], Sus2:[0,2,4,4,-1,-1],
  Sus4:[0,2,2,2,0,0], Diminished:[0,1,2,0,-1,-1], Augmented:[0,3,2,1,1,0]
};
const A_SHAPES = {
  Major:[-1,0,2,2,2,0], Minor:[-1,0,2,2,1,0], 'Dominant 7':[-1,0,2,0,2,0],
  'Major 7':[-1,0,2,1,2,0], 'Minor 7':[-1,0,2,0,1,0], Sus2:[-1,0,2,2,0,0],
  Sus4:[-1,0,2,2,3,0], Diminished:[-1,0,1,2,1,-1], Augmented:[-1,0,3,2,2,1]
};
export function chordVoicings(root,quality) {
  const versions=[];
  const open=OPEN[root+':'+quality];
  if(open)versions.push({label:'Open position',frets:open});
  for(const [letter,base,shapes] of [['E',4,E_SHAPES],['A',9,A_SHAPES]]) {
    const shift=mod(root-base);
    const frets=shapes[quality].map(n=>n<0?-1:n+shift);
    if (!versions.some(v=>v.frets.join()===frets.join())) versions.push({label:letter+'-shape',frets});
  }
  return versions;
}
