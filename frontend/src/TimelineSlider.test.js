import React from 'react';
import { createRoot } from 'react-dom/client';
import TimelineSlider from './components/TimelineSlider';

test('TimelineSlider renders without crashing', () => {
  const div = document.createElement('div');
  const root = createRoot(div);
  root.render(<TimelineSlider currentTime={1} onTimeChange={() => {}} />);
  root.unmount();
});
