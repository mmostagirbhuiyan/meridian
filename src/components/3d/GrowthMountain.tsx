import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface GrowthMountainProps {
  data: {
    labels: string[];
    values: number[];
  };
}

// Format currency for display
const formatValue = (value: number): string => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
};

// Single bar component
const GrowthBar: React.FC<{
  position: [number, number, number];
  height: number;
  value: number;
  label: string;
  color: string;
  index: number;
  total: number;
  isDark: boolean;
}> = ({ position, height, value, label, color, index, total, isDark }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animate bar growing on mount
  useFrame((state) => {
    if (meshRef.current) {
      const targetScale = hovered ? 1.05 : 1;
      meshRef.current.scale.x = THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, 0.1);
      meshRef.current.scale.z = THREE.MathUtils.lerp(meshRef.current.scale.z, targetScale, 0.1);
    }
  });

  const barWidth = 0.6;
  const barDepth = 0.6;
  const textColor = isDark ? '#A8B1BE' : '#475569';
  const valueColor = isDark ? '#F0F2F5' : '#0F172A';

  return (
    <group position={position}>
      {/* The bar */}
      <RoundedBox
        ref={meshRef}
        args={[barWidth, height, barDepth]}
        radius={0.05}
        smoothness={4}
        position={[0, height / 2, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={hovered ? '#34C77B' : color}
          metalness={0.2}
          roughness={0.3}
          emissive={hovered ? '#34C77B' : color}
          emissiveIntensity={hovered ? 0.3 : 0.1}
        />
      </RoundedBox>

      {/* Value label on top of bar */}
      <Text
        position={[0, height + 0.4, 0]}
        fontSize={0.25}
        color={valueColor}
        anchorX="center"
        anchorY="middle"
      >
        {formatValue(value)}
      </Text>

      {/* Year label below bar */}
      <Text
        position={[0, -0.3, 0]}
        fontSize={0.2}
        color={textColor}
        anchorX="center"
        anchorY="middle"
        rotation={[-Math.PI / 4, 0, 0]}
      >
        {label}
      </Text>
    </group>
  );
};

const GrowthMountain: React.FC<GrowthMountainProps> = ({ data }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const checkTheme = () => {
      const root = document.documentElement;
      setIsDark(!root.classList.contains('light'));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  // Gentle scene rotation
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.1;
    }
  });

  // Sample data points for display (show ~10-12 bars max for clarity)
  const sampledData = useMemo(() => {
    if (!data || data.values.length === 0) return { labels: [], values: [] };

    const maxBars = 12;
    if (data.values.length <= maxBars) {
      return data;
    }

    // Sample evenly
    const step = Math.ceil(data.values.length / maxBars);
    const sampledLabels: string[] = [];
    const sampledValues: number[] = [];

    for (let i = 0; i < data.values.length; i += step) {
      sampledLabels.push(data.labels[i]);
      sampledValues.push(data.values[i]);
    }

    // Always include the last point
    if (sampledLabels[sampledLabels.length - 1] !== data.labels[data.labels.length - 1]) {
      sampledLabels.push(data.labels[data.labels.length - 1]);
      sampledValues.push(data.values[data.values.length - 1]);
    }

    return { labels: sampledLabels, values: sampledValues };
  }, [data]);

  // Calculate bar positions and heights
  const bars = useMemo(() => {
    if (sampledData.values.length === 0) return [];

    const maxValue = Math.max(...sampledData.values);
    const minValue = Math.min(...sampledData.values);
    const maxHeight = 4;
    const minHeight = 0.5;
    const spacing = 1.0;
    const totalWidth = (sampledData.values.length - 1) * spacing;
    const startX = -totalWidth / 2;

    return sampledData.values.map((value, i) => {
      // Normalize height between minHeight and maxHeight
      const normalizedHeight = minHeight + ((value - minValue) / (maxValue - minValue || 1)) * (maxHeight - minHeight);

      return {
        position: [startX + i * spacing, 0, 0] as [number, number, number],
        height: normalizedHeight,
        value,
        label: sampledData.labels[i],
      };
    });
  }, [sampledData]);

  // Color gradient based on position (blue to green)
  const getBarColor = (index: number, total: number): string => {
    const t = index / (total - 1 || 1);
    // Interpolate from blue (#4F8FEA) to green (#34C77B)
    const r = Math.round(79 + t * (52 - 79));
    const g = Math.round(143 + t * (199 - 143));
    const b = Math.round(234 + t * (123 - 234));
    return `rgb(${r}, ${g}, ${b})`;
  };

  if (!data || data.values.length === 0) {
    return null;
  }

  const startValue = data.values[0];
  const endValue = data.values[data.values.length - 1];
  const growth = ((endValue - startValue) / startValue * 100).toFixed(1);
  const titleColor = isDark ? '#F0F2F5' : '#0F172A';
  const subtitleColor = isDark ? '#34C77B' : '#22C55E';

  return (
    <group ref={groupRef}>
      {/* Title */}
      <Text
        position={[0, 5.5, 0]}
        fontSize={0.4}
        color={titleColor}
        anchorX="center"
        anchorY="middle"
      >
        Portfolio Growth Over Time
      </Text>

      {/* Growth percentage */}
      <Text
        position={[0, 5, 0]}
        fontSize={0.3}
        color={subtitleColor}
        anchorX="center"
        anchorY="middle"
      >
        {`+${growth}% Total Growth`}
      </Text>

      {/* Bars */}
      {bars.map((bar, i) => (
        <GrowthBar
          key={bar.label}
          position={bar.position}
          height={bar.height}
          value={bar.value}
          label={bar.label}
          color={getBarColor(i, bars.length)}
          index={i}
          total={bars.length}
          isDark={isDark}
        />
      ))}

      {/* Grid base */}
      <gridHelper
        args={[14, 14, isDark ? '#1A2028' : '#E2E8F0', isDark ? '#0F1318' : '#CBD5E1']}
        position={[0, -0.01, 0]}
      />

      {/* Start and End labels */}
      <Text
        position={[bars[0]?.position[0] || 0, -0.8, 1]}
        fontSize={0.2}
        color={isDark ? '#6B7280' : '#9CA3AF'}
        anchorX="center"
        anchorY="middle"
      >
        Start
      </Text>
      <Text
        position={[bars[bars.length - 1]?.position[0] || 0, -0.8, 1]}
        fontSize={0.2}
        color={isDark ? '#6B7280' : '#9CA3AF'}
        anchorX="center"
        anchorY="middle"
      >
        End
      </Text>
    </group>
  );
};

export default GrowthMountain;
