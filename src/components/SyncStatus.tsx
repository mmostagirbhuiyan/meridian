import React from 'react';
import { Chip } from '@mui/material';
import { CheckCircle, Cloud, CloudOff } from 'lucide-react';

interface SyncStatusProps {
  isSyncing: boolean;
  lastSaved: Date | null;
  className?: string;
}

/**
 * SyncStatus Component
 * Displays the current sync status and last saved timestamp
 * Shows a visual indicator for syncing/saved/offline states
 */
const SyncStatus: React.FC<SyncStatusProps> = ({ isSyncing, lastSaved, className = '' }) => {
  const formatLastSaved = (date: Date | null): string => {
    if (!date) return 'Not saved yet';

    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 10) return 'Just now';
    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;

    // For older dates, show the actual date
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    });
  };

  if (isSyncing) {
    return (
      <Chip
        icon={<Cloud className="w-3.5 h-3.5 animate-pulse" />}
        label="Syncing..."
        size="small"
        className={className}
        sx={{
          backgroundColor: 'var(--bg-elevated)',
          border: '1px solid var(--border-default)',
          color: 'var(--accent-primary)',
          fontSize: '11px',
          fontWeight: 500,
          height: '24px',
          '& .MuiChip-icon': {
            marginLeft: '6px',
            marginRight: '-4px',
          },
          transition: 'all 0.2s ease',
        }}
      />
    );
  }

  if (lastSaved) {
    return (
      <Chip
        icon={<CheckCircle className="w-3.5 h-3.5" />}
        label={`Saved ${formatLastSaved(lastSaved)}`}
        size="small"
        className={className}
        sx={{
          backgroundColor: 'rgba(52, 199, 123, 0.08)',
          border: '1px solid rgba(52, 199, 123, 0.2)',
          color: 'rgb(52, 199, 123)',
          fontSize: '11px',
          fontWeight: 500,
          height: '24px',
          '& .MuiChip-icon': {
            marginLeft: '6px',
            marginRight: '-4px',
            color: 'rgb(52, 199, 123)',
          },
          transition: 'all 0.2s ease',
          '&:hover': {
            backgroundColor: 'rgba(52, 199, 123, 0.12)',
          },
        }}
      />
    );
  }

  return (
    <Chip
      icon={<CloudOff className="w-3.5 h-3.5" />}
      label="Not synced"
      size="small"
      className={className}
      sx={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-default)',
        color: 'var(--ink-tertiary)',
        fontSize: '11px',
        fontWeight: 500,
        height: '24px',
        '& .MuiChip-icon': {
          marginLeft: '6px',
          marginRight: '-4px',
        },
        transition: 'all 0.2s ease',
      }}
    />
  );
};

export default SyncStatus;
