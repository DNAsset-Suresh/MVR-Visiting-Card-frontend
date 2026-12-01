import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from '@react-three/drei';
import { useElementInView, useReducedMotion, useWebGLAvailable } from './useSceneCapabilities';
import { HeroCssFallback } from './WebGLFallback';

function createCardFaceTexture({
  bgTop = '#FFFFFF',
  bgBottom = '#EFF5FF',
  accent = '#145BFF',
  name = 'Elena Vance',
  role = 'Head of Global Sales',
  company = 'VANGUARD CLOUD',
  phone = '+1 (415) 890-3321',
  email = 'elena@vanguardcloud.io',
  darkText = '#101C42',
  mutedText = '#66738F',
  inverted = false,
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 720, 420);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 420);

  // Subtle decorative glowing circle
  ctx.beginPath();
  ctx.arc(620, 90, 120, 0, Math.PI * 2);
  ctx.fillStyle = inverted ? 'rgba(99, 216, 255, 0.14)' : 'rgba(20, 91, 255, 0.08)';
  ctx.fill();

  // Accent bar on left
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, 420);

  // 3D Logo Badge
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(48, 44, 52, 52, 12);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Inter, sans-serif';
  ctx.fillText('CV', 57, 79);

  ctx.fillStyle = inverted ? '#93C5FD' : accent;
  ctx.font = 'bold 20px Inter, sans-serif';
  ctx.fillText(company, 118, 78);

  // Main Name & Role
  ctx.fillStyle = inverted ? '#FFFFFF' : darkText;
  ctx.font = 'bold 42px Inter, sans-serif';
  ctx.fillText(name, 48, 185);

  ctx.fillStyle = inverted ? '#CBD5E1' : mutedText;
  ctx.font = '500 24px Inter, sans-serif';
  ctx.fillText(role, 48, 224);

  // Divider
  ctx.fillStyle = inverted ? 'rgba(255,255,255,0.16)' : 'rgba(20,91,255,0.16)';
  ctx.fillRect(48, 260, 420, 2);

  // Contact lines
  ctx.fillStyle = inverted ? '#E2E8F0' : darkText;
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText(phone, 48, 308);
  ctx.fillText(email, 48, 348);

  // Mini QR block on bottom right
  ctx.fillStyle = inverted ? 'rgba(255,255,255,0.95)' : '#101C42';
  ctx.beginPath();
  ctx.roundRect(574, 274, 96, 96, 10);
  ctx.fill();

  ctx.fillStyle = inverted ? '#101C42' : '#FFFFFF';
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      if ((r + c) % 2 === 0 || (r === 0 && c === 0) || (r === 4 && c === 4)) {
        ctx.fillRect(588 + c * 14, 288 + r * 14, 10, 10);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function VisitingCardMesh({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  cardConfig,
  isPrimary = false,
  floatSpeed = 1.6,
}) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(() => createCardFaceTexture(cardConfig), [cardConfig]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetScale = hovered ? scale * 1.07 : scale;
    const targetZ = hovered ? position[2] + 0.35 : position[2];

    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      Math.min(1, delta * 7)
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      Math.min(1, delta * 7)
    );

    if (isPrimary) {
      groupRef.current.rotation.y =
        rotation[1] + Math.sin(t * 0.55) * 0.24 + state.pointer.x * 0.22;
      groupRef.current.rotation.x =
        rotation[0] + Math.cos(t * 0.45) * 0.08 - state.pointer.y * 0.14;
    } else {
      groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.4 + position[0]) * 0.14;
    }
  });

  return (
    <Float speed={floatSpeed} rotationIntensity={isPrimary ? 0.18 : 0.25} floatIntensity={0.45}>
      <group
        ref={groupRef}
        position={position}
        rotation={rotation}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <RoundedBox args={[3.4, 2.0, 0.09]} radius={0.09} smoothness={4} castShadow receiveShadow>
          <meshStandardMaterial
            color={cardConfig.inverted ? '#145BFF' : '#EAF1FF'}
            metalness={0.28}
            roughness={0.25}
          />
        </RoundedBox>
        <mesh position={[0, 0, 0.048]}>
          <planeGeometry args={[3.28, 1.9]} />
          <meshStandardMaterial map={texture} roughness={0.25} metalness={0.05} />
        </mesh>
        <mesh position={[0, 0, -0.048]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.28, 1.9]} />
          <meshStandardMaterial color="#145BFF" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

