import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore, THEMES } from '../store/store';

// Shader code
const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
uniform float uTime;
uniform float uSliders[12];
uniform sampler2D uCharAtlas;
uniform sampler2D uMessageTexture;
uniform vec2 uResolution;
uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;
uniform vec3 uColorTertiary;
uniform vec3 uColorBackground;

varying vec2 vUv;

// Simplex 2D noise
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }
float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  // Grid setup
  float cols = 80.0 + (uSliders[0] * 100.0); // Density
  float rows = 40.0 + (uSliders[0] * 50.0);
  
  vec2 gridUv = floor(vUv * vec2(cols, rows)) / vec2(cols, rows);
  vec2 cellUv = fract(vUv * vec2(cols, rows));

  // Noise / Pattern generation
  float speed = uTime * (0.1 + uSliders[1] * 2.0);
  float scale = 1.0 + uSliders[2] * 5.0;
  
  float n = snoise(gridUv * scale + vec2(speed, speed * 0.5));
  
  // Modulation from other sliders
  n += uSliders[3] * snoise(gridUv * scale * 2.0 - speed);
  n += uSliders[4] * sin(gridUv.x * 10.0 + uTime);
  
  // Map noise to character index
  float charIndex = floor(abs(n) * 16.0);
  charIndex = mod(charIndex, 16.0);
  
  // Texture Atlas Lookup
  float charWidth = 1.0 / 16.0;
  vec2 atlasUv = vec2(charIndex * charWidth + cellUv.x * charWidth, cellUv.y);
  
  vec4 charColor = texture2D(uCharAtlas, atlasUv);
  
  // Colorization using Theme Uniforms
  vec3 finalColor = mix(uColorPrimary, uColorSecondary, uSliders[5] + n);
  finalColor = mix(finalColor, uColorTertiary, max(0.0, sin(uTime + gridUv.y * 10.0) * uSliders[7])); // Glitch adds tertiary

  // Secret Message Logic
  vec4 msgColor = texture2D(uMessageTexture, vUv);
  float clarity = uSliders[8]; // Clarity slider
  
  // If message exists at this pixel
  if (msgColor.r > 0.1) {
      // Reveal based on clarity. If clarity is low, it's noisy. If high, it's clear.
      // We mix the message color (usually white/bright) with the grid color
      float reveal = smoothstep(1.0 - clarity, 1.0, msgColor.r);
      // Or better: modulate the character/color
      if (clarity > 0.5) {
          finalColor = mix(finalColor, uColorTertiary, msgColor.r * clarity);
          // Force a specific char for message? Or just brighten?
          // Let's just brighten for now to make it readable
          finalColor += vec3(0.5) * msgColor.r * clarity;
      }
  }
  
  // Glow / Intensity
  float alpha = charColor.r * (0.5 + uSliders[6]);
  
  if (charColor.r < 0.1) discard;

  gl_FragColor = vec4(finalColor, alpha);
}
`;

const generateCharAtlas = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const size = 64; // Size of one char
    const chars = " .:-=+*#%@012047"; // 16 chars
    canvas.width = size * 16;
    canvas.height = size;

    if (ctx) {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.font = `bold ${size * 0.8}px "Fira Code", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < chars.length; i++) {
            ctx.fillText(chars[i], i * size + size / 2, size / 2);
        }
    }
    return new THREE.CanvasTexture(canvas);
};

const generateMessageTexture = (message: string) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const width = 1024;
    const height = 512;
    canvas.width = width;
    canvas.height = height;

    if (ctx) {
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, width, height);

        if (message) {
            ctx.fillStyle = 'white';
            ctx.font = 'bold 100px "Fira Code", monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Wrap text if needed, but for now just center
            ctx.fillText(message, width / 2, height / 2);
        }
    }
    return new THREE.CanvasTexture(canvas);
};

export const AsciiGrid = () => {
    const meshRef = useRef<THREE.Mesh>(null);
    const { sliders, theme, secretMessage } = useStore();

    const uniforms = useMemo(() => ({
        uTime: { value: 0 },
        uSliders: { value: sliders },
        uCharAtlas: { value: generateCharAtlas() },
        uMessageTexture: { value: generateMessageTexture("") },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uColorPrimary: { value: new THREE.Color(THEMES[theme].primary) },
        uColorSecondary: { value: new THREE.Color(THEMES[theme].secondary) },
        uColorTertiary: { value: new THREE.Color(THEMES[theme].tertiary) },
        uColorBackground: { value: new THREE.Color(THEMES[theme].background) },
    }), []); // Empty dependency array for initial creation

    // Update uniforms when state changes
    useEffect(() => {
        uniforms.uSliders.value = sliders;
        uniforms.uColorPrimary.value.set(THEMES[theme].primary);
        uniforms.uColorSecondary.value.set(THEMES[theme].secondary);
        uniforms.uColorTertiary.value.set(THEMES[theme].tertiary);
        uniforms.uColorBackground.value.set(THEMES[theme].background);
    }, [sliders, theme, uniforms]);

    // Update message texture when message changes
    useEffect(() => {
        uniforms.uMessageTexture.value = generateMessageTexture(secretMessage);
    }, [secretMessage, uniforms]);

    // Parallax Logic
    const targetRotation = useRef(new THREE.Vector2(0, 0));
    const currentRotation = useRef(new THREE.Vector2(0, 0));

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            // Normalize to -1 to 1
            const x = (e.clientX / window.innerWidth) * 2 - 1;
            const y = -(e.clientY / window.innerHeight) * 2 + 1;
            targetRotation.current.set(y * 0.2, x * 0.2); // Tilt amount
        };

        const handleOrientation = (e: DeviceOrientationEvent) => {
            if (e.beta && e.gamma) {
                // Beta: -180 to 180 (front/back tilt)
                // Gamma: -90 to 90 (left/right tilt)
                // Normalize somewhat
                const x = THREE.MathUtils.clamp(e.beta / 45, -1, 1);
                const y = THREE.MathUtils.clamp(e.gamma / 45, -1, 1);
                targetRotation.current.set(x * 0.3, y * 0.3);
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('deviceorientation', handleOrientation);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('deviceorientation', handleOrientation);
        };
    }, []);

    useFrame((state) => {
        if (meshRef.current) {
            const material = meshRef.current.material as THREE.ShaderMaterial;
            material.uniforms.uTime.value = state.clock.elapsedTime;

            // Smooth interpolation for parallax
            currentRotation.current.lerp(targetRotation.current, 0.05);
            meshRef.current.rotation.x = currentRotation.current.x;
            meshRef.current.rotation.y = currentRotation.current.y;
        }
    });

    return (
        <mesh ref={meshRef} scale={[2, 2, 1]}>
            <planeGeometry args={[10, 10]} />
            <shaderMaterial
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                uniforms={uniforms}
                transparent={true}
            />
        </mesh>
    );
};
