import React from 'react';
import {AbsoluteFill, Series, useCurrentFrame} from 'remotion';
import {C} from './theme';
import {DUR, START} from './timeline';
import {Grain, Grid, GlitchWrap, Vignette} from './components/fx';
import {DiagonalWipes, glitchAmount} from './components/transitions';
import {ParticlePlanet} from './three/ParticlePlanet';
import {Intro} from './scenes/Intro';
import {Resultado} from './scenes/Resultado';
import {StepCard} from './scenes/StepCard';
import {Modelo} from './scenes/Modelo';
import {Idea} from './scenes/Idea';
import {Prompt} from './scenes/Prompt';
import {Pegar} from './scenes/Pegar';
import {Itera} from './scenes/Itera';
import {Canva} from './scenes/Canva';
import {Final} from './scenes/Final';
import {SoundTrack} from './SoundTrack';
import {clamp} from './util';

/** Opacidad de la cuadrícula: aparece en los pasos y desaparece en las transiciones. */
const gridOpacity = (g: number) => {
  const wave = 0.55 + 0.45 * Math.sin(g / 40);
  const introFade = clamp((g - 4) / 30);
  return introFade * wave;
};

export const Tutorial: React.FC = () => {
  const g = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 75% at 50% 45%, ${C.papel}, ${C.fondo} 60%, ${C.arena})`, overflow: 'hidden'}}>
      <Grid opacity={gridOpacity(g)} offsetX={-g * 0.6} offsetY={-g * 0.25} reveal={clamp(g / 40)} />
      <ParticlePlanet />
      <GlitchWrap amount={glitchAmount(g)} seed={g}>
        <Series>
          <Series.Sequence durationInFrames={DUR.intro} name="0 · Intro">
            <Intro />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.resultado} name="1 · Resultado">
            <Resultado />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card1} name="Paso 01">
            <StepCard n={1} lines={['ELIGE EL MODELO']} />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.modelo} name="2 · Elige el modelo">
            <Modelo />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card2} name="Paso 02">
            <StepCard n={2} lines={['EXPLICA TU IDEA']} accent={C.ocre} />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.idea} name="3 · Explica tu idea">
            <Idea />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card3} name="Paso 03">
            <StepCard n={3} lines={['EL PROMPT']} entry="circle" />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.prompt} name="4 · El prompt">
            <Prompt />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card4} name="Paso 04">
            <StepCard n={4} lines={['PÉGALO EN', 'CLAUDE DESIGN']} entry="circle" accent={C.azul} />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.pegar} name="5 · Pégalo en Claude Design">
            <Pegar />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card5} name="Paso 05">
            <StepCard n={5} lines={['ITERA']} accent={C.ocre} />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.itera} name="6 · Itera">
            <Itera />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.card6} name="Paso 06">
            <StepCard n={6} lines={['DESCARGA Y', 'PÁSALO A CANVA']} />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.canva} name="7 · Descarga y Canva">
            <Canva />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DUR.final} name="8 · Final">
            <Final />
          </Series.Sequence>
        </Series>
      </GlitchWrap>
      <DiagonalWipes />
      <Vignette strength={0.22} />
      <Grain opacity={0.2} />
      <SoundTrack />
      {/* referencia para depurar: START.intro */}
      <div style={{display: 'none'}}>{START.intro}</div>
    </AbsoluteFill>
  );
};
