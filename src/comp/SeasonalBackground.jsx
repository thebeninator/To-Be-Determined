import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DoubleSide, MathUtils, Shape } from "three";

const FALL_LEAF_COUNT = 42;
const SNOW_PARTICLE_COUNT = 300;
const FLOWER_COUNT = 42;

const PALETTES = {
  winter: {
    sky: "#e4e4e4",
    horizon: "#bcbcbc",
    ground: "#eeeeee",
    groundShadow: "#c7c7c7",
    tree: "#606060",
    trunk: "#333333",
    snow: "#fafafa",
  },
  spring: {
    sky: "#ededed",
    horizon: "#c4c4c4",
    ground: "#a9c9ae",
    groundShadow: "#a3a3a3",
    tree: "#cadac1",
    trunk: "#3f3f3f",
    snow: "#f5f5f5",
  },
  summer: {
    sky: "#e9e9e9",
    horizon: "#a9a9a9",
    ground: "#f6f7d5",
    groundShadow: "#a6a6a6",
    tree: "#505050",
    trunk: "#303030",
    snow: "#f3f3f3",
    water: "#bee3fc",
    foam: "#eeeeee",
  },
  fall: {
    sky: "#ffdead",
    horizon: "#999999",
    ground: "#f1e3bb",
    groundShadow: "#707070",
    tree: "#e0c090",
    trunk: "#292929",
    snow: "#eeeeee",
    path: "#ffefc3",
  },
};

const WINTER_TREE_LAYOUT = [
  { position: [-8.5, -2.78, -12], scale: 1.55 },
  { position: [-7.0, -2.78, -9], scale: 1.16 },
  { position: [-5.3, -2.78, -14], scale: 1.3 },
  { position: [-3.7, -2.78, -11], scale: 0.92 },
  { position: [-2.0, -2.78, -16], scale: 0.8 },
  { position: [2.0, -2.78, -16], scale: 0.8 },
  { position: [3.7, -2.78, -11], scale: 0.92 },
  { position: [5.3, -2.78, -14], scale: 1.3 },
  { position: [7.0, -2.78, -9], scale: 1.16 },
  { position: [8.5, -2.78, -12], scale: 1.55 },
];

const FALL_TREE_LAYOUT = [
  { position: [-7.2, -2.78, -4.5], scale: 1.35 },
  { position: [7.2, -2.78, -4.5], scale: 1.35 },
  { position: [-6.0, -2.78, -7.2], scale: 1.18 },
  { position: [6.0, -2.78, -7.2], scale: 1.18 },
  { position: [-5.0, -2.78, -10], scale: 1.05 },
  { position: [5.0, -2.78, -10], scale: 1.05 },
  { position: [-4.0, -2.78, -13], scale: 0.9 },
  { position: [4.0, -2.78, -13], scale: 0.9 },
  { position: [-3.0, -2.78, -16], scale: 0.72 },
  { position: [3.0, -2.78, -16], scale: 0.72 },
];

const SCENIC_TREE_LAYOUT = [
  { position: [-8.0, -2.78, -13], scale: 1.2 },
  { position: [-6.0, -2.78, -10], scale: 0.82 },
  { position: [-3.8, -2.78, -16], scale: 0.7 },
  { position: [3.8, -2.78, -16], scale: 0.7 },
  { position: [6.0, -2.78, -10], scale: 0.82 },
  { position: [8.0, -2.78, -13], scale: 1.2 },
];

const PALM_TREE_LAYOUT = [
  { position: [-8.0, -2.78, -7], scale: 1.32, lean: -0.16 },
  { position: [8.0, -2.78, -8], scale: 1.42, lean: 0.16 },
  { position: [-6.25, -2.78, -12], scale: 0.98, lean: -0.1 },
  { position: [6.2, -2.78, -13], scale: 1.04, lean: 0.1 },
];

const LEAF_SHAPE = (() => {
  const shape = new Shape();
  shape.moveTo(0, 0.5);
  shape.bezierCurveTo(0.34, 0.28, 0.34, -0.24, 0, -0.5);
  shape.bezierCurveTo(-0.34, -0.24, -0.34, 0.28, 0, 0.5);
  return shape;
})();

