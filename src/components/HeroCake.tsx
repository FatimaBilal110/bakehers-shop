import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Float } from "@react-three/drei";
import * as THREE from "three";

function CakeModel() {
  const group = useRef<THREE.Group>(null!);

  // This makes the cake rotate slowly on its own
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    group.current.rotation.y = t * 0.5;
  });

  return (
    <group ref={group} dispose={null}>
      {/* Bottom Tier */}
      <mesh position={[0, -0.5, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 1, 32]} />
        <meshStandardMaterial color="#5a3825" roughness={0.3} />
      </mesh>
      
      {/* Middle Tier */}
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[1.1, 1.1, 0.8, 32]} />
        <meshStandardMaterial color="#f5e6c8" roughness={0.3} />
      </mesh>

      {/* Top Cream/Icing */}
      <mesh position={[0, 0.9, 0]}>
        <torusGeometry args={[0.8, 0.2, 16, 100]} />
        <meshStandardMaterial color="#fff5ec" />
      </mesh>
    </group>
  );
}

export default function HeroCake() {
  return (
    <div className="w-full h-[500px] cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 2, 5], fov: 45 }}>
        <ambientLight intensity={0.7} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
          <CakeModel />
        </Float>

        <ContactShadows position={[0, -1.2, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
        
        {/* This allows the user to drag and rotate */}
        <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}