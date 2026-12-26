import test from 'node:test';
import assert from 'node:assert/strict';
import {SHARPS,FLATS,mod,pitchClass,noteName,scaleNotes,diatonicTriads,transposeChord,transposeProgression,CHORDS,chordVoicings,TUNINGS} from '../src/music.js';
test('note conversions and enharmonic spelling',()=>{
  for(let i=0;i<12;i++){assert.equal(pitchClass(SHARPS[i]),i);assert.equal(pitchClass(FLATS[i]),i)}
  assert.equal(pitchClass('B#'),0);assert.equal(pitchClass('C♭'),11);assert.equal(noteName(-1),'B');assert.equal(pitchClass('foo'),null)
});
test('major and minor scales',()=>{
  assert.deepEqual(scaleNotes(0,'Major'),['C','D','E','F','G','A','B']);
  assert.deepEqual(scaleNotes(9,'Natural minor'),['A','B','C','D','E','F','G']);
  assert.deepEqual(scaleNotes(10,'Major',true),['Bb','C','D','Eb','F','G','A']);
});
test('diatonic triads',()=>{
  assert.deepEqual(diatonicTriads(0,'Major').map(x=>x.name),['C','Dm','Em','F','G','Am','Bdim']);
  assert.deepEqual(diatonicTriads(9,'Natural minor').map(x=>x.name),['Am','Bdim','C','Dm','Em','F','G']);
  assert.deepEqual(diatonicTriads(0,'Major pentatonic'),[]);
});
test('transpose chord quality, slash bass and flats',()=>{
  assert.equal(transposeChord('D/F#',2),'E/G#');assert.equal(transposeChord('Cadd9',2),'Dadd9');
  assert.equal(transposeChord('F#m7',-2),'Em7');assert.equal(transposeChord('B7',-1,true),'Bb7');
  assert.equal(transposeChord('Bbmaj7',2,true),'Cmaj7');assert.equal(transposeChord('Verse',2),'Verse');
  assert.equal(transposeChord('Gsus4',2),'Asus4');assert.equal(transposeChord('C7(b9)',2),'D7(b9)');
});
test('progression formatting, brackets, bars and section headings are preserved',()=>{
  assert.equal(transposeProgression('[Verse]\nG | Em7 | Cadd9 | D/F#\n[Chorus]\n[G] (Am)',2),'[Verse]\nA | F#m7 | Dadd9 | E/G#\n[Chorus]\n[A] (Bm)');
});
test('all shapes contain chord tones; sevenths may omit the perfect fifth',()=>{
  for(let root=0;root<12;root++)for(const [quality,{intervals}] of Object.entries(CHORDS))for(const shape of chordVoicings(root,quality)){
    const notes=new Set(shape.frets.flatMap((f,i)=>f<0?[]:[mod(TUNINGS.Standard[i]+f-root)]));
    const allowed=intervals.length===4&&intervals.includes(7)&&!notes.has(7)?intervals.filter(n=>n!==7):intervals;
    assert.deepEqual([...notes].sort((a,b)=>a-b),[...allowed].sort((a,b)=>a-b),root+' '+quality+' '+shape.label);
  }
});