const PATH_SHAPE = (() => {
  const shape = new Shape();
  shape.moveTo(-3.15, -12);
  shape.lineTo(3.15, -12);
  shape.lineTo(1.0, 10);
  shape.lineTo(-1.0, 10);
  shape.closePath();
  return shape;
})();

const LEAF_COLORS = ["#ccb4a6", "#ad9b7f", "#c4b584", "#ebbe9a"];

function seededUnit(index, offset) {
  const value = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function seededSigned(index, offset) {
  return seededUnit(index, offset) * 2 - 1;
}

function seasonFromMonth(month) {
  if (month === 11 || month <= 1) return "winter";
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  return "fall";
}

function useMouseParallax() {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    function updatePointer(event) {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    }

    window.addEventListener("pointermove", updatePointer, { passive: true });
    return () => window.removeEventListener("pointermove", updatePointer);
  }, []);

  return pointer;
}

function ParallaxCamera() {
  const pointer = useMouseParallax();

  useFrame(({ camera }) => {
    camera.position.x = MathUtils.lerp(camera.position.x, pointer.current.x * 1.2, 0.035);
    camera.position.y = MathUtils.lerp(camera.position.y, 1.25 + pointer.current.y * 1, 0.035);
    camera.lookAt(0, -0.25, -10);
  });

  return null;
}

function Sun({ position, summer = false }) {
  const sunRef = useRef();

  useFrame(({ clock }) => {
    if (!sunRef.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 0.45) * (summer ? 0.06 : 0.03);
    sunRef.current.scale.setScalar(pulse);
  });

  return (
    <group ref={sunRef} position={position}>
      <mesh>
        <sphereGeometry args={[1.35, 24, 16]} />
        <meshBasicMaterial color={summer ? "#f8f7ad": "#d0d0d0"} />
      </mesh>
      <mesh position={[0, 0, -0.08]}>
        <ringGeometry args={[1.65, 1.78, 40]} />
        <meshBasicMaterial color={summer ? "#f8daad": "#d0d0d0"} transparent opacity={1} />
      </mesh>
      {Array.from({ length: 8 }, (_, index) => (
        <mesh
          key={index}
          rotation={[0, 0, (index * Math.PI) / 4]}
          position={[0, 0, -0.03]}
        >
          <boxGeometry args={[0.075, 2.2, 0.025]} />
          <meshBasicMaterial color="#9b9b9b" transparent opacity={1} />
        </mesh>
      ))}
    </group>
  );
}

