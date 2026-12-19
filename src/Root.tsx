import React from 'react';
import {Composition} from 'remotion';
import {Tutorial} from './Tutorial';
import {FPS, H, TOTAL, W} from './timeline';

export const RemotionRoot: React.FC = () => (
  <Composition id="Tutorial" component={Tutorial} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
