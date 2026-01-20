import React, { ReactNode, useEffect, useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

interface PortfolioSceneProps {
  children: ReactNode;
  className?: string;
}

// Detect iOS devices - all iOS browsers use WebKit with strict memory limits (~180MB)
const isIOSDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  // Check for iOS devices (iPhone, iPad, iPod)
  // Also check for iPad on iOS 13+ which reports as Mac
  return /iPad|iPhone|iPod/.test(ua) ||
    (ua.includes('Mac') && 'ontouchend' in document);
};

// Detect low-memory devices (older iPhones, budget Android)
const isLowMemoryDevice = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  // deviceMemory API (Chrome/Edge only, not Safari)
  const memory = (navigator as any).deviceMemory;
  if (memory && memory < 4) return true;
  // Fallback: assume iOS is low memory for safety
  return isIOSDevice();
};

const PortfolioScene: React.FC<PortfolioSceneProps> = ({ children, className = '' }) => {
  const [isDark, setIsDark] = useState(true);

  // Memoize device detection to avoid recalculating
  const deviceInfo = useMemo(() => ({
    isIOS: isIOSDevice(),
    isLowMemory: isLowMemoryDevice(),
  }), []);

  useEffect(() => {
    // Detect theme from root element
    const checkTheme = () => {
      const root = document.documentElement;
      setIsDark(!root.classList.contains('light'));
    };

    checkTheme();

    // Observe theme changes
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  // Colors matching the app theme
  const backgroundColor = isDark ? '#0A0D12' : '#F8FAFC';
  const ambientIntensity = isDark ? 0.4 : 0.6;
  const directionalIntensity = isDark ? 0.8 : 1.2;

  // Reduce quality settings for iOS/low-memory devices to prevent crashes
  // iOS WebKit has ~180MB memory limit vs ~500MB on desktop
  const shadowMapSize = deviceInfo.isLowMemory ? 512 : 2048;
  const enableAntialias = !deviceInfo.isIOS; // Antialiasing is expensive on iOS
  const dpr: [number, number] = deviceInfo.isLowMemory ? [1, 1] : [1, 2];

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        style={{ background: backgroundColor }}
        gl={{
          antialias: enableAntialias,
          alpha: true,
          // Reduce precision on low-memory devices
          powerPreference: deviceInfo.isLowMemory ? 'low-power' : 'high-performance',
        }}
        dpr={dpr}
      >
        {/* Camera setup */}
        <PerspectiveCamera makeDefault position={[0, 5, 10]} fov={50} />

        {/* Lighting setup - reduced shadows on iOS */}
        <ambientLight intensity={ambientIntensity} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={directionalIntensity}
          castShadow={!deviceInfo.isLowMemory} // Disable shadows on low-memory devices
          shadow-mapSize-width={shadowMapSize}
          shadow-mapSize-height={shadowMapSize}
        />
        <directionalLight position={[-5, 5, -5]} intensity={directionalIntensity * 0.5} />
        {!deviceInfo.isLowMemory && (
          <pointLight position={[0, 10, 0]} intensity={0.3} color={isDark ? '#4F8FEA' : '#3B82F6'} />
        )}

        {/* Interactive controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={30}
          maxPolarAngle={Math.PI / 2}
          dampingFactor={0.05}
          rotateSpeed={0.5}
        />

        {/* Children components (visualizations) */}
        {children}
      </Canvas>
    </div>
  );
};

export default PortfolioScene;
