// ==========================================================
// 1. Configuración de la Escena
// ==========================================================
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("ramo-3d"),
  antialias: true,
  alpha: true,
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;

// ==========================================================
// 2. Punto Base y Configuración del Ramo
// ==========================================================
const puntoBase = new THREE.Vector3(0, 0.5, 0); // Base global más alta
const ramo = new THREE.Group();

// ==========================================================
// 3. Modelado de una Peonía (Optimizado)
// ==========================================================

function crearPeonia(color, angulo, distanciaDesdeBase = 0) {
  const peonia = new THREE.Group();
  const petalColor = new THREE.Color(color); // Geometría del pétalo con curvatura natural

  const petalGeometry = new THREE.PlaneGeometry(0.3, 0.5, 8, 8);
  const pos = petalGeometry.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const z = Math.cos((y * Math.PI) / 0.5) * 0.15;
    pos.setZ(i, z + (Math.random() - 0.5) * 0.03);
  }
  petalGeometry.attributes.position.needsUpdate = true;

  const petalMaterial = new THREE.MeshPhongMaterial({
    color: petalColor,
    side: THREE.DoubleSide,
    shininess: 60,
    specular: new THREE.Color(0x222222),
  }); // Crear capas de pétalos

  const numLayers = 4;
  const petalsPerLayer = 12;

  for (let layer = 0; layer < numLayers; layer++) {
    const layerGroup = new THREE.Group();
    const angleOffset = (Math.PI / petalsPerLayer) * (layer % 2);

    for (let i = 0; i < petalsPerLayer; i++) {
      const petal = new THREE.Mesh(petalGeometry, petalMaterial);

      petal.position.y = 0.04 * layer;
      petal.rotation.x = Math.PI / 2 - 0.6 - layer * 0.12;
      petal.rotation.z = i * ((Math.PI * 2) / petalsPerLayer) + angleOffset;
      petal.scale.setScalar(1 - layer * 0.18);

      layerGroup.add(petal);
    }
    layerGroup.rotation.y = layer * 0.4;
    peonia.add(layerGroup);
  } // Tallo

  const stemLength = 2.0 + Math.random() * 0.5;
  const stemCurvature = angulo * 0.3;

  const stemGeometry = new THREE.CylinderGeometry(0.025, 0.035, stemLength, 8);
  const stemMaterial = new THREE.MeshPhongMaterial({ color: 0x2e8b57 });
  const stem = new THREE.Mesh(stemGeometry, stemMaterial); // Posicionar y curvar el tallo

  stem.position.y = -stemLength / 2;
  stem.rotation.z = stemCurvature * 0.2;

  peonia.add(stem); // POSICIONAMIENTO DESDE EL PUNTO BASE

  peonia.position.copy(puntoBase); // Aplicar rotación según el ángulo

  peonia.rotation.y = angulo; // Mover la peonía a lo largo de la dirección de crecimiento

  const growthDirection = new THREE.Vector3(
    Math.sin(angulo) * distanciaDesdeBase,
    0,
    Math.cos(angulo) * distanciaDesdeBase
  );
  peonia.position.add(growthDirection);

  peonia.castShadow = true;
  peonia.receiveShadow = true;

  return peonia;
}

// ==========================================================
// 4. Crear Peonías en Abanico (INCREMENTO DE DENSIDAD)
// ==========================================================

const coloresPeonias = [
  0xffb6c1, // Rosa claro
  0xff69b4, // Rosa medio
  0xff1493, // Rosa oscuro
  0xffa07a, // Salmón claro
  0xff7f50, // Coral
  0xff6347, // Tomate
  0xdda0dd, // Ciruela
  0xee82ee, // Violeta
  0xda70d6, // Orquídea
  0xffffff, // Blanco puro
  0xfff0f5, // Lavanda blush
  0xffe4e1, // Rosa muy claro
];

const numPeonias = 15;
const numCapas = 3;

