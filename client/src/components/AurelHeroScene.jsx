
import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function FloatingElements() {
    const groupRef = useRef(null);
    const sphereRef = useRef(null);
    const ringRef = useRef(null);

    useFrame((state, delta) => {
        if (!groupRef.current) return;

        const pointerX = state.pointer.x;
        const pointerY = state.pointer.y;

        groupRef.current.rotation.y +=
            (pointerX * 0.12 - groupRef.current.rotation.y) *
            Math.min(delta * 1.5, 1);

        groupRef.current.rotation.x +=
            (-pointerY * 0.08 - groupRef.current.rotation.x) *
            Math.min(delta * 1.5, 1);

        if (sphereRef.current) {
            sphereRef.current.position.y =
                0.65 + Math.sin(state.clock.elapsedTime * 0.8) * 0.12;
        }

        if (ringRef.current) {
            ringRef.current.rotation.z += delta * 0.08;
        }
    });

    return (
        <group ref={groupRef}>

            {/* Main floating sphere */}
            <mesh ref={sphereRef} position={[-1.2, 0.65, 0]}>
                <sphereGeometry args={[0.22, 48, 48]} />
                <meshStandardMaterial
                    color="#eee3d3"
                    metalness={0.25}
                    roughness={0.22}
                />
            </mesh>

            {/* Small floating sphere */}
            <mesh position={[1.65, -0.65, 0.1]}>
                <sphereGeometry args={[0.12, 40, 40]} />
                <meshStandardMaterial
                    color="#d9c4aa"
                    metalness={0.3}
                    roughness={0.25}
                />
            </mesh>

            <mesh
                ref={ringRef}
                position={[1.25, 0.15, -0.2]}
                rotation={[0.2, 0.15, -0.25]}
            >
                <torusGeometry args={[1.15, 0.008, 12, 160]} />
                <meshBasicMaterial
                    color="#e8d2b8"
                    transparent
                    opacity={0.35}
                />
            </mesh>

        </group>
    );
}

function AurelHeroScene() {
    return (
        <div className="aurel-3d-scene" aria-hidden="true">

            <Canvas
                camera={{
                    position: [0, 0, 5],
                    fov: 45,
                }}
                dpr={[1, 1.5]}
                gl={{
                    alpha: true,
                    antialias: true,
                    powerPreference: "low-power",
                }}
                fallback={null}
            >
                <ambientLight intensity={1.8} />

                <directionalLight
                    position={[3, 4, 5]}
                    intensity={2}
                />

                <FloatingElements />
            </Canvas>

        </div>
    );
}

export default AurelHeroScene;
