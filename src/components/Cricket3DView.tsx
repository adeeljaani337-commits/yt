/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Team, Player, WeatherType, TimeOfDay } from '../types';

interface Cricket3DViewProps {
  battingTeam: Team;
  bowlingTeam: Team;
  striker: Player;
  nonStriker: Player;
  bowler: Player;
  isPlayerBatting: boolean;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  
  // Dynamic Game Actions
  onBallBowled: (pitchX: number, pitchY: number, spinSwing: number) => void;
  onShotPlayed: (timing: 'perfect' | 'good' | 'early' | 'late' | 'miss', angle: number, runs: number, dismissal: string | null) => void;
  onRunsScored: (runs: number) => void;
  onWicketFall: (type: string) => void;
  currentOverBallsCount: number;
}

export default function Cricket3DView({
  battingTeam,
  bowlingTeam,
  striker,
  nonStriker,
  bowler,
  isPlayerBatting,
  weather,
  timeOfDay,
  onBallBowled,
  onShotPlayed,
  onRunsScored,
  onWicketFall,
  currentOverBallsCount
}: Cricket3DViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Game states in UI
  const [gameState, setGameState] = useState<'idle' | 'aiming' | 'bowling' | 'ball-in-air' | 'running' | 'celebrating' | 'drs'>('idle');
  const [battingAimAngle, setBattingAimAngle] = useState<number>(0); // -90 to 90 degrees relative to straight drive
  const [shotType, setShotType] = useState<'ground' | 'loft'>('ground');
  const [footwork, setFootwork] = useState<'front' | 'back'>('front');
  
  // Bowling selection states
  const [bowlPitchX, setBowlPitchX] = useState<number>(0); // -1 to 1 (left to right on pitch)
  const [bowlPitchY, setBowlPitchY] = useState<number>(0.75); // 0 to 1 (crease to batsman)
  const [bowlType, setBowlType] = useState<'Fast' | 'Outswing' | 'Inswing' | 'Off-Break' | 'Leg-Break'>('Fast');
  
  // timing feedback
  const [timingFeedback, setTimingFeedback] = useState<string>('');
  const [shotStats, setShotStats] = useState<{ runs: number; distance: number } | null>(null);
  
  // Refs for animation & loops
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const ballRef = useRef<THREE.Mesh | null>(null);
  const batRef = useRef<THREE.Group | null>(null);
  const wicketsRef = useRef<THREE.Group[]>([]); // stumps at both ends
  const fieldersRef = useRef<THREE.Mesh[]>([]);
  const runnerStrikerRef = useRef<THREE.Group | null>(null);
  const runnerNonStrikerRef = useRef<THREE.Group | null>(null);
  const bowlerMeshRef = useRef<THREE.Group | null>(null);
  const fireworksRef = useRef<THREE.Points[]>([]);
  
  // Interactive variables
  const animationFrameId = useRef<number | null>(null);
  const ballVelocity = useRef<THREE.Vector3>(new THREE.Vector3());
  const ballPosition = useRef<THREE.Vector3>(new THREE.Vector3());
  const ballTrailPoints = useRef<THREE.Vector3[]>([]);
  const ballTrailLineRef = useRef<THREE.Line | null>(null);
  const isBallActive = useRef<boolean>(false);
  const swingTimer = useRef<number | null>(null);
  
  // 1. Initialize 3D Scene
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Clear old renderer
    containerRef.current.innerHTML = '';
    
    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    
    // Weather & Time of Day background colors
    let skyColor = 0x87ceeb; // Sunny day
    let groundColor = 0x557a46; // Grass green
    
    if (weather === 'overcast') {
      skyColor = 0xa0b2c6;
    } else if (weather === 'rainy') {
      skyColor = 0x607080;
    }
    
    if (timeOfDay === 'evening') {
      skyColor = 0xeb984e;
    } else if (timeOfDay === 'night') {
      skyColor = 0x050b14;
    }
    
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.008);
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, containerRef.current.clientWidth / containerRef.current.clientHeight, 0.1, 1000);
    camera.position.set(0, 10, -32); // Classic broadcast camera behind stumps
    camera.lookAt(0, 1, 10);
    cameraRef.current = camera;
    
    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, timeOfDay === 'night' ? 0.3 : 0.6);
    scene.add(ambientLight);
    
    // Floodlights / Sun Directional Light
    const mainLight = new THREE.DirectionalLight(0xfffaed, timeOfDay === 'night' ? 1.5 : 1.2);
    mainLight.position.set(40, 60, -30);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 1024;
    mainLight.shadow.mapSize.height = 1024;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 150;
    const d = 50;
    mainLight.shadow.camera.left = -d;
    mainLight.shadow.camera.right = d;
    mainLight.shadow.camera.top = d;
    mainLight.shadow.camera.bottom = -d;
    scene.add(mainLight);
    
    // Add 4 realistic stadium floodlight towers if night
    if (timeOfDay === 'night') {
      const floodPositions = [
        [-50, 40, -50],
        [50, 40, -50],
        [-50, 40, 50],
        [50, 40, 50]
      ];
      floodPositions.forEach((pos, idx) => {
        const spot = new THREE.SpotLight(0xffffff, 3.5, 120, Math.PI / 4, 0.5, 1);
        spot.position.set(pos[0], pos[1], pos[2]);
        spot.target.position.set(0, 0, 10); // Aim at center pitch
        scene.add(spot);
        scene.add(spot.target);
        
        // Visual tower
        const towerGeo = new THREE.CylinderGeometry(0.5, 1, 30, 8);
        const towerMat = new THREE.MeshStandardMaterial({ color: 0x444444 });
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.set(pos[0], 15, pos[2]);
        scene.add(tower);
        
        // Light box top
        const boxGeo = new THREE.BoxGeometry(4, 2, 1);
        const boxMat = new THREE.MeshBasicMaterial({ color: 0xeeffff });
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.set(pos[0], 30, pos[2]);
        box.lookAt(0, 0, 10);
        scene.add(box);
      });
    }
    
    // 2. Build Cricket Ground & Pitch
    // Stadium grass outer ring
    const groundGeo = new THREE.CylinderGeometry(80, 82, 1, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: groundColor,
      roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);
    
    // Concentric Grass Patterns
    for (let r = 15; r < 75; r += 8) {
      const circleGeo = new THREE.RingGeometry(r, r + 4, 32);
      const circleMat = new THREE.MeshBasicMaterial({
        color: 0x4c6e3b, // Darker grass strip
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15
      });
      const ring = new THREE.Mesh(circleGeo, circleMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.01;
      scene.add(ring);
    }
    
    // Boundary Rope
    const ropeGeo = new THREE.TorusGeometry(72, 0.4, 8, 48);
    const ropeMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.rotation.x = Math.PI / 2;
    rope.position.y = 0.1;
    scene.add(rope);
    
    // Advertising boards around boundary
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const boardGeo = new THREE.BoxGeometry(6, 1.2, 0.2);
      const boardMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
      const board = new THREE.Mesh(boardGeo, boardMat);
      board.position.set(Math.sin(angle) * 73.5, 0.6, Math.cos(angle) * 73.5);
      board.rotation.y = angle + Math.PI / 2;
      scene.add(board);
    }
    
    // The Turf Pitch (22 yards = 20.12 meters length, 3.05 meters width)
    const pitchGeo = new THREE.BoxGeometry(3.05, 0.05, 20.12);
    const pitchMat = new THREE.MeshStandardMaterial({
      color: 0xd2b48c, // Tan dry soil clay pitch
      roughness: 0.9
    });
    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.position.set(0, 0.025, 10.06); // Pitched from z = 0 (bowling end) to z = 20.12 (batting crease)
    pitch.receiveShadow = true;
    scene.add(pitch);
    
    // Popping Crease white lines (at z = 1.22m and z = 18.9m)
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const lineGeo1 = new THREE.BoxGeometry(3.05, 0.02, 0.08);
    const line1 = new THREE.Mesh(lineGeo1, lineMat);
    line1.position.set(0, 0.06, 1.22);
    scene.add(line1);
    
    const line2 = new THREE.Mesh(lineGeo1, lineMat);
    line2.position.set(0, 0.06, 18.9);
    scene.add(line2);
    
    // Bowling crease line
    const bowlLineGeo = new THREE.BoxGeometry(2.64, 0.02, 0.05);
    const bowlLine = new THREE.Mesh(bowlLineGeo, lineMat);
    bowlLine.position.set(0, 0.06, 0.0);
    scene.add(bowlLine);
    
    const batLine = new THREE.Mesh(bowlLineGeo, lineMat);
    batLine.position.set(0, 0.06, 20.12);
    scene.add(batLine);
    
    // 3. Build LED Stumps / Wickets
    const createWickets = (zPos: number, isBattingEnd: boolean) => {
      const wicketsGroup = new THREE.Group();
      wicketsGroup.position.set(0, 0.05, zPos);
      
      const stumpMat = new THREE.MeshStandardMaterial({
        color: 0xcd7f32, // Wood color
        roughness: 0.3
      });
      
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xff3333 }); // Glowing LED bails/stumps
      
      const stumpGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.71, 8);
      
      // 3 Stumps
      const spacing = 0.11;
      for (let i = -1; i <= 1; i++) {
        const stump = new THREE.Mesh(stumpGeo, stumpMat);
        stump.position.set(i * spacing, 0.355, 0);
        stump.castShadow = true;
        stump.name = `stump_${i}`;
        wicketsGroup.add(stump);
        
        // Add tiny LED cap to each stump
        const capGeo = new THREE.CylinderGeometry(0.041, 0.041, 0.04, 8);
        const cap = new THREE.Mesh(capGeo, ledMat);
        cap.position.set(i * spacing, 0.71, 0);
        cap.name = `led_cap_${i}`;
        wicketsGroup.add(cap);
      }
      
      // Bails
      const bailGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.11, 8);
      const bail1 = new THREE.Mesh(bailGeo, stumpMat);
      bail1.position.set(-0.055, 0.725, 0);
      bail1.rotation.z = Math.PI / 2;
      bail1.name = 'bail_1';
      wicketsGroup.add(bail1);
      
      const bail2 = new THREE.Mesh(bailGeo, stumpMat);
      bail2.position.set(0.055, 0.725, 0);
      bail2.rotation.z = Math.PI / 2;
      bail2.name = 'bail_2';
      wicketsGroup.add(bail2);
      
      scene.add(wicketsGroup);
      return wicketsGroup;
    };
    
    const wicketsBowl = createWickets(0.0, false);
    const wicketsBat = createWickets(20.12, true);
    wicketsRef.current = [wicketsBowl, wicketsBat];
    
    // 4. Create Players (Visual placeholders with custom kit colors)
    // Batsman (Striker) at crease
    const strikerGroup = new THREE.Group();
    strikerGroup.position.set(-0.6, 0, 19.5); // Guard position to the side
    
    // Batsman Body (Capsule / Box combo)
    const torsoGeo = new THREE.CylinderGeometry(0.3, 0.25, 1.0, 8);
    const batKitMat = new THREE.MeshStandardMaterial({ color: battingTeam.kitPrimaryColor });
    const goldMat = new THREE.MeshStandardMaterial({ color: battingTeam.kitSecondaryColor });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff }); // Pads/gloves
    
    const strikerTorso = new THREE.Mesh(torsoGeo, batKitMat);
    strikerTorso.position.y = 1.1;
    strikerTorso.castShadow = true;
    strikerGroup.add(strikerTorso);
    
    // Head with Helmet
    const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const strikerHead = new THREE.Mesh(headGeo, skinMat);
    strikerHead.position.set(0, 1.7, 0);
    strikerGroup.add(strikerHead);
    
    const helmetGeo = new THREE.SphereGeometry(0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const helmetMat = new THREE.MeshStandardMaterial({ color: battingTeam.kitSecondaryColor });
    const helmet = new THREE.Mesh(helmetGeo, helmetMat);
    helmet.position.set(0, 1.72, 0);
    strikerGroup.add(helmet);
    
    // Batting Pads (White)
    const padGeo = new THREE.BoxGeometry(0.18, 0.7, 0.18);
    const padLeft = new THREE.Mesh(padGeo, whiteMat);
    padLeft.position.set(-0.15, 0.35, 0.05);
    const padRight = new THREE.Mesh(padGeo, whiteMat);
    padRight.position.set(0.15, 0.35, 0.05);
    strikerGroup.add(padLeft);
    strikerGroup.add(padRight);
    
    // Arms holding the bat
    const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
    const leftArm = new THREE.Mesh(armGeo, batKitMat);
    leftArm.position.set(-0.35, 1.2, 0.1);
    leftArm.rotation.z = Math.PI / 6;
    strikerGroup.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeo, batKitMat);
    rightArm.position.set(0.35, 1.2, 0.1);
    rightArm.rotation.z = -Math.PI / 6;
    strikerGroup.add(rightArm);
    
    // The Bat
    const batWieldGroup = new THREE.Group();
    batWieldGroup.position.set(0, 0.8, 0.3); // Near hands
    
    const bladeGeo = new THREE.BoxGeometry(0.12, 0.9, 0.05);
    const bladeMat = new THREE.MeshStandardMaterial({ color: 0xeedca5, roughness: 0.2 });
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = -0.45;
    blade.castShadow = true;
    batWieldGroup.add(blade);
    
    const handleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0xdd1111 });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.position.y = 0.1;
    batWieldGroup.add(handle);
    
    strikerGroup.add(batWieldGroup);
    batRef.current = batWieldGroup;
    runnerStrikerRef.current = strikerGroup;
    scene.add(strikerGroup);
    
    // 5. Non-Striker Batsman
    const nonStrikerGroup = new THREE.Group();
    nonStrikerGroup.position.set(0.8, 0, 1.5); // standing on the bowling end crease
    
    const nsTorso = new THREE.Mesh(torsoGeo, batKitMat);
    nsTorso.position.y = 1.1;
    nsTorso.castShadow = true;
    nonStrikerGroup.add(nsTorso);
    
    const nsHead = new THREE.Mesh(headGeo, skinMat);
    nsHead.position.set(0, 1.7, 0);
    nonStrikerGroup.add(nsHead);
    
    const nsHelmet = new THREE.Mesh(helmetGeo, helmetMat);
    nsHelmet.position.set(0, 1.72, 0);
    nonStrikerGroup.add(nsHelmet);
    
    const nsPadLeft = new THREE.Mesh(padGeo, whiteMat);
    nsPadLeft.position.set(-0.15, 0.35, 0.05);
    const nsPadRight = new THREE.Mesh(padGeo, whiteMat);
    nsPadRight.position.set(0.15, 0.35, 0.05);
    nonStrikerGroup.add(nsPadLeft);
    nonStrikerGroup.add(nsPadRight);
    
    runnerNonStrikerRef.current = nonStrikerGroup;
    scene.add(nonStrikerGroup);
    
    // 6. Bowler
    const bowlerGroup = new THREE.Group();
    bowlerGroup.position.set(-0.8, 0, -3.0); // preparing to run from behind stumps
    
    const bowlKitMat = new THREE.MeshStandardMaterial({ color: bowlingTeam.kitPrimaryColor });
    const bowlSecMat = new THREE.MeshStandardMaterial({ color: bowlingTeam.kitSecondaryColor });
    
    const bowlerTorso = new THREE.Mesh(torsoGeo, bowlKitMat);
    bowlerTorso.position.y = 1.1;
    bowlerTorso.castShadow = true;
    bowlerGroup.add(bowlerTorso);
    
    const bowlerHead = new THREE.Mesh(headGeo, skinMat);
    bowlerHead.position.set(0, 1.7, 0);
    bowlerGroup.add(bowlerHead);
    
    // cap if bowler/allrounder
    const capGeo = new THREE.SphereGeometry(0.24, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const bowlerCap = new THREE.Mesh(capGeo, bowlSecMat);
    bowlerCap.position.set(0, 1.72, 0);
    bowlerGroup.add(bowlerCap);
    
    bowlerMeshRef.current = bowlerGroup;
    scene.add(bowlerGroup);
    
    // 7. Wicketkeeper behind batsman (striker's end)
    const keeperGroup = new THREE.Group();
    keeperGroup.position.set(0, 0, 21.2); // Just behind the stumps
    
    const keeperTorso = new THREE.Mesh(torsoGeo, bowlKitMat);
    keeperTorso.position.y = 1.0; // Squatting slightly
    keeperTorso.rotation.x = Math.PI / 8; // Leaning forward
    keeperTorso.castShadow = true;
    keeperGroup.add(keeperTorso);
    
    const keeperHead = new THREE.Mesh(headGeo, skinMat);
    keeperHead.position.set(0, 1.5, 0.2);
    keeperGroup.add(keeperHead);
    
    const keeperCap = new THREE.Mesh(capGeo, bowlSecMat);
    keeperCap.position.set(0, 1.52, 0.2);
    keeperGroup.add(keeperCap);
    
    // Keeper gloves (Big Yellow/White)
    const gloveGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const gloveMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
    const gL = new THREE.Mesh(gloveGeo, gloveMat);
    gL.position.set(-0.25, 0.9, 0.4);
    const gR = new THREE.Mesh(gloveGeo, gloveMat);
    gR.position.set(0.25, 0.9, 0.4);
    keeperGroup.add(gL);
    keeperGroup.add(gR);
    
    scene.add(keeperGroup);
    
    // 8. Place 9 other fielders on correct spots according to strategies
    // Fielding strategies positions: (x, z) relative to pitch center
    const fielderPositions = [
      { name: 'Slip', x: -1.5, z: 21.5 },
      { name: 'Point', x: -14.0, z: 18.5 },
      { name: 'Cover', x: -12.0, z: 13.0 },
      { name: 'Mid-off', x: -4.5, z: 8.0 },
      { name: 'Mid-on', x: 4.5, z: 8.0 },
      { name: 'Mid-wicket', x: 11.0, z: 14.0 },
      { name: 'Square Leg', x: 13.0, z: 19.0 },
      { name: 'Fine Leg', x: 5.5, z: 24.0 },
      { name: 'Third Man', x: -9.0, z: 26.0 }
    ];
    
    const fielderGeo = new THREE.CylinderGeometry(0.25, 0.2, 1.6, 8);
    const fielders: THREE.Mesh[] = [];
    
    fielderPositions.forEach(pos => {
      const f = new THREE.Mesh(fielderGeo, bowlKitMat);
      f.position.set(pos.x, 0.8, pos.z);
      f.castShadow = true;
      f.receiveShadow = true;
      scene.add(f);
      fielders.push(f);
      
      // Little head
      const fHead = new THREE.Mesh(headGeo, skinMat);
      fHead.position.y = 1.0;
      f.add(fHead);
      
      const fCap = new THREE.Mesh(capGeo, bowlSecMat);
      fCap.position.y = 1.02;
      f.add(fCap);
    });
    fieldersRef.current = fielders;
    
    // 9. The Ball (HD Cricket Ball red)
    const ballGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0x990000, // Deep cherry red
      roughness: 0.15,
      metalness: 0.1
    });
    const ball = new THREE.Mesh(ballGeo, ballMat);
    ball.castShadow = true;
    ball.receiveShadow = true;
    ball.position.set(0, 0.12, 1.2); // Start at bowler popping crease
    scene.add(ball);
    ballRef.current = ball;
    
    // Ball trail (glowing trajectory tracker)
    const trailGeo = new THREE.BufferGeometry();
    const trailMat = new THREE.LineBasicMaterial({
      color: 0x00ffcc,
      linewidth: 3,
      transparent: true,
      opacity: 0.8
    });
    const trailLine = new THREE.Line(trailGeo, trailMat);
    scene.add(trailLine);
    ballTrailLineRef.current = trailLine;
    
    // 10. Audience Stands / Seaming Stadium structure
    // Circular Tiered Stadium
    const standGeo = new THREE.CylinderGeometry(84, 94, 18, 48, 4, true);
    const standMat = new THREE.MeshStandardMaterial({
      color: 0x2c3540,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const stands = new THREE.Mesh(standGeo, standMat);
    stands.position.y = 8;
    scene.add(stands);
    
    // Thousands of Spectators represented as colored dots in stands
    const count = 1500;
    const pointsGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 85 + Math.random() * 8;
      const height = 1 + Math.random() * 15;
      
      positions[i * 3] = Math.sin(angle) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.cos(angle) * radius;
      
      // Random clothing colors (Pakistan green, White, etc.)
      const rand = Math.random();
      if (rand < 0.4) {
        // Pakistan Green
        colors[i * 3] = 0.0;
        colors[i * 3 + 1] = 0.4;
        colors[i * 3 + 2] = 0.2;
      } else if (rand < 0.7) {
        // White
        colors[i * 3] = 0.9;
        colors[i * 3 + 1] = 0.9;
        colors[i * 3 + 2] = 0.9;
      } else {
        // Other spectator colors
        colors[i * 3] = Math.random();
        colors[i * 3 + 1] = Math.random();
        colors[i * 3 + 2] = Math.random();
      }
    }
    
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const pointsMat = new THREE.PointsMaterial({
      size: 0.4,
      vertexColors: true,
      transparent: true,
      opacity: 0.8
    });
    const crowdParticles = new THREE.Points(pointsGeo, pointsMat);
    scene.add(crowdParticles);
    
    // Big Giant screen (Scoreboard) in stadium background
    const screenGeo = new THREE.BoxGeometry(18, 10, 1);
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.5 });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 16, 82); // High straight behind bowler
    screen.lookAt(0, 5, 10);
    scene.add(screen);
    
    // 11. Run Animation Loop
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);
      
      // Rotate clouds / animate spectator subtle movement
      crowdParticles.rotation.y += 0.0001;
      
      // Animate Active Ball
      if (isBallActive.current && ballRef.current) {
        // Apply Gravity
        ballVelocity.current.y -= 0.0098; // Realistic physics scale
        
        // Move Ball
        ballPosition.current.add(ballVelocity.current);
        ballRef.current.position.copy(ballPosition.current);
        
        // Add trail point
        ballTrailPoints.current.push(ballPosition.current.clone());
        if (ballTrailPoints.current.length > 25) ballTrailPoints.current.shift();
        
        // Update Trail line
        const positions = new Float32Array(ballTrailPoints.current.length * 3);
        ballTrailPoints.current.forEach((p, idx) => {
          positions[idx * 3] = p.x;
          positions[idx * 3 + 1] = p.y;
          positions[idx * 3 + 2] = p.z;
        });
        ballTrailLineRef.current?.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        ballTrailLineRef.current?.geometry.computeBoundingSphere();
        
        // Bounce on pitch! (z between 1.22 and 18.9)
        if (ballPosition.current.y <= 0.12 && ballPosition.current.z > 1.5 && ballPosition.current.z < 18.5 && ballVelocity.current.y < 0) {
          // Bounce!
          ballVelocity.current.y = -ballVelocity.current.y * 0.75; // Dampen bounce
          ballPosition.current.y = 0.12;
          
          // Apply spin / seam deviation
          if (bowlType === 'Off-Break') {
            ballVelocity.current.x -= 0.04; // breaks into right-hander
          } else if (bowlType === 'Leg-Break') {
            ballVelocity.current.x += 0.04; // breaks away from right-hander
          } else if (bowlType === 'Inswing') {
            ballVelocity.current.x -= 0.02;
          } else if (bowlType === 'Outswing') {
            ballVelocity.current.x += 0.02;
          }
        }
        
        // If ball passes stumps at batting end (z = 20.12)
        if (ballPosition.current.z >= 20.12) {
          isBallActive.current = false;
          
          // Check collision with bat or stumps
          const distToStumps = new THREE.Vector2(ballPosition.current.x, ballPosition.current.y).distanceTo(new THREE.Vector2(0, 0.4));
          
          if (distToStumps < 0.35 && ballPosition.current.y < 0.72) {
            // Hit Wickets! BOWLED!
            triggerWicketStumpsFlash();
            onWicketFall('bowled');
            setGameState('celebrating');
          } else {
            // Passed bat safely, caught by keeper
            onShotPlayed('miss', 0, 0, null);
            setGameState('idle');
          }
        }
      }
      
      // Animate Fireworks
      if (fireworksRef.current.length > 0) {
        fireworksRef.current.forEach((fw, idx) => {
          const positions = fw.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < positions.length; i += 3) {
            // disperse particles
            positions[i] += (Math.random() - 0.5) * 0.2;
            positions[i + 1] += (Math.random() - 0.5) * 0.2 - 0.02; // fall
            positions[i + 2] += (Math.random() - 0.5) * 0.2;
          }
          fw.geometry.attributes.position.needsUpdate = true;
          fw.material.opacity -= 0.01;
          if (fw.material.opacity <= 0) {
            scene.remove(fw);
            fireworksRef.current.splice(idx, 1);
          }
        });
      }
      
      renderer.render(scene, camera);
    };
    
    animate();
    
    // Resize handler
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      camera.aspect = containerRef.current.clientWidth / containerRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      cancelAnimationFrame(animationFrameId.current!);
      window.removeEventListener('resize', handleResize);
    };
  }, [weather, timeOfDay, battingTeam, bowlingTeam]);
  
  // Stumps LED flashing on wicket
  const triggerWicketStumpsFlash = () => {
    if (!sceneRef.current) return;
    const wicketsGroup = wicketsRef.current[1]; // Batting stumps
    if (!wicketsGroup) return;
    
    let state = true;
    const interval = setInterval(() => {
      wicketsGroup.children.forEach(child => {
        if (child.name.startsWith('led_cap_') || child.name.startsWith('bail_')) {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.color.setHex(state ? 0xff0000 : 0x220000);
        }
      });
      state = !state;
    }, 150);
    
    setTimeout(() => {
      clearInterval(interval);
      wicketsGroup.children.forEach(child => {
        if (child.name.startsWith('led_cap_')) {
          const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.color.setHex(0xff3333);
        }
      });
    }, 2000);
  };
  
  // Trigger colorful fireworks explosion in 3D
  const launch3DFireworks = () => {
    if (!sceneRef.current) return;
    
    const count = 120;
    const fwGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    
    // Center of fireworks above pitch
    const cx = (Math.random() - 0.5) * 10;
    const cy = 12 + Math.random() * 5;
    const cz = 10 + Math.random() * 10;
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = cx;
      positions[i * 3 + 1] = cy;
      positions[i * 3 + 2] = cz;
    }
    
    fwGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const fwMat = new THREE.PointsMaterial({
      color: new THREE.Color(`hsl(${Math.random() * 360}, 100%, 60%)`),
      size: 0.6,
      transparent: true,
      opacity: 1.0
    });
    
    const fw = new THREE.Points(fwGeo, fwMat);
    sceneRef.current.add(fw);
    fireworksRef.current.push(fw);
  };
  
  // 12. Run-up Bowler Delivery
  const startBowlingAction = () => {
    if (gameState !== 'idle' && gameState !== 'aiming') return;
    setGameState('bowling');
    setTimingFeedback('');
    setShotStats(null);
    
    // Reset ball position
    if (ballRef.current) {
      ballRef.current.position.set(0, 0.12, 1.2);
    }
    ballTrailPoints.current = [];
    
    // Bowler Run up Animation (Simulated in 3D)
    let runTime = 0;
    const runInterval = setInterval(() => {
      runTime += 0.05;
      if (bowlerMeshRef.current) {
        // Move bowler forward on z axis
        bowlerMeshRef.current.position.z = -3.0 + runTime * 4.5;
        // Bouncing torso for run look
        bowlerMeshRef.current.position.y = Math.abs(Math.sin(runTime * 10)) * 0.15;
      }
      
      if (runTime >= 1.0) {
        clearInterval(runInterval);
        
        // Release Ball!
        deliverBall();
      }
    }, 50);
  };
  
  const deliverBall = () => {
    isBallActive.current = true;
    setGameState('ball-in-air');
    
    // Calculate parabolic velocity
    // Target spot on pitch z = 10.06 + (bowlPitchY * 10)
    const targetZ = 12.0 + bowlPitchY * 7;
    const targetX = bowlPitchX * 1.2;
    
    // Time to pitch
    const t = 1.0; // 1 second to pitch
    
    // Initial velocity parameters
    const vx = targetX / t;
    const vz = 20.0; // constant speed down pitch
    const vy = (1.5 - 0.12 + 0.5 * 0.0098 * t * t) / t; // basic parabolic rise
    
    ballVelocity.current.set(vx, vy, vz / 60); // scaled for 60fps
    ballPosition.current.set(0, 1.5, 1.2); // Released from bowler hand height 1.5m
    
    // Trigger callback
    onBallBowled(bowlPitchX, bowlPitchY, 0.5);
  };
  
  // 13. Bat Swing & collision calculations
  const playBatShot = () => {
    if (gameState !== 'ball-in-air') return;
    
    // Swing Bat animation (rotate bat in hands)
    if (batRef.current) {
      let swingAngle = 0;
      const swingInterval = setInterval(() => {
        swingAngle += 0.2;
        batRef.current!.rotation.x = -swingAngle * Math.PI;
        if (swingAngle >= 1.0) {
          clearInterval(swingInterval);
          batRef.current!.rotation.x = 0; // Reset
        }
      }, 10);
    }
    
    // Check timing of shot
    // Perfect hitting spot is when ball is near z = 18.5 to 19.4
    const ballZ = ballPosition.current.z;
    let timing: 'perfect' | 'good' | 'early' | 'late' | 'miss' = 'miss';
    let label = 'Missed It!';
    
    if (ballZ >= 18.5 && ballZ <= 19.3) {
      timing = 'perfect';
      label = '★ PERFECT TIMING! ★';
    } else if (ballZ >= 18.0 && ballZ <= 19.6) {
      timing = 'good';
      label = 'GOOD TIMING!';
    } else if (ballZ >= 17.0 && ballZ < 18.0) {
      timing = 'early';
      label = 'TOO EARLY';
    } else if (ballZ > 19.6 && ballZ < 20.1) {
      timing = 'late';
      label = 'TOO LATE';
    }
    
    setTimingFeedback(label);
    
    if (timing !== 'miss') {
      // Calculated shot runs based on loft selection and timing
      let runs = 0;
      let distance = 0;
      let dismissal: string | null = null;
      
      // Aim direction
      const angle = battingAimAngle;
      
      if (timing === 'perfect') {
        if (shotType === 'loft') {
          runs = Math.random() > 0.3 ? 6 : 4;
          distance = 85 + Math.floor(Math.random() * 35);
        } else {
          runs = 4;
          distance = 40 + Math.floor(Math.random() * 20);
        }
      } else if (timing === 'good') {
        runs = shotType === 'loft' ? (Math.random() > 0.5 ? 4 : 2) : (Math.random() > 0.3 ? 2 : 1);
        distance = shotType === 'loft' ? 65 + Math.floor(Math.random() * 20) : 25 + Math.floor(Math.random() * 15);
      } else {
        // Early or late leads to edges/catches!
        if (Math.random() > 0.4) {
          runs = 1;
          distance = 15;
        } else {
          runs = 0;
          dismissal = Math.random() > 0.5 ? 'caught' : 'lbw';
        }
      }
      
      setShotStats({ runs, distance });
      isBallActive.current = false; // stop physical ball tracking
      
      // Push ball in shot direction in scene
      if (ballRef.current) {
        const rad = (angle * Math.PI) / 180;
        // Move ball away from batsman (Z decreases towards outfield)
        ballPosition.current.set(
          Math.sin(rad) * (distance * 0.7),
          0.12,
          20.12 - (Math.cos(rad) * (distance * 0.7))
        );
        ballRef.current.position.copy(ballPosition.current);
      }
      
      if (runs === 6) {
        launch3DFireworks();
        launch3DFireworks();
      }
      
      if (dismissal) {
        onWicketFall(dismissal);
        setGameState('celebrating');
      } else {
        onShotPlayed(timing, angle, runs, null);
        onRunsScored(runs);
        
        // Start running between wickets if runs scored
        if (runs > 0 && runs < 4) {
          triggerRunningWickets(runs);
        } else {
          setGameState('idle');
        }
      }
    } else {
      // Missed completely! Check Bowled
      setTimeout(() => {
        if (gameState === 'ball-in-air') {
          onShotPlayed('miss', 0, 0, null);
          setGameState('idle');
        }
      }, 500);
    }
  };
  
  // Running visual animation between wickets
  const triggerRunningWickets = (runs: number) => {
    setGameState('running');
    
    let runsDone = 0;
    const runCycle = () => {
      if (runsDone >= runs) {
        setGameState('idle');
        return;
      }
      
      // Animate striker and non-striker crossing
      let progress = 0;
      const crossInterval = setInterval(() => {
        progress += 0.05;
        
        if (runnerStrikerRef.current && runnerNonStrikerRef.current) {
          // Striker runs from z=19.5 to z=1.5
          runnerStrikerRef.current.position.z = 19.5 - progress * 18;
          // Non-striker runs from z=1.5 to z=19.5
          runnerNonStrikerRef.current.position.z = 1.5 + progress * 18;
        }
        
        if (progress >= 1.0) {
          clearInterval(crossInterval);
          runsDone++;
          
          // Swap references to represent swapped ends!
          const temp = runnerStrikerRef.current;
          runnerStrikerRef.current = runnerNonStrikerRef.current;
          runnerNonStrikerRef.current = temp;
          
          runCycle();
        }
      }, 40);
    };
    
    runCycle();
  };
  
  return (
    <div className="relative w-full h-[480px] bg-slate-900 rounded-2xl overflow-hidden border-2 border-slate-750 shadow-2xl">
      {/* 3D Canvas Area */}
      <div ref={containerRef} className="w-full h-full" id="cricket_3d_canvas" />
      
      {/* HUD Score Broadcast and Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        {/* Pitch conditions */}
        <div className="bg-slate-900/85 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 pointer-events-auto flex gap-3">
          <div>🏟️ Stadium: <span className="font-semibold text-emerald-400">Gaddafi Fortress</span></div>
          <div>🌦️ Weather: <span className="font-semibold capitalize">{weather}</span></div>
          <div>🕒 Time: <span className="font-semibold capitalize">{timeOfDay}</span></div>
        </div>
        
        {/* Dynamic Action Cam feedback */}
        <div className="bg-slate-900/85 backdrop-blur px-4 py-2 rounded-xl border border-emerald-500/30 text-center text-xs text-white pointer-events-auto animate-pulse">
          🎥 Broadcast Cam Active
        </div>
      </div>
      
      {/* Timing and Power feedback */}
      {timingFeedback && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-black/80 px-6 py-2.5 rounded-full border border-yellow-400 text-yellow-300 font-extrabold text-sm tracking-wider shadow-lg animate-bounce z-10 pointer-events-none">
          {timingFeedback}
        </div>
      )}
      
      {/* Interactive Controls panel at bottom */}
      <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-4 rounded-xl flex flex-wrap justify-between items-center gap-4 z-20 shadow-xl">
        {isPlayerBatting ? (
          /* BATTING CONTROLS FOR USER */
          <div className="flex flex-wrap items-center justify-between w-full gap-4">
            {/* Shot Direction Angle */}
            <div className="flex flex-col gap-1">
              <label className="text-slate-400 text-xs font-bold uppercase tracking-wider">Shot Direction (Aim)</label>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setBattingAimAngle(prev => Math.max(-90, prev - 15))}
                  className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-lg text-xs font-bold border border-slate-600 transition"
                >
                  ◀ Leg Side
                </button>
                <div className="text-center font-mono text-sm bg-slate-950 px-4 py-1.5 rounded border border-slate-800 text-emerald-400 w-20">
                  {battingAimAngle}° {battingAimAngle === 0 ? 'Straight' : battingAimAngle > 0 ? 'Off' : 'Leg'}
                </div>
                <button 
                  onClick={() => setBattingAimAngle(prev => Math.min(90, prev + 15))}
                  className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-lg text-xs font-bold border border-slate-600 transition"
                >
                  Off Side ▶
                </button>
              </div>
            </div>
            
            {/* Shot Loft Selector */}
            <div className="flex gap-2">
              <button
                onClick={() => setShotType('ground')}
                className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${shotType === 'ground' ? 'bg-emerald-600 border-emerald-400 text-white shadow-emerald-950/50 shadow-md' : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-750'}`}
              >
                🏏 Grounded Shot (Safe)
              </button>
              <button
                onClick={() => setShotType('loft')}
                className={`px-4 py-2 rounded-lg text-xs font-bold border transition ${shotType === 'loft' ? 'bg-amber-600 border-amber-400 text-white shadow-amber-950/50 shadow-md animate-pulse' : 'bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-750'}`}
              >
                🚀 Lofted Shot (High Risk)
              </button>
            </div>
            
            {/* Footwork selection */}
            <div className="flex gap-2">
              <button
                onClick={() => setFootwork('front')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${footwork === 'front' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
              >
                Front Foot
              </button>
              <button
                onClick={() => setFootwork('back')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${footwork === 'back' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-300'}`}
              >
                Back Foot
              </button>
            </div>
            
            {/* SWING BAT BIG BUTTON */}
            <div>
              {gameState === 'ball-in-air' ? (
                <button
                  onClick={playBatShot}
                  className="bg-rose-600 hover:bg-rose-500 text-white px-8 py-3 rounded-xl font-extrabold text-sm tracking-wider border-2 border-rose-400 transition transform hover:scale-105 active:scale-95 shadow-lg shadow-rose-950 animate-bounce cursor-pointer"
                >
                  ⚡ SWING BAT NOW!
                </button>
              ) : (
                <button
                  disabled
                  className="bg-slate-800 text-slate-500 px-8 py-3 rounded-xl font-bold text-sm tracking-wider border border-slate-700 cursor-not-allowed"
                >
                  Waiting for Bowler...
                </button>
              )}
            </div>
          </div>
        ) : (
          /* BOWLING CONTROLS FOR USER */
          <div className="flex flex-wrap items-center justify-between w-full gap-4">
            {/* Delivery type */}
            <div className="flex flex-col gap-1">
              <label className="text-slate-400 text-xs font-bold uppercase tracking-wider">Ball Delivery Type</label>
              <div className="flex gap-1.5">
                {(['Fast', 'Outswing', 'Inswing', 'Off-Break', 'Leg-Break'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setBowlType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${bowlType === type ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750'}`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Pitch Spot Selection */}
            <div className="flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-slate-400 text-[10px] font-bold uppercase">Pitch Length</span>
                <input 
                  type="range" 
                  min="0.5" 
                  max="0.95" 
                  step="0.05"
                  value={bowlPitchY} 
                  onChange={(e) => setBowlPitchY(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-500"
                />
                <span className="text-slate-300 text-xs text-center font-semibold">
                  {bowlPitchY > 0.85 ? 'Short Pitch 🔴' : bowlPitchY > 0.7 ? 'Good Length 🟢' : 'Full Pitch 🔵'}
                </span>
              </div>
              
              <div className="flex flex-col">
                <span className="text-slate-400 text-[10px] font-bold uppercase">Line (X-Axis)</span>
                <input 
                  type="range" 
                  min="-1" 
                  max="1" 
                  step="0.2"
                  value={bowlPitchX} 
                  onChange={(e) => setBowlPitchX(parseFloat(e.target.value))}
                  className="w-24 accent-emerald-500"
                />
                <span className="text-slate-300 text-xs text-center font-semibold">
                  {bowlPitchX === 0 ? 'Stumps 🎯' : bowlPitchX > 0 ? 'Offside' : 'Legside'}
                </span>
              </div>
            </div>
            
            {/* BOWLING TRIGGER */}
            <div>
              <button
                onClick={startBowlingAction}
                disabled={gameState !== 'idle'}
                className={`px-8 py-3 rounded-xl font-extrabold text-sm tracking-wider border-2 transition transform hover:scale-105 active:scale-95 shadow-lg ${gameState === 'idle' ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400 text-white cursor-pointer shadow-emerald-950' : 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'}`}
              >
                ⚾ RUN IN & BOWL
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Stadium crowd ambient overlay if celebrating or runs scored */}
      {gameState === 'celebrating' && (
        <div className="absolute inset-0 bg-rose-950/40 flex items-center justify-center pointer-events-none z-10 animate-fade-in">
          <div className="bg-slate-900 border border-red-500 px-6 py-4 rounded-2xl shadow-2xl text-center max-w-sm pointer-events-auto">
            <span className="text-3xl">☝️</span>
            <h3 className="text-xl font-black text-red-500 mt-2">WICKET DOWN!</h3>
            <p className="text-slate-300 text-xs mt-1">Bowler appeals and has taken the key wicket! Fireworks/chants active!</p>
          </div>
        </div>
      )}
    </div>
  );
}
