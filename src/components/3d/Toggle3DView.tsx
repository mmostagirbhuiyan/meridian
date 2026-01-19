import React from 'react';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Box, ChartLine } from 'lucide-react';

interface Toggle3DViewProps {
  mode: '2d' | '3d';
  onChange: (mode: '2d' | '3d') => void;
  className?: string;
}

const Toggle3DView: React.FC<Toggle3DViewProps> = ({ mode, onChange, className = '' }) => {
  const handleChange = (
    _event: React.MouseEvent<HTMLElement>,
    newMode: '2d' | '3d' | null
  ) => {
    if (newMode !== null) {
      onChange(newMode);
    }
  };

  return (
    <ToggleButtonGroup
      value={mode}
      exclusive
      onChange={handleChange}
      aria-label="chart view mode"
      className={className}
      sx={{
        backgroundColor: 'var(--bg-soft)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: '4px',
        '& .MuiToggleButton-root': {
          border: 'none',
          borderRadius: 'var(--radius-md)',
          padding: '8px 16px',
          fontSize: '0.875rem',
          fontWeight: 500,
          color: 'var(--ink-tertiary)',
          textTransform: 'none',
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--ink-secondary)',
          },
          '&.Mui-selected': {
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--ink-primary)',
            boxShadow: 'var(--shadow-md)',
            '&:hover': {
              backgroundColor: 'var(--bg-elevated)',
            },
          },
          '& .MuiSvgIcon-root': {
            fontSize: '1.25rem',
          },
        },
      }}
    >
      <ToggleButton value="2d" aria-label="2D chart view">
        <ChartLine size={18} style={{ marginRight: '8px' }} />
        2D Chart
      </ToggleButton>
      <ToggleButton value="3d" aria-label="3D visualization">
        <Box size={18} style={{ marginRight: '8px' }} />
        3D View
      </ToggleButton>
    </ToggleButtonGroup>
  );
};

export default Toggle3DView;