function Cloud({ position, scale = 1, opacity = 0.6, speed = 0.04 }) {
  const cloudRef = useRef();
  const initialX = position[0];

  useFrame(({ clock }) => {
    if (!cloudRef.current) return;
    cloudRef.current.position.x = initialX + Math.sin(clock.elapsedTime * speed) * 0.5;
  });

  return (
    <group ref={cloudRef} position={position} scale={scale}>
      <mesh position={[-0.78, 0, 0]}>
        <sphereGeometry args={[0.7, 18, 14]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={opacity} roughness={1} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.95, 18, 14]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={opacity} roughness={1} />
      </mesh>
      <mesh position={[0.82, 0, 0]}>
        <sphereGeometry args={[0.62, 18, 14]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={opacity} roughness={1} />
      </mesh>
    </group>
  );
}

function SkyBackdrop({ color }) {
  return (
    <mesh position={[0, 0.6, -26]}>
      <planeGeometry args={[60, 34]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function Ground({ season, palette }) {
  const isBeach = season === "summer";

  return (
    <group>
      {isBeach ? (
        <>
          <mesh position={[0, -2.8, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[50, 18]} />
            <meshStandardMaterial color={palette.ground} roughness={1} side={DoubleSide} />
          </mesh>
          <mesh position={[0, -2.76, -14]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[50, 12]} />
            <meshStandardMaterial color={palette.water} roughness={0.7} side={DoubleSide} />
          </mesh>
          <mesh position={[0, -1.8, -20]}>
            <planeGeometry args={[50, 4]} />
            <meshBasicMaterial color={palette.water} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, -2.82, -8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[50, 32]} />
          <meshStandardMaterial color={palette.ground} roughness={1} side={DoubleSide} />
        </mesh>
      )}

      {season === "fall" && (
        <mesh position={[0, -2.78, -7]} rotation={[-Math.PI / 2, 0, 0]}>
          <shapeGeometry args={[PATH_SHAPE]} />
          <meshStandardMaterial color={palette.path} roughness={1} side={DoubleSide} />
        </mesh>
      )}
    </group>
  );
}

function BareBranches({ color }) {
  return (
    <>
      <mesh position={[0.42, 2.05, 0]} rotation={[0, 0, -0.55]}>
        <cylinderGeometry args={[0.055, 0.09, 1.45, 6]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[-0.42, 2.15, 0]} rotation={[0, 0, 0.55]}>
        <cylinderGeometry args={[0.055, 0.09, 1.55, 6]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[0.1, 2.65, 0]} rotation={[0, 0, -0.24]}>
        <cylinderGeometry args={[0.035, 0.06, 1.15, 6]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </>
  );
}

function LeafyTree({ position, scale, palette, season }) {
  const treeRef = useRef();
  const foliageColor = palette.tree;

  useFrame(({ clock }) => {
    if (!treeRef.current) return;
    treeRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.35 + position[0]) * 0.012;
  });

  return (
    <group ref={treeRef} position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 1.8, 8]} />
        <meshStandardMaterial color={palette.trunk} roughness={1} />
      </mesh>
      <BareBranches color={palette.trunk} />
      <mesh position={[0, 2.95, 0]}>
        <dodecahedronGeometry args={[1.12, 1]} />
        <meshStandardMaterial color={foliageColor} flatShading roughness={1} />
      </mesh>
      <mesh position={[-0.82, 2.62, 0.05]} scale={0.78}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={foliageColor} flatShading roughness={1} />
      </mesh>
      <mesh position={[0.8, 2.62, 0.05]} scale={0.8}>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color={foliageColor} flatShading roughness={1} />
      </mesh>
    </group>
  );
}

function PineTree({ position, scale, palette }) {
  const treeRef = useRef();

  useFrame(({ clock }) => {
    if (!treeRef.current) return;
    treeRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.3 + position[0]) * 0.01;
  });

  return (
    <group ref={treeRef} position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.18, 0.3, 1.8, 8]} />
        <meshStandardMaterial color={palette.trunk} roughness={1} />
      </mesh>
      <mesh position={[0, 2.0, 0]}>
        <coneGeometry args={[1.2, 2.0, 8]} />
        <meshStandardMaterial color={palette.tree} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 2.95, 0]}>
        <coneGeometry args={[0.9, 1.75, 8]} />
        <meshStandardMaterial color={palette.tree} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 3.75, 0]}>
        <coneGeometry args={[0.56, 1.35, 8]} />
        <meshStandardMaterial color={palette.tree} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 2.6, 0.03]} scale={[1.02, 0.16, 0.85]}>
        <coneGeometry args={[1.18, 0.3, 8]} />
        <meshStandardMaterial color={palette.snow} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 3.38, 0.03]} scale={[0.78, 0.14, 0.78]}>
        <coneGeometry args={[0.92, 0.28, 8]} />
        <meshStandardMaterial color={palette.snow} flatShading roughness={1} />
      </mesh>
      <mesh position={[0, 4.0, 0.03]} scale={[0.5, 0.12, 0.5]}>
        <coneGeometry args={[0.58, 0.24, 8]} />
        <meshStandardMaterial color={palette.snow} flatShading roughness={1} />
      </mesh>
    </group>
  );
}

function TreeLine({ season, palette }) {
  const layout = season === "winter"
    ? WINTER_TREE_LAYOUT
    : season === "fall" ? FALL_TREE_LAYOUT : SCENIC_TREE_LAYOUT;

  return (
    <group>
      {layout.map((tree, index) => (
        season === "winter" ? (
          <PineTree key={index} {...tree} palette={palette} />
        ) : (
          <LeafyTree key={index} {...tree} palette={palette} season={season} />
        )
      ))}
    </group>
  );
}

