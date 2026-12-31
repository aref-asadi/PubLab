import React from 'react';
import { Composition } from 'remotion';
import { BookReel } from './compositions/BookReel';
import { getTotalDurationInFrames, ReelData } from './types';
import sampleData from '../../workspace/sample-publab/content/00-sample-reel.json';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="BookReel"
      component={BookReel}
      width={1080}
      height={1920}
      fps={30}
      defaultProps={sampleData as ReelData}
      calculateMetadata={({ props }) => {
        const data = props as ReelData;
        return {
          fps: data.fps || 30,
          durationInFrames: getTotalDurationInFrames(data),
        };
      }}
    />
  );
};
