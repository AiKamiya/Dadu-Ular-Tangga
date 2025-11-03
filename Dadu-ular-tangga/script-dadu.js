import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.159.0/build/three.module.js";

let scene, camera, renderer, dice, rolling = false, resultText;

init();
animate();

function init() {
  const container = document.getElementById("scene");

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
  camera.position.z = 2.5;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(400, 400);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // Cahaya
  const light1 = new THREE.DirectionalLight(0xffffff, 1.3);
  light1.position.set(3, 3, 5);
  scene.add(light1);

  const light2 = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(light2);

  // 🔹 Muat tekstur dadu
  const loader = new THREE.TextureLoader();
  const materials = [];

  const textureOrder = [
    "dice/dice3.png", // kanan
    "dice/dice4.png", // kiri
    "dice/dice5.png", // atas
    "dice/dice6.png", // bawah
    "dice/dice1.png", // depan
    "dice/dice2.png"  // belakang
  ];

  textureOrder.forEach((file) => {
    materials.push(
      new THREE.MeshStandardMaterial({
        map: loader.load(file),
        metalness: 0.2,
        roughness: 0.8,
      })
    );
  });

  // Buat objek dadu
  const geometry = new THREE.BoxGeometry(1.8, 1.8, 1.8);
  dice = new THREE.Mesh(geometry, materials);
  scene.add(dice);

  // Event tombol
  document.getElementById("roll-btn").addEventListener("click", rollDice);
  resultText = document.getElementById("result");
}

function rollDice() {
  if (rolling) return;
  rolling = true;
  document.getElementById("sound").play();

  // Rotasi awal acak
  dice.rotation.x = Math.random() * Math.PI * 2;
  dice.rotation.y = Math.random() * Math.PI * 2;
  dice.rotation.z = Math.random() * Math.PI * 2;

  const result = Math.floor(Math.random() * 6) + 1;

  // Animasi
  const rollTime = 2.5; // detik
  const start = performance.now();

  function spin(time) {
    const elapsed = (time - start) / 1000;
    const progress = elapsed / rollTime;

    if (progress < 1) {
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const speed = (1 - easeOut) * 3;
      dice.rotation.x += 0.3 * speed;
      dice.rotation.y += 0.4 * speed;
      dice.rotation.z += 0.25 * speed;
      requestAnimationFrame(spin);
    } else {
      // Hentikan di posisi hasil akhir (hasil muncul di DEPAN kamera)
      setFinalRotation(result);
      resultText.textContent = `Hasil: ${result}`;
      rolling = false;
    }
  }

  requestAnimationFrame(spin);
}

// 🔹 Posisi akhir — hasil muncul di depan kamera
function setFinalRotation(num) {
  const rotations = {
    1: [0, 0, 0],                     // sisi 1 di depan
    2: [0, Math.PI, 0],               // sisi 2 di depan
    3: [0, -Math.PI / 2, 0],          // sisi 3 di depan
    4: [0, Math.PI / 2, 0],           // sisi 4 di depan
    5: [Math.PI / 2, 0, 0],           // sisi 5 di depan
    6: [-Math.PI / 2, 0, 0],          // sisi 6 di depan
  };
  const [x, y, z] = rotations[num];
  dice.rotation.set(x, y, z);
}

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
