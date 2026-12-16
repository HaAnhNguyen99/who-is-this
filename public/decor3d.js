// Đồ trang trí 3D (model .glb trong /models): vòng tầm gửi, quả cầu, chú lùn, tuần lộc.
// Model rất nặng (hàng triệu tam giác), nên mỗi model chỉ được dựng hình MỘT lần thành ảnh;
// chuyển động đung đưa/nhún làm bằng CSS. Sau khi tải xong, đồ trang trí không tốn GPU mỗi khung hình.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// x, y: tâm (px trên màn hình 1080×1920); size: cạnh lớn nhất (px); turn: xoay nghiêng về phía giữa
const ITEMS = [
  { file: 'wreath.glb', x: 84, y: 96, size: 250, turn: 0.25, anim: 'swing' },
  { file: 'wreath.glb', x: 996, y: 96, size: 250, turn: -0.25, anim: 'swing' },
  { file: 'bauble.glb', x: 48, y: 440, size: 160, turn: 0.35, anim: 'bob' },
  { file: 'bauble.glb', x: 1034, y: 380, size: 150, turn: -0.35, anim: 'bob' },
  { file: 'bauble.glb', x: 1036, y: 1130, size: 150, turn: -0.35, anim: 'bob' },
  { file: 'bauble.glb', x: 50, y: 1290, size: 150, turn: 0.35, anim: 'bob' },
  { file: 'gnome.glb', x: 52, y: 860, size: 270, turn: 0.45, anim: 'sway' },
  { file: 'reindeer.glb', x: 960, y: 1825, size: 200, turn: -0.4, anim: 'bob' },
];

export async function setupDecor3D(layer) {
  const scale = Math.min(2, Math.max(1, devicePixelRatio));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3c5a46, 1.8));
  const key = new THREE.DirectionalLight(0xfff2dd, 2.4);
  key.position.set(-0.6, 1, 1.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xcfe3ff, 0.8);
  fill.position.set(1, 0.3, 0.8);
  scene.add(fill);

  const loader = new GLTFLoader();
  const files = [...new Set(ITEMS.map((i) => i.file))];
  // tải lần lượt từng model, dựng xong thì giải phóng để đỡ tốn bộ nhớ
  for (const file of files) {
    let gltf;
    try {
      gltf = await loader.loadAsync('/models/' + file);
    } catch (e) {
      console.warn('Không tải được model', file, e);
      continue;
    }
    const model = gltf.scene;
    const pivot = new THREE.Group();
    pivot.add(model);
    scene.add(pivot);
    for (const it of ITEMS.filter((i) => i.file === file)) {
      pivot.rotation.y = it.turn;
      pivot.updateMatrixWorld(true);
      // khung hình theo hộp bao sau khi xoay
      const box = new THREE.Box3().setFromObject(pivot);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      const k = it.size / Math.max(size.x, size.y); // px trên mỗi đơn vị
      const wPx = Math.ceil(size.x * k), hPx = Math.ceil(size.y * k);
      const depth = size.z + 10;
      const cam = new THREE.OrthographicCamera(-size.x / 2, size.x / 2, size.y / 2, -size.y / 2, 0.01, depth * 2);
      cam.position.set(center.x, center.y, center.z + depth);
      renderer.setSize(wPx * scale, hPx * scale, false);
      renderer.render(scene, cam);

      const cv = document.createElement('canvas');
      cv.width = wPx * scale;
      cv.height = hPx * scale;
      cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
      cv.className = 'd3 ' + it.anim;
      Object.assign(cv.style, {
        left: it.x - wPx / 2 + 'px', top: it.y - hPx / 2 + 'px',
        width: wPx + 'px', height: hPx + 'px',
        animationDelay: (-Math.random() * 4).toFixed(2) + 's',
      });
      layer.appendChild(cv);
    }
    scene.remove(pivot);
    model.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose();
        for (const m of [].concat(o.material)) {
          for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
          m.dispose();
        }
      }
    });
  }
  renderer.dispose();
  renderer.forceContextLoss();
}