function MountainRange({ palette }) {
  const mountains = [
    { position: [-8, -1.6, -22], scale: [2.8, 1.2, 1], height: 5.5 },
    { position: [-3.2, -1.8, -21], scale: [2.5, 1.1, 1], height: 4.5 },
    { position: [1.6, -1.7, -22], scale: [3.2, 1.3, 1], height: 5.7 },
    { position: [7, -1.6, -21], scale: [2.9, 1.2, 1], height: 5.1 },
  ];

  return (
    <group>
      {mountains.map((mountain, index) => (
        <group key={index} position={mountain.position} scale={mountain.scale}>
          <mesh>
            <coneGeometry args={[3.3, mountain.height, 5]} />
            <meshStandardMaterial color={palette.horizon} flatShading roughness={1} />
          </mesh>
          <mesh position={[0, mountain.height * 0.28, 0.08]} scale={[0.58, 0.48, 0.58]}>
            <coneGeometry args={[3.25, mountain.height, 5]} />
            <meshStandardMaterial color={palette.snow} flatShading roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GrassTufts({ count = 18 }) {
  return (
    <group>
      {Array.from({ length: count }, (_, index) => {
        const x = seededSigned(index, 21) * 10;
        const z = -3 - seededUnit(index, 22) * 14;
        const scale = 0.25 + seededUnit(index, 23) * 0.10;

        return (
          <group key={index} position={[x, -2.66, z]} scale={scale}>
            {[-0.12, 0, 0.12].map((offset, bladeIndex) => (
              <mesh
                key={bladeIndex}
                position={[offset, 0.22, 0]}
                rotation={[0, 0, (bladeIndex - 1) * 0.25]}
              >
                <coneGeometry args={[0.045, 0.48, 4]} />
                <meshStandardMaterial color="#96aa86" roughness={1} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function Flower({ position, scale }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.018, 0.025, 0.46, 5]} />
        <meshStandardMaterial color="#666666" roughness={1} />
      </mesh>
      {[
        [0.09, 0.46, 0],
        [-0.09, 0.46, 0],
        [0, 0.46, 0.09],
        [0, 0.46, -0.09],
      ].map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]} scale={[0.75, 0.25, 0.75]}>
          <sphereGeometry args={[0.1, 8, 6]} />
          <meshStandardMaterial color="#f2f2f2" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 0.46, 0]}>
        <sphereGeometry args={[0.065, 8, 6]} />
        <meshStandardMaterial color="#ead5f3" roughness={1} />
      </mesh>
    </group>
  );
}

function FlowerMeadow() {
  return (
    <group>
      {Array.from({ length: FLOWER_COUNT }, (_, index) => (
        <Flower
          key={index}
          position={[
            seededSigned(index, 41) * 10,
            -2.68,
            -3 - seededUnit(index, 42) * 14,
          ]}
          scale={0.65 + seededUnit(index, 43) * 0.5}
        />
      ))}
    </group>
  );
}

function SnowBanks() {
  return (
    <group>
      {[
        [-7.2, -2.55, -6, 1.6],
        [6.7, -2.57, -7, 1.9],
        [-3.1, -2.7, -11, 1.2],
      ].map(([x, y, z, scale], index) => (
        <mesh key={index} position={[x, y, z]} scale={[scale, 0.26, 0.7]}>
          <sphereGeometry args={[1, 18, 10]} />
          <meshStandardMaterial color="#f8f8f8" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function GroundLeaves() {
  return (
    <group>
      {Array.from({ length: 30 }, (_, index) => (
        <mesh
          key={index}
          position={[
            seededSigned(index, 31) * 3.8,
            -2.64,
            -3 - seededUnit(index, 32) * 14,
          ]}
          rotation={[-Math.PI / 2, 0, seededUnit(index, 33) * Math.PI]}
          scale={0.13 + seededUnit(index, 34) * 0.13}
        >
          <shapeGeometry args={[LEAF_SHAPE]} />
          <meshStandardMaterial
            color={LEAF_COLORS[index % LEAF_COLORS.length]}
            side={DoubleSide}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function createWaveShape(width, amplitude, thickness, phase) {
  const shape = new Shape();
  const segments = 18;

  shape.moveTo(-width / 2, 0);
  for (let index = 0; index <= segments; index += 1) {
    const x = -width / 2 + (width * index) / segments;
    const y = amplitude * Math.sin((index / segments) * Math.PI * 2 + phase);
    shape.lineTo(x, y);
  }

  for (let index = segments; index >= 0; index -= 1) {
    const x = -width / 2 + (width * index) / segments;
    const y = amplitude * Math.sin((index / segments) * Math.PI * 2 + phase) + thickness;
    shape.lineTo(x, y);
  }

  shape.closePath();
  return shape;
}

function WaveBand({ position, width, amplitude, thickness, phase, color, opacity }) {
  const shape = useMemo(
    () => createWaveShape(width, amplitude, thickness, phase),
    [amplitude, phase, thickness, width]
  );

  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <shapeGeometry args={[shape]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={DoubleSide} />
    </mesh>
  );
}

function OceanWaves() {
  const wavesRef = useRef();
  const waveBands = [
    { position: [0, -2.7, -8.4], width: 13, amplitude: 0.04, thickness: 0.07*2, phase: 0.2, color: "#ededed", opacity: 0.88 },
    { position: [-1.7, -2.71, -9.4], width: 10, amplitude: 0.055, thickness: 0.08*2, phase: 1.6, color: "#bdbdbd", opacity: 0.66 },
    { position: [2.2, -2.72, -10.8], width: 12, amplitude: 0.07, thickness: 0.1*2, phase: 2.8, color: "#eeeeee", opacity: 0.78 },
    { position: [-2.6, -2.73, -12.5], width: 9, amplitude: 0.09, thickness: 0.11*2, phase: 0.8, color: "#c7c7c7", opacity: 0.62 },
    { position: [1.8, -2.74, -14.3], width: 13, amplitude: 0.1, thickness: 0.12*2, phase: 2.4, color: "#eeeeee", opacity: 0.7 },
    { position: [-1.2, -2.75, -16.5], width: 10, amplitude: 0.12, thickness: 0.13*2, phase: 4.1, color: "#b8b8b8", opacity: 0.58 },
  ];

  useFrame(({ clock }) => {
    if (!wavesRef.current) return;
    wavesRef.current.position.x = Math.sin(clock.elapsedTime * 0.28) * 2;
    wavesRef.current.position.z = Math.sin(clock.elapsedTime * 0.18) * 2;
  });

  return (
    <group ref={wavesRef}>
      {waveBands.map((wave, index) => (
        <WaveBand key={index} {...wave} />
      ))}
    </group>
  );
}

function Snowfall({ color, size, opacity, seedOffset = 0 }) {
  const snowRef = useRef();
  const particles = useMemo(() => (
    Array.from({ length: SNOW_PARTICLE_COUNT }, (_, index) => ({
      x: seededSigned(index, seedOffset + 1) * 12,
      baseX: seededSigned(index, seedOffset + 2) * 12,
      y: seededUnit(index, seedOffset + 3) * 16 - 5,
      z: -seededUnit(index, seedOffset + 4) * 18 - 2,
      speed: 0.55 + seededUnit(index, seedOffset + 5) * 1.2,
      sway: seededUnit(index, seedOffset + 6) * Math.PI * 2 + seedOffset + index,
    }))
  ), [seedOffset]);

  const positions = useMemo(() => {
    const initialPositions = new Float32Array(SNOW_PARTICLE_COUNT * 3);
    particles.forEach((particle, index) => {
      initialPositions[index * 3] = particle.x;
      initialPositions[index * 3 + 1] = particle.y;
      initialPositions[index * 3 + 2] = particle.z;
    });
    return initialPositions;
  }, [particles]);

  useFrame(({ clock }, delta) => {
    if (!snowRef.current) return;

    const positionAttribute = snowRef.current.geometry.attributes.position;
    particles.forEach((particle, index) => {
      particle.y -= particle.speed * delta;
      particle.x = particle.baseX + Math.sin(clock.elapsedTime * 0.8 + particle.sway) * 0.45;

      if (particle.y < -8) {
        particle.y = 9;
        particle.baseX = seededSigned(index, Math.floor(clock.elapsedTime) + seedOffset + 7) * 12;
      }

      positionAttribute.setXYZ(index, particle.x, particle.y, particle.z);
    });
    positionAttribute.needsUpdate = true;
  });

  return (
    <points ref={snowRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={opacity}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function FallingLeaf({ index }) {
  const leafRef = useRef();
  const parameters = useMemo(() => ({
    x: seededSigned(index, 1) * 10,
    y: seededUnit(index, 2) * 15 - 4,
    z: -seededUnit(index, 3) * 12 - 2,
    speed: 0.55 + seededUnit(index, 4) * 0.8,
    sway: seededUnit(index, 5) * Math.PI * 2,
    spinX: seededSigned(index, 6) * 2.2,
    spinY: seededSigned(index, 7) * 2.8,
    spinZ: seededSigned(index, 8) * 1.8,
    scale: 0.36 + seededUnit(index, 9) * 0.34,
    color: LEAF_COLORS[index % LEAF_COLORS.length],
  }), [index]);

  useFrame(({ clock }, delta) => {
    if (!leafRef.current) return;

    leafRef.current.position.y -= parameters.speed * delta;
    leafRef.current.position.x += Math.sin(clock.elapsedTime * 0.7 + parameters.sway) * delta * 0.5;
    leafRef.current.rotation.x += parameters.spinX * delta;
    leafRef.current.rotation.y += parameters.spinY * delta;
    leafRef.current.rotation.z += parameters.spinZ * delta;

    if (leafRef.current.position.y < -8) {
      leafRef.current.position.y = 9;
      leafRef.current.position.x = parameters.x;
    }
  });

  return (
    <mesh
      ref={leafRef}
      position={[parameters.x, parameters.y, parameters.z]}
      scale={parameters.scale}
    >
      <shapeGeometry args={[LEAF_SHAPE]} />
      <meshBasicMaterial
        color={parameters.color}
        side={DoubleSide}
        transparent
        opacity={0.82}
        depthWrite={false}
      />
    </mesh>
  );
}

function FallingLeaves() {
  return (
    <group>
      {Array.from({ length: FALL_LEAF_COUNT }, (_, index) => (
        <FallingLeaf key={index} index={index} />
      ))}
    </group>
  );
}

function HeatHazeRibbon({ position, scale, seed, fadeRef, fadeIn }) {
  const materialRef = useRef();
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSeed: { value: seed },
    uOpacity: { value: fadeIn ? 1 : 1 },
  }), [fadeIn, seed]);

  useFrame(({ clock }) => {
    if (!materialRef.current) return;
    const transitionOpacity = fadeIn ? fadeRef.current : 1 - fadeRef.current;
    materialRef.current.uniforms.uTime.value = clock.elapsedTime;
    materialRef.current.uniforms.uOpacity.value = Math.max(0, transitionOpacity) * 0.28;
  });

  return (
    <mesh position={position} scale={scale}>
      <planeGeometry args={[1.6, 3.3, 18, 36]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={HEAT_HAZE_VERTEX_SHADER}
        fragmentShader={HEAT_HAZE_FRAGMENT_SHADER}
        transparent
        depthWrite={false}
        side={DoubleSide}
      />
    </mesh>
  );
}

function SeasonalContent({ season, fadeRef, fadeIn }) {
  const palette = PALETTES[season];

  return (
    <group>
      <SkyBackdrop color={palette.sky} />
      <Ground season={season} palette={palette} />

      {season === "winter" && (
        <>
          <MountainRange palette={palette} />
          <TreeLine season={season} palette={palette} />
          <Sun position={[6.7, 5.1, -19]} />
          <Cloud position={[-4.8, 4.1, -15]} scale={1.1} opacity={0.58} speed={0.025} />
          <Cloud position={[1.2, 5.6, -18]} scale={0.75} opacity={0.42} speed={0.02} />
          <SnowBanks />
          <Snowfall color="#ffffff" size={0.25} opacity={0.92} />
          <Snowfall color="#9a9a9a" size={0.1} opacity={0.72} seedOffset={Math.PI} />
        </>
      )}

      {season === "fall" && (
        <>
          <TreeLine season={season} palette={palette} />
          <Cloud position={[-4.8, 5.1, -16]} scale={0.8} opacity={0.38} speed={0.025} />
          <GroundLeaves />
          <FallingLeaves />
        </>
      )}

      {season === "spring" && (
        <>
          <Sun position={[5.8, 5.5, -16]} />
          <Cloud position={[-4.9, 4.5, -14]} scale={1.15} opacity={0.6} />
          <Cloud position={[0.5, 5.7, -17]} scale={0.75} opacity={0.5} />
          <TreeLine season={season} palette={palette} />
          <GrassTufts count={300} />
          <FlowerMeadow />
        </>
      )}

      {season === "summer" && (
        <>
          <Sun position={[6.5, 5.3, -15]} summer />
          {/* <Cloud position={[-5.0, 4.7, -14]} scale={0.9} opacity={0.52} />
          <Cloud position={[2.0, 5.35, -18]} scale={0.7} opacity={0.42} /> */}
          <OceanWaves />
        </>
      )}
    </group>
  );
}

function updateGroupOpacity(group, transitionOpacity) {
  if (!group) return;

  group.traverse((object) => {
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];

    materials.forEach((material) => {
      if (material.userData.transitionBaseOpacity === undefined) {
        material.userData.transitionBaseOpacity = material.opacity;
        material.needsUpdate = true;
      }
      material.transparent = true;
      material.opacity = material.userData.transitionBaseOpacity * transitionOpacity;
      material.depthWrite = transitionOpacity > 0.98;
    });
  });
}

function FadingScene({ season, progressRef, fadeIn }) {
  const groupRef = useRef();

  useLayoutEffect(() => {
    const initialOpacity = fadeIn ? progressRef.current : 1 - progressRef.current;
    updateGroupOpacity(groupRef.current, initialOpacity);
  }, [fadeIn, progressRef]);

  useFrame(() => {
    const transitionOpacity = fadeIn ? progressRef.current : 1 - progressRef.current;
    updateGroupOpacity(groupRef.current, Math.max(0, transitionOpacity));
  });

  return (
    <group ref={groupRef}>
      <SeasonalContent season={season} fadeRef={progressRef} fadeIn={fadeIn} />
    </group>
  );
}

function TransitioningSeasonalScene({ season, onTransition }) {
  const [activeSeason, setActiveSeason] = useState(season);
  const [outgoingSeason, setOutgoingSeason] = useState(null);
  const progressRef = useRef(1);
  const completedRef = useRef(true);

  useEffect(() => {
    if (season === activeSeason) return;

    onTransition?.(true);
    setOutgoingSeason(activeSeason);
    setActiveSeason(season);
    progressRef.current = 0;
    completedRef.current = false;
  }, [activeSeason, onTransition, season]);

  useFrame((_, delta) => {
    if (progressRef.current >= 1) return;

    progressRef.current = Math.min(1, progressRef.current + delta / 0.75);
    if (progressRef.current === 1 && !completedRef.current) {
      completedRef.current = true;
      onTransition?.(false);
      setOutgoingSeason(null);
    }
  });

  return (
    <>
      <color attach="background" args={["#e4e4e4"]} />
      <fog attach="fog" args={["#e4e4e4", 30, 90]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[4, 9, 8]} intensity={0.6} />
      <ParallaxCamera />

      {outgoingSeason && (
        <FadingScene
          key={`outgoing-${outgoingSeason}`}
          season={outgoingSeason}
          progressRef={progressRef}
          fadeIn={false}
        />
      )}
      <FadingScene
        key={`active-${activeSeason}`}
        season={activeSeason}
        progressRef={progressRef}
        fadeIn
      />
    </>
  );
}

function SeasonalBackground({ month }) {
  const nextSeason = seasonFromMonth(month);
  const [season, setSeason] = useState(() => nextSeason || "winter");
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (nextSeason && nextSeason !== season) setSeason(nextSeason);
  }, [nextSeason, season]);

  return (
    <>
      <div className="seasonal-background" aria-hidden="true">
        <Canvas
          camera={{ fov: 25, near: 0.1, far: 100, position: [0, 1.25, 18] }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, powerPreference: "high-performance" }}
        >
          <fog attach="fog" args={["#e4e4e4", 30, 70]} />
          <TransitioningSeasonalScene season={season} onTransition={setIsTransitioning} />
        </Canvas>
      </div>
      <div
        className={`seasonal-transition-veil${isTransitioning ? " is-visible" : ""}`}
        aria-hidden="true"
      >
        {/* <span>Loading seasonal scene...</span> */}
      </div>
    </>
  );
}

export default SeasonalBackground;