for (let j = 0; j < numCapas; j++) {
  for (let i = 0; i < numPeonias; i++) {
    const progreso = i / (numPeonias - 1);
    const angulo = -Math.PI / 2 + progreso * Math.PI;

    const distanciaBase =
      0.15 + Math.abs(Math.sin(angulo)) * 0.3 * (1 - j * 0.2);

    const colorIndex = Math.floor(Math.random() * coloresPeonias.length);
    const peonia = crearPeonia(
      coloresPeonias[colorIndex],
      angulo + j * 0.2,
      distanciaBase
    );

    peonia.position.y += (Math.random() - 0.5) * 0.3 + j * 0.4;

    ramo.add(peonia);
  }
}

// ==========================================================
// 5. ENVOLTORIO RESTAURADO A CILÍNDRICO
// ==========================================================

function crearEnvoltorioArrugado() {
  // Renombrada para mayor claridad en este contexto
  const envoltorioGroup = new THREE.Group(); // GEOMETRÍA PRINCIPAL CILÍNDRICA - Como en tu código original

  const mainGeometry = new THREE.CylinderGeometry(0.85, 1.1, 1.8, 32, 2);
  mainGeometry.rotateX(Math.PI); // Rotar para que la boca esté arriba, base abajo // MATERIAL CON COLOR MÁS FUERTE

  const mainMaterial = new THREE.MeshPhongMaterial({
    color: 0xcd9b6d,
    shininess: 15,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.95,
  });

  const envoltorioMain = new THREE.Mesh(mainGeometry, mainMaterial);
  envoltorioMain.castShadow = true;
  envoltorioMain.receiveShadow = true; // POSICIÓN AJUSTADA para el envoltorio cilíndrico
  envoltorioMain.position.y = puntoBase.y - 1.4; // Ajustado en relación a puntoBase

  envoltorioGroup.add(envoltorioMain); // Crear arrugas adicionales (las que tenías, ajustadas)

  const crearArruga = (radioSuperior, radioInferior, altura, posY, rotY) => {
    const arrugaGeometry = new THREE.CylinderGeometry(
      radioSuperior,
      radioInferior,
      altura,
      16,
      1,
      true
    );
    arrugaGeometry.rotateX(Math.PI); // Deformar para hacerla más orgánica

    const pos = arrugaGeometry.attributes.position;
    const tempVec = new THREE.Vector3();

    for (let i = 0; i < pos.count; i++) {
      tempVec.fromBufferAttribute(pos, i);
      const deformacion = 0.06 * (1 - Math.abs(tempVec.y));
      tempVec.x += (Math.random() - 0.5) * deformacion;
      tempVec.z += (Math.random() - 0.5) * deformacion;
      pos.setXYZ(i, tempVec.x, tempVec.y, tempVec.z);
    }
    arrugaGeometry.attributes.position.needsUpdate = true;

    const arrugaMaterial = new THREE.MeshPhongMaterial({
      color: 0xb8860b,
      shininess: 8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });

    const arruga = new THREE.Mesh(arrugaGeometry, arrugaMaterial);
    arruga.position.y = posY + puntoBase.y; // Ajuste para puntoBase
    arruga.rotation.y = rotY;
    arruga.castShadow = true;
    arruga.receiveShadow = true;

    return arruga;
  }; // Añadir arrugas reducidas

  envoltorioGroup.add(crearArruga(0.7, 0.9, 0.4, -1.2, 0));
  envoltorioGroup.add(crearArruga(0.65, 0.85, 0.3, -1.0, Math.PI / 3));
  envoltorioGroup.add(crearArruga(0.68, 0.88, 0.35, -1.1, Math.PI / 1.5)); // Bordes inferiores arrugados

  const crearBordeArrugado = (angulo, radio, altura) => {
    const bordeGeometry = new THREE.PlaneGeometry(0.25, altura, 4, 8); // Deformar el borde

    const pos = bordeGeometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      pos.setZ(i, (Math.random() - 0.5) * 0.1);
    }
    bordeGeometry.attributes.position.needsUpdate = true;

    const bordeMaterial = new THREE.MeshPhongMaterial({
      color: 0x8b6914,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });

    const borde = new THREE.Mesh(bordeGeometry, bordeMaterial);
    borde.position.set(
      Math.cos(angulo) * radio,
      -1.3 + puntoBase.y, // Ajuste para puntoBase
      Math.sin(angulo) * radio
    );
    borde.lookAt(0, -1.3 + puntoBase.y, 0); // Ajuste para puntoBase
    borde.rotation.y += Math.PI;

    return borde;
  }; // Crear bordes arrugados alrededor de la base

  for (let i = 0; i < 10; i++) {
    const angulo = (i / 10) * Math.PI * 2;
    const borde = crearBordeArrugado(angulo, 1.05, 0.5);
    envoltorioGroup.add(borde);
  } // BASE PLANA REDUCIDA

  const baseGeometry = new THREE.CircleGeometry(0.5, 16);
  const baseMaterial = new THREE.MeshPhongMaterial({
    color: 0x8b4513,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
  });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = -1.45 + puntoBase.y; // Ajuste para puntoBase
  base.rotation.x = Math.PI / 2;
  base.receiveShadow = true;
  envoltorioGroup.add(base); // Capa extra en la parte inferior reducida

  const capaInferiorGeometry = new THREE.CylinderGeometry(
    1.05,
    1.05,
    0.25,
    32,
    1
  );
  const capaInferiorMaterial = new THREE.MeshPhongMaterial({
    color: 0xa0522d,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.8,
  });
  const capaInferior = new THREE.Mesh(
    capaInferiorGeometry,
    capaInferiorMaterial
  );
  capaInferior.position.y = -1.5 + puntoBase.y; // Ajuste para puntoBase
  capaInferior.receiveShadow = true;
  envoltorioGroup.add(capaInferior);

  return envoltorioGroup;
}

