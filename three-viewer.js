/* =================================================
   Fresh Locker — Section 5 · 3D Viewer
   GLTFLoader-based viewer. Lazy-init when section enters view.
   ================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const container = document.getElementById('viewerCanvas');
const skeleton = document.getElementById('viewerSkeleton');
if (!container) {
  // Section not on this page — bail out silently.
} else {
  let initialized = false;

  const lazy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !initialized) {
        initialized = true;
        initViewer();
        lazy.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  lazy.observe(container);

  function initViewer() {
    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(
      35,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.5, 5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    /* ---- Lighting ---- */
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4ede0, 0.6);
    rimLight.position.set(-4, 2, -3);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(0, -3, 2);
    scene.add(fillLight);

    /* ---- OrbitControls ---- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.78;

    let userInteracted = false;
    renderer.domElement.addEventListener('pointerdown', () => {
      userInteracted = true;
      controls.autoRotate = false;
    });

    /* ---- Load GLB ---- */
    let model = null;
    const loader = new GLTFLoader();
    loader.load(
      './uploads-files-6195889-fruitpackglb.glb',
      (gltf) => {
        model = gltf.scene;

        // Auto-center and normalize scale
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = 2.2;
        const scale = targetSize / maxDim;

        model.scale.setScalar(scale);
        model.position.sub(center.multiplyScalar(scale));

        // Adjust camera distance based on model size
        const scaledSize = targetSize;
        camera.position.set(0, scaledSize * 0.2, scaledSize * 2.2);
        controls.target.set(0, 0, 0);
        controls.update();

        scene.add(model);

        // Subtle base shadow disc
        const shadowGeo = new THREE.CircleGeometry(targetSize * 0.7, 64);
        const shadowMat = new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 0.07
        });
        const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
        shadowDisc.rotation.x = -Math.PI / 2;
        shadowDisc.position.y = box.min.y * scale - 0.01;
        scene.add(shadowDisc);

        // Hide skeleton
        if (skeleton) {
          skeleton.classList.add('hidden');
          setTimeout(() => skeleton.remove(), 600);
        }
      },
      undefined,
      (err) => {
        console.error('GLB load error:', err);
        if (skeleton) {
          const p = skeleton.querySelector('p');
          if (p) p.textContent = '모델을 불러올 수 없습니다.';
        }
      }
    );

    /* ---- Resize ---- */
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    /* ---- Animate ---- */
    const animate = () => {
      requestAnimationFrame(animate);
      if (model && !userInteracted) {
        model.position.y += (Math.sin(performance.now() * 0.001) * 0.02 - model.position.y) * 0.05;
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
  }
}
