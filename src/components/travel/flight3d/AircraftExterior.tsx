import { useEffect, useMemo, useRef, type ReactElement } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const MODEL_PATH = '/media/flight3d/models/b787-exterior.glb';

export interface AircraftExteriorProps {
  visible?: boolean;
}

/**
 * Aeronave comercial exterior 3D real (Boeing 787 sin logotipo comercial).
 * Modelo: `amvlab/aircraft-models` (`B787_nologo.glb`, licencia CC BY 4.0).
 * Normalizado dinámicamente para quedar apoyado sobre la plataforma (`y = 0`)
 * con la nariz orientada hacia `-Z`.
 */
export function AircraftExterior({ visible = true }: AircraftExteriorProps): ReactElement {
  const { scene } = useGLTF(MODEL_PATH);
  const strobeRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const normalizedModel = useMemo(() => {
    const clone = scene.clone(true);

    // Calcular caja delimitadora original para normalizar tamaño y orientación
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    // Determinar eje más largo para alinear fuselaje y ajustar escala a ~48m visuales
    const maxDim = Math.max(size.x, size.y, size.z, 1);
    const targetSpan = 48;
    const scaleFactor = targetSpan / maxDim;

    const wrapper = new THREE.Group();
    clone.position.set(-center.x, -box.min.y, -center.z);

    // Mejorar respuesta PBR del fuselaje blanco sin alterar la geometría original
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
          mat.roughness = 0.34;
          mat.metalness = 0.24;
          if (!mat.map) {
            mat.color = new THREE.Color('#eef2f6');
          }
          mesh.material = mat;
        }
      }
    });

    // Rotar +90° en Y para orientar la nariz hacia -Z (frente a la cámara de embarque y pasarela)
    const inner = new THREE.Group();
    inner.add(clone);
    inner.rotation.y = Math.PI / 2;
    inner.scale.setScalar(scaleFactor);
    wrapper.add(inner);

    // Recalcular apoyo exacto en y = 0 tras rotar y escalar
    wrapper.updateMatrixWorld(true);
    const finalBox = new THREE.Box3().setFromObject(wrapper);
    inner.position.y -= finalBox.min.y;

    return wrapper;
  }, [scene]);

  useEffect(() => {
    return () => {
      normalizedModel.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else if (mesh.material) {
            mesh.material.dispose();
          }
        }
      });
    };
  }, [normalizedModel]);

  useFrame(({ clock }) => {
    if (!strobeRef.current) return;
    const t = clock.getElapsedTime();
    const pulse = Math.sin(t * 6.5) > 0.72 ? 1.0 : 0.12;
    strobeRef.current.opacity = pulse;
  });

  if (!visible) return <></>;

  return (
    <group position={[0, 0, -4]}>
      <primitive object={normalizedModel} />

      {/* Luces aeronáuticas de navegación (babor roja, estribor verde, anticolisión blanca) */}
      <mesh position={[-23.5, 4.4, 2.5]}>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshBasicMaterial color="#EF4444" />
      </mesh>
      <mesh position={[23.5, 4.4, 2.5]}>
        <sphereGeometry args={[0.26, 10, 10]} />
        <meshBasicMaterial color="#22C55E" />
      </mesh>
      <mesh position={[0, 13.8, 21]}>
        <sphereGeometry args={[0.32, 10, 10]} />
        <meshBasicMaterial ref={strobeRef} color="#FFFFFF" transparent opacity={0.9} />
      </mesh>
      {/* Luz cálida de puerta de embarque */}
      <pointLight position={[-4.5, 4.6, -15]} color="#FFE8C2" intensity={8} distance={18} />
    </group>
  );
}

useGLTF.preload(MODEL_PATH);