// Añadir el envoltorio restaurado al ramo
const envoltorio = crearEnvoltorioArrugado();
ramo.add(envoltorio);

// ==========================================================
// 6. Hojas y Follaje Adicional (SIMPLIFICADO)
// ==========================================================

function crearHoja() {
  const hojaGeometry = new THREE.PlaneGeometry(0.2, 0.12, 4, 4); // Dar forma de hoja

  const pos = hojaGeometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sin(x * Math.PI * 2) * 0.03);
  }
  hojaGeometry.attributes.position.needsUpdate = true;

  const hojaMaterial = new THREE.MeshPhongMaterial({
    color: 0x32cd32,
    side: THREE.DoubleSide,
    shininess: 30,
  });

  const hoja = new THREE.Mesh(hojaGeometry, hojaMaterial);
  return hoja;
}

// Añadir algunas hojas cerca de la base de las flores
for (let i = 0; i < 8; i++) {
  const hoja = crearHoja();
  const angulo = (i / 8) * Math.PI * 2;
  const distancia = 0.3;

  hoja.position.set(
    Math.cos(angulo) * distancia,
    puntoBase.y + (Math.random() * 0.2 - 0.1) + 0.3, // Ajuste altura
    Math.sin(angulo) * distancia
  );
  hoja.rotation.y = angulo + Math.PI / 2;
  hoja.rotation.x = -Math.PI / 3;

  ramo.add(hoja);
}

// ==========================================================
// 7. Iluminación y Renderizado
// ==========================================================

scene.add(ramo);

// Iluminación mejorada
const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xfffaf0, 0x696969, 0.9);
hemiLight.position.set(0, 8, 0);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xfff5ee, 1.2);
keyLight.position.set(2, 6, 2);
keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 1024;
keyLight.shadow.mapSize.height = 1024;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xfffaf0, 0.5);
fillLight.position.set(-2, 4, -2);
scene.add(fillLight);

const accentLight = new THREE.PointLight(0xffd700, 0.3, 8);
accentLight.position.set(0, 0, 2);
scene.add(accentLight);

// Configuración de cámara y controles - AJUSTADA
camera.position.set(0, 1.5, 3.5); // Cámara más alta
camera.lookAt(0, 0.8, 0); // Mirando al centro del ramo

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 0.8, 0); // Target al centro del ramo
controls.minDistance = 2;
controls.maxDistance = 6;
controls.update();

// Bucle de animación
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();

// Manejo de redimensionado
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
