import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface CyberBackgroundProps {
  scrollProgress?: number;
}

export const CyberBackground: React.FC<CyberBackgroundProps> = ({ scrollProgress }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef(scrollProgress ?? 0);

  useEffect(() => {
    if (scrollProgress !== undefined) {
      scrollRef.current = scrollProgress;
    }
  }, [scrollProgress]);

  // If scrollProgress prop is not explicitly provided, track window scroll automatically
  useEffect(() => {
    if (scrollProgress === undefined) {
      const handleScroll = () => {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = totalHeight > 0 ? window.scrollY / totalHeight : 0;
        scrollRef.current = progress;
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      handleScroll();
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    }
  }, [scrollProgress]);

  useEffect(() => {
    // Check user preference for reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Check WebGL availability safely
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        return;
      }
    } catch {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let animationFrameId: number;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.0012);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    camera.position.set(0, 0, 100);

    // 2. WebGL Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0); // Transparent so CSS background gradients blend
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.warn('WebGL initialization error, falling back to CSS background', e);
      return;
    }

    // 3. Digital Cybersecurity Particle Field (Crisp Luminous Monochrome Starlight)
    const particleCount = prefersReducedMotion ? 300 : 850;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    const silverColor = new THREE.Color(0x9ca3af); // gray-400 (crisp visible silver)
    const brightSilverColor = new THREE.Color(0xe4e4e7); // zinc-200 (bright luminous silver)
    const whiteColor = new THREE.Color(0xffffff); // pure luminous white

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 300;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 260;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 200;

      // Color distribution: crisp bright silver, white, and clear neutral nodes
      const randColor = Math.random();
      const color = randColor > 0.65 ? whiteColor : randColor > 0.3 ? brightSilverColor : silverColor;
      particleColors[i * 3] = color.r;
      particleColors[i * 3 + 1] = color.g;
      particleColors[i * 3 + 2] = color.b;

      particleSpeeds[i] = 0.22 + Math.random() * 0.42;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 2.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 4. Floating Cyber Network Nodes & Grid Lattice (Clean Crisp Network Constellation)
    const nodeCount = prefersReducedMotion ? 35 : 75;
    const nodePositions: THREE.Vector3[] = [];
    for (let i = 0; i < nodeCount; i++) {
      nodePositions.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 160,
          (Math.random() - 0.5) * 120,
          (Math.random() - 0.5) * 80
        )
      );
    }

    const linePositions: number[] = [];
    const maxDistance = 38;
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < maxDistance) {
          linePositions.push(
            nodePositions[i].x, nodePositions[i].y, nodePositions[i].z,
            nodePositions[j].x, nodePositions[j].y, nodePositions[j].z
          );
        }
      }
    }

    const networkGeometry = new THREE.BufferGeometry();
    networkGeometry.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(linePositions, 3)
    );

    const networkMaterial = new THREE.LineBasicMaterial({
      color: 0xa1a1aa,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });

    const networkLines = new THREE.LineSegments(networkGeometry, networkMaterial);
    scene.add(networkLines);

    // 5. Central Abstract Wireframe Security Geometry (Shield Polyhedron)
    const shieldGeometry = new THREE.IcosahedronGeometry(22, 1);
    const shieldMaterial = new THREE.MeshBasicMaterial({
      color: 0xa1a1aa,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const shieldNode = new THREE.Mesh(shieldGeometry, shieldMaterial);
    shieldNode.position.set(0, -5, -15);
    scene.add(shieldNode);

    // Inner glowing core
    const coreGeometry = new THREE.SphereGeometry(7, 16, 16);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const coreNode = new THREE.Mesh(coreGeometry, coreMaterial);
    shieldNode.add(coreNode);

    // 6. Interactive Mouse Parallax (Damped)
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // 7. Responsive Resizing
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 8. Animation & Render Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      clock.getDelta();
      const time = clock.getElapsedTime();

      // Damped mouse follow
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Subtle particle upward cyber stream
      const positions = particleGeometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const yIndex = i * 3 + 1;
        positions[yIndex] += particleSpeeds[i] * (prefersReducedMotion ? 0.05 : 0.25);
        if (positions[yIndex] > 130) {
          positions[yIndex] = -130;
        }
      }
      particleGeometry.attributes.position.needsUpdate = true;

      // Subtle wireframe rotation
      if (!prefersReducedMotion) {
        shieldNode.rotation.y = time * 0.08;
        shieldNode.rotation.x = Math.sin(time * 0.05) * 0.15;
        networkLines.rotation.y = time * 0.02;
        particles.rotation.y = time * 0.015;
      }

      // Scroll-driven camera parallax & node position interpolation
      const scrollFactor = scrollRef.current;
      camera.position.x = mouseX * 12;
      camera.position.y = -mouseY * 8 - scrollFactor * 45;
      camera.position.z = 100 - scrollFactor * 30;
      camera.lookAt(0, -scrollFactor * 40, -15);

      renderer.render(scene, camera);
    };

    animate();

    // 9. Thorough Cleanup on Unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      particleGeometry.dispose();
      particleMaterial.dispose();
      networkGeometry.dispose();
      networkMaterial.dispose();
      shieldGeometry.dispose();
      shieldMaterial.dispose();
      coreGeometry.dispose();
      coreMaterial.dispose();

      renderer.dispose();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-black"
      aria-hidden="true"
    >
      {/* Fallback & Atmospheric Layer 1: Dark Minimal Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(60,60,60,0.28),rgba(0,0,0,1))]" />
      
      {/* Atmospheric Layer 2: Subtle Neutral Architectural Cyber Grid Lines */}
      <div
        className="absolute inset-0 opacity-[0.065] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:5rem_5rem]"
      />

      {/* Atmospheric Layer 3: Horizon Atmospheric Subtle Illumination Arc */}
      <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[120vw] h-[380px] bg-[radial-gradient(ellipse_60%_40%_at_50%_100%,rgba(255,255,255,0.06),transparent_70%)] pointer-events-none" />

      {/* Atmospheric Layer 4: Neutral Ambient Depth Vignette */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[450px] bg-[radial-gradient(circle,rgba(255,255,255,0.03)_0%,transparent_70%)] blur-3xl pointer-events-none" />
    </div>
  );
};
