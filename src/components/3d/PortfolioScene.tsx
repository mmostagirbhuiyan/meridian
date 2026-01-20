import React, { ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';

interface PortfolioSceneProps {
  children: ReactNode;
  className?: string;
}

const PortfolioScene: React.FC<PortfolioSceneProps> = ({ children, className = '' }) => {
  const [isDark, setIsDark] = useState(true);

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

  return (
    <div className={`w-full h-full ${className}`}>
      <Canvas
        style={{ background: backgroundColor }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        {/* Camera setup */}
        <PerspectiveCamera makeDefault position={[0, 5, 10]} fov={50} />

        {/* Lighting setup */}
        <ambientLight intensity={ambientIntensity} />
        <directionalLight
          position={[10, 10, 5]}
          intensity={directionalIntensity}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <directionalLight position={[-5, 5, -5]} intensity={directionalIntensity * 0.5} />
        <pointLight position={[0, 10, 0]} intensity={0.3} color={isDark ? '#4F8FEA' : '#3B82F6'} />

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
