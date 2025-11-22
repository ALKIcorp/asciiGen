import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import { AsciiGrid } from './components/AsciiGrid';
import { OverlayUI } from './components/OverlayUI';
import { RecorderController } from './components/RecorderController';

function App() {
  return (
    <>
      <div style={{ width: '100vw', height: '100vh', background: 'black' }}>
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <color attach="background" args={['#000000']} />

          <Suspense fallback={null}>
            <AsciiGrid />
            <RecorderController />
          </Suspense>

          <EffectComposer>
            <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={1.5} />
            <Noise opacity={0.05} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Canvas>
      </div>
      <OverlayUI />
    </>
  );
}

export default App;
