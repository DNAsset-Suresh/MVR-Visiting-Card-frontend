import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Sparkles } from '@react-three/drei';
import { useElementInView, useReducedMotion, useWebGLAvailable } from './useSceneCapabilities';
import { WorkflowCssFallback } from './WebGLFallback';

function Step1UploadMesh() {
  const ringRef = useRef();
  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = state.clock.elapsedTime * 0.5;
    }
  });

  return (
    <group>
      <Float speed={2} floatIntensity={0.4} rotationIntensity={0.2}>
        <RoundedBox args={[2.2, 1.32, 0.08]} radius={0.08} rotation={[0.25, -0.3, 0.06]}>
          <meshStandardMaterial color="#FFFFFF" metalness={0.2} roughness={0.22} />
        </RoundedBox>
        <mesh position={[-0.78, 0.25, 0.05]} rotation={[0.25, -0.3, 0.06]}>
          <boxGeometry args={[0.35, 0.35, 0.04]} />
          <meshStandardMaterial color="#145BFF" emissive="#145BFF" emissiveIntensity={0.3} />
        </mesh>
      </Float>

      <mesh ref={ringRef} position={[0, -0.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.04, 12, 48]} />
        <meshStandardMaterial color="#087EFF" emissive="#63D8FF" emissiveIntensity={1.1} />
      </mesh>
    </group>
  );
}

function Step2AiScanMesh() {
  const coreRef = useRef();
  const beamRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.9;
      coreRef.current.rotation.x = Math.sin(t * 0.6) * 0.25;
    }
    if (beamRef.current) {
      beamRef.current.position.y = Math.sin(t * 2.2) * 0.58;
    }
  });

  return (
    <group>
      {/* Card being scanned */}
      <RoundedBox args={[2.1, 1.25, 0.07]} radius={0.07} position={[0, -0.1, -0.25]}>
        <meshStandardMaterial color="#EDF3FF" roughness={0.25} metalness={0.15} />
      </RoundedBox>

      {/* Laser Scan Beam */}
      <mesh ref={beamRef} position={[0, 0, -0.12]}>
        <boxGeometry args={[2.35, 0.05, 0.14]} />
        <meshStandardMaterial
          color="#63D8FF"
          emissive="#63D8FF"
          emissiveIntensity={1.8}
          toneMapped={false}
        />
      </mesh>

      {/* AI Processor Core */}
      <mesh ref={coreRef} position={[0.95, 0.55, 0.45]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color="#145BFF"
          emissive="#087EFF"
          emissiveIntensity={0.85}
          metalness={0.4}
          roughness={0.15}
        />
      </mesh>

      <Sparkles count={18} scale={[2.6, 2, 1.5]} size={2.2} color="#63D8FF" />
    </group>
  );
}

function Step3QrShareMesh() {
  const groupRef = useRef();
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.35;
    }
  });

  const qrCells = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      if ((r + c) % 2 === 0 || (r === 0 && c === 3)) {
        qrCells.push([r, c]);
      }
    }
  }

  return (
    <Float speed={1.8} floatIntensity={0.3}>
      <group ref={groupRef}>
        <RoundedBox args={[2.25, 1.38, 0.08]} radius={0.08}>
          <meshStandardMaterial
            color="#145BFF"
            emissive="#087EFF"
            emissiveIntensity={0.25}
            metalness={0.35}
            roughness={0.2}
          />
        </RoundedBox>

        {/* Holographic QR Badge */}
        <group position={[0.52, 0, 0.06]}>
          <RoundedBox args={[0.85, 0.85, 0.04]} radius={0.05}>
            <meshStandardMaterial color="#FFFFFF" />
          </RoundedBox>
          {qrCells.map(([r, c]) => (
            <mesh
              key={`${r}-${c}`}
              position={[-0.24 + c * 0.16, 0.24 - r * 0.16, 0.035]}
            >
              <boxGeometry args={[0.11, 0.11, 0.025]} />
              <meshStandardMaterial color="#101C42" />
            </mesh>
          ))}
        </group>

        {/* Contact Lines */}
        <mesh position={[-0.45, 0.22, 0.05]}>
          <boxGeometry args={[0.85, 0.12, 0.02]} />
          <meshStandardMaterial color="#63D8FF" emissive="#63D8FF" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[-0.55, -0.02, 0.05]}>
          <boxGeometry args={[0.65, 0.08, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[-0.5, -0.22, 0.05]}>
          <boxGeometry args={[0.75, 0.08, 0.02]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
      </group>
    </Float>
  );
}

export default function WorkflowStage3D({ step }) {
  const containerRef = useRef(null);
  const webglAvailable = useWebGLAvailable();
  const reducedMotion = useReducedMotion();
  const inView = useElementInView(containerRef);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {!webglAvailable || reducedMotion ? (
        <WorkflowCssFallback step={step} />
      ) : (
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.15, 3.6], fov: 42 }}
          frameloop={inView ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: true }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 5, 4]} intensity={1.3} />
          <pointLight position={[-3, 1, 3]} intensity={0.8} color="#63D8FF" />
          {step === 1 && <Step1UploadMesh />}
          {step === 2 && <Step2AiScanMesh />}
          {step === 3 && <Step3QrShareMesh />}
        </Canvas>
      )}
    </div>
  );
}