function GlowingPlatform() {
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.35;
    if (ring2Ref.current) ring2Ref.current.rotation.z = -t * 0.24;
  });

  return (
    <group position={[0, -1.65, 0]}>
      {/* Base Pedestal Disc */}
      <mesh receiveShadow>
        <cylinderGeometry args={[2.15, 2.35, 0.14, 48]} />
        <meshStandardMaterial
          color="#E7F0FF"
          metalness={0.2}
          roughness={0.25}
          emissive="#145BFF"
          emissiveIntensity={0.08}
        />
      </mesh>

      {/* Inner Cyan Glow Ring */}
      <mesh ref={ring1Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
        <torusGeometry args={[1.9, 0.035, 16, 64]} />
        <meshStandardMaterial
          color="#63D8FF"
          emissive="#63D8FF"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Outer Energy Ring */}
      <mesh ref={ring2Ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <torusGeometry args={[2.55, 0.022, 12, 72]} />
        <meshStandardMaterial
          color="#087EFF"
          emissive="#087EFF"
          emissiveIntensity={1.1}
          transparent
          opacity={0.7}
        />
      </mesh>
    </group>
  );
}

function HeroSceneRig() {
  const rigRef = useRef();

  useFrame((state, delta) => {
    if (!rigRef.current) return;
    rigRef.current.position.x = THREE.MathUtils.lerp(
      rigRef.current.position.x,
      state.pointer.x * 0.32,
      Math.min(1, delta * 4)
    );
    rigRef.current.position.y = THREE.MathUtils.lerp(
      rigRef.current.position.y,
      state.pointer.y * 0.2,
      Math.min(1, delta * 4)
    );
  });

  return (
    <group ref={rigRef}>
      {/* Main Hero Card */}
      <VisitingCardMesh
        position={[0, 0.25, 0.3]}
        rotation={[0.08, -0.22, 0.03]}
        scale={1.06}
        isPrimary
        floatSpeed={1.8}
        cardConfig={{
          name: 'Elena Vance',
          role: 'Head of Global Sales',
          company: 'CARDVAULT AI',
          phone: '+1 (415) 890-3321',
          email: 'elena@vanguardcloud.io',
        }}
      />

      {/* Secondary Background Company Cards */}
      <VisitingCardMesh
        position={[-2.25, 1.05, -1.2]}
        rotation={[0.15, 0.42, -0.14]}
        scale={0.62}
        floatSpeed={1.3}
        cardConfig={{
          bgTop: '#145BFF',
          bgBottom: '#0A2E8A',
          accent: '#63D8FF',
          name: 'Rohan Kapoor',
          role: 'Solutions Architect',
          company: 'ORBIT TECH',
          phone: '+91 98201 44510',
          email: 'rohan@orbittech.in',
          inverted: true,
        }}
      />

      <VisitingCardMesh
        position={[2.3, -0.25, -1.35]}
        rotation={[-0.1, -0.45, 0.12]}
        scale={0.6}
        floatSpeed={1.45}
        cardConfig={{
          bgTop: '#FFFFFF',
          bgBottom: '#F3EEFF',
          accent: '#A68BFF',
          name: 'Maya Lin',
          role: 'Product Director',
          company: 'NEXUS LABS',
          phone: '+65 8123 9901',
          email: 'maya@nexuslabs.sg',
        }}
      />

      <VisitingCardMesh
        position={[1.85, 1.45, -2.0]}
        rotation={[0.2, -0.25, -0.08]}
        scale={0.5}
        floatSpeed={1.15}
        cardConfig={{
          bgTop: '#0F1C42',
          bgBottom: '#1B3478',
          accent: '#087EFF',
          name: 'Daniel Brooks',
          role: 'Managing Partner',
          company: 'APEX VENTURES',
          phone: '+44 20 7946 0182',
          email: 'dbrooks@apexvc.co.uk',
          inverted: true,
        }}
      />

      <GlowingPlatform />

      <Sparkles
        count={42}
        scale={[7, 4.5, 4]}
        size={3.2}
        speed={0.45}
        opacity={0.75}
        color="#087EFF"
      />

      <ContactShadows
        position={[0, -1.56, 0]}
        opacity={0.32}
        scale={9}
        blur={2.4}
        far={4}
        color="#101C42"
      />
    </group>
  );
}

export default function HeroCardsScene() {
  const containerRef = useRef(null);
  const webglAvailable = useWebGLAvailable();
  const reducedMotion = useReducedMotion();
  const inView = useElementInView(containerRef);

  return (
    <div ref={containerRef} style={{ width: '100%', height: '100%' }}>
      {!webglAvailable || reducedMotion ? (
        <HeroCssFallback />
      ) : (
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.45, 6.4], fov: 42 }}
          frameloop={inView ? 'always' : 'demand'}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[5, 8, 6]} intensity={1.35} castShadow />
          <pointLight position={[-4, 2, 4]} intensity={0.9} color="#63D8FF" />
          <pointLight position={[4, -1, 2]} intensity={0.7} color="#A68BFF" />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2}
              color="#FFFFFF"
              scale={[8, 4, 1]}
              position={[0, 5, 4]}
              rotation={[Math.PI / 3, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.5}
              color="#63D8FF"
              scale={[4, 4, 1]}
              position={[-4, 1, 3]}
            />
          </Environment>

          <HeroSceneRig />
        </Canvas>
      )}
    </div>
  );
}
