import React, { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';

interface MonteCarloCloudProps {
  data: {
    labels: string[];
    p10: number[];
    p50: number[];
    p90: number[];
    finalValues: number[];
  };
}

// Detect iOS devices - they have strict memory limits and updating geometry every frame causes crashes
const isIOSDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes('Mac') && 'ontouchend' in document);
};

const MonteCarloCloud: React.FC<MonteCarloCloudProps> = ({ data }) => {
  const particlesRef = useRef<THREE.Points>(null);
  const [isDark, setIsDark] = useState(true);
  const frameCountRef = useRef(0);

  // Memoize iOS detection
  const isIOS = useMemo(() => isIOSDevice(), []);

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

  // Animate particles - floating effect
  // On iOS: only update rotation (cheap), skip expensive geometry updates
  // On desktop: full animation but throttled to every 3rd frame to reduce GC pressure
  useFrame((state) => {
    if (!particlesRef.current) return;

    // Always do cheap rotation animation
    particlesRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.1;

    // Skip expensive geometry updates on iOS to prevent memory pressure
    if (isIOS) return;

    // Throttle updates to every 3rd frame (~20fps) to reduce GC pressure
    frameCountRef.current++;
    if (frameCountRef.current % 3 !== 0) return;

    // Subtle vertical oscillation (expensive - modifies vertex buffer)
    const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;
    const originalPositions = particlesRef.current.userData.originalPositions;

    if (!originalPositions) return;

    for (let i = 0; i < positions.length; i += 3) {
      const originalY = originalPositions[i + 1];
      positions[i + 1] = originalY + Math.sin(time * 0.5 + i * 0.01) * 0.05;
    }

    particlesRef.current.geometry.attributes.position.needsUpdate = true;
  });

  // Create particle system from Monte Carlo data
  const { geometry, colors } = useMemo(() => {
    if (!data || !data.finalValues || data.finalValues.length === 0) {
      return { geometry: new THREE.BufferGeometry(), colors: new Float32Array(0) };
    }

    const particleCount = Math.min(data.finalValues.length, 1000); // Limit for performance
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    // Sort final values to determine percentiles
    const sortedValues = [...data.finalValues].sort((a, b) => a - b);
    const minValue = sortedValues[0];
    const maxValue = sortedValues[sortedValues.length - 1];
    const range = maxValue - minValue;

    // Color palette
    const dangerColor = isDark ? new THREE.Color('#E5534B') : new THREE.Color('#EF4444');
    const warningColor = isDark ? new THREE.Color('#E5A93D') : new THREE.Color('#F59E0B');
    const successColor = isDark ? new THREE.Color('#34C77B') : new THREE.Color('#22C55E');

    // Create particles
    for (let i = 0; i < particleCount; i++) {
      const value = data.finalValues[i];
      const percentile = sortedValues.indexOf(value) / sortedValues.length;

      // Position: spread in 3D space
      // X: time/sequence (spread along timeline)
      // Y: value (height represents portfolio value)
      // Z: depth (random spread for cloud effect)
      const x = (Math.random() - 0.5) * 8;
      const y = ((value - minValue) / range) * 6;
      const z = (Math.random() - 0.5) * 4;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Color based on percentile
      let color: THREE.Color;
      if (percentile < 0.2) {
        // Bottom 20% - danger (red)
        color = dangerColor;
        sizes[i] = 0.08;
      } else if (percentile < 0.5) {
        // 20-50% - warning (yellow)
        color = warningColor;
        sizes[i] = 0.1;
      } else if (percentile < 0.8) {
        // 50-80% - neutral to success
        color = new THREE.Color().lerpColors(warningColor, successColor, (percentile - 0.5) / 0.3);
        sizes[i] = 0.12;
      } else {
        // Top 20% - success (green)
        color = successColor;
        sizes[i] = 0.15;
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    return { geometry, colors };
  }, [data, isDark]);

  // Store original positions for animation
  useEffect(() => {
    if (particlesRef.current && geometry.attributes.position) {
      particlesRef.current.userData.originalPositions = [...geometry.attributes.position.array];
    }
  }, [geometry]);

  // Particle material
  const material = useMemo(() => {
    return new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  // Add reference lines for percentiles
  const percentileLines = useMemo(() => {
    if (!data || !data.finalValues || data.finalValues.length === 0) return [];

    const sortedValues = [...data.finalValues].sort((a, b) => a - b);
    const minValue = sortedValues[0];
    const maxValue = sortedValues[sortedValues.length - 1];
    const range = maxValue - minValue;

    const p10Value = sortedValues[Math.floor(sortedValues.length * 0.1)];
    const p50Value = sortedValues[Math.floor(sortedValues.length * 0.5)];
    const p90Value = sortedValues[Math.floor(sortedValues.length * 0.9)];

    return [
      { value: p10Value, y: ((p10Value - minValue) / range) * 6, label: 'P10', color: '#E5534B' },
      { value: p50Value, y: ((p50Value - minValue) / range) * 6, label: 'P50', color: '#E5A93D' },
      { value: p90Value, y: ((p90Value - minValue) / range) * 6, label: 'P90', color: '#34C77B' },
    ];
  }, [data]);

  if (!data || !data.finalValues || data.finalValues.length === 0) {
    return null;
  }

  const textColor = isDark ? '#A8B1BE' : '#475569';

  return (
    <group>
      {/* Particle cloud */}
      <points ref={particlesRef} geometry={geometry} material={material} />

      {/* Percentile reference lines */}
      {percentileLines.map((line) => (
        <group key={line.label}>
          <mesh position={[0, line.y, 0]}>
            <planeGeometry args={[8, 0.02]} />
            <meshBasicMaterial color={line.color} transparent opacity={0.3} />
          </mesh>
          <Text
            position={[4.5, line.y, 0]}
            fontSize={0.25}
            color={line.color}
            anchorX="left"
            anchorY="middle"
          >
            {line.label}: ${(line.value / 1000).toFixed(0)}K
          </Text>
        </group>
      ))}

      {/* Grid base */}
      <gridHelper
        args={[12, 12, isDark ? '#1A2028' : '#E2E8F0', isDark ? '#0F1318' : '#CBD5E1']}
        position={[0, -0.5, 0]}
      />

      {/* Title */}
      <Text
        position={[0, 7, 0]}
        fontSize={0.5}
        color={isDark ? '#F0F2F5' : '#0F172A'}
        anchorX="center"
        anchorY="middle"
      >
        Monte Carlo Simulation
      </Text>

      {/* Subtitle */}
      <Text
        position={[0, 6.3, 0]}
        fontSize={0.25}
        color={textColor}
        anchorX="center"
        anchorY="middle"
      >
        1,000 Possible Outcomes
      </Text>

      {/* Legend */}
      <group position={[-5, 5, 0]}>
        <Text
          position={[0, 0.5, 0]}
          fontSize={0.2}
          color={textColor}
          anchorX="left"
        >
          Distribution
        </Text>
        <Text
          position={[0, 0, 0]}
          fontSize={0.15}
          color="#E5534B"
          anchorX="left"
        >
          Low (P10-20)
        </Text>
        <Text
          position={[0, -0.3, 0]}
          fontSize={0.15}
          color="#E5A93D"
          anchorX="left"
        >
          Mid (P20-50)
        </Text>
        <Text
          position={[0, -0.6, 0]}
          fontSize={0.15}
          color="#34C77B"
          anchorX="left"
        >
          High (P50+)
        </Text>
      </group>
    </group>
  );
};

export default MonteCarloCloud;
