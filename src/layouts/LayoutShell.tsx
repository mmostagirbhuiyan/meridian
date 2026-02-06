import React from 'react';
import { ContentSlots } from './types';
import MissionControlLayout from './MissionControlLayout';

interface LayoutShellProps {
  slots: ContentSlots;
}

const LayoutShell: React.FC<LayoutShellProps> = ({ slots }) => {
  return <MissionControlLayout slots={slots} />;
};

export default LayoutShell;
