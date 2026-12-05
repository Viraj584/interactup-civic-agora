export const AGORA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const AGORA_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uLightMix;
  uniform float uEnergy;
  uniform vec2 uPointer;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;

  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.53);
    return fract(p.x * p.y);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec2 centered = (vUv - 0.5) * vec2(1.35, 1.0);
    vec2 offset = uPointer * vec2(0.06, 0.05);
    float dist = length(centered - offset);
    float studioGlow = exp(-dist * dist * 3.2);

    float wave = sin(dist * 18.0 - uTime * (1.2 + uEnergy * 2.2)) * 0.5 + 0.5;
    float acousticRing = pow(wave, 7.0) * studioGlow * (0.15 + uEnergy * 0.85);

    // Architectural polar drafting rings + fine hairlines
    float polarRing = smoothstep(0.986, 0.999, cos(dist * 26.0)) * studioGlow;
    float fineGrain = (valueNoise(vUv * 42.0 + uTime * 0.04) - 0.5) * 0.015;

    // Linear studio paper & charcoal backdrops
    vec3 paperCenter = vec3(0.985, 0.96, 0.92);
    vec3 paperEdge = vec3(0.89, 0.85, 0.78);
    vec3 lightBg = mix(paperEdge, paperCenter, studioGlow) + fineGrain;
    lightBg = mix(lightBg, vec3(0.76, 0.72, 0.65), polarRing * 0.22);

    vec3 darkCenter = vec3(0.022, 0.028, 0.042);
    vec3 darkEdge = vec3(0.005, 0.006, 0.009);
    vec3 darkBg = mix(darkEdge, darkCenter, studioGlow) + fineGrain * 0.35;
    darkBg = mix(darkBg, vec3(0.08, 0.10, 0.14), polarRing * 0.38);

    vec3 color = mix(darkBg, lightBg, clamp(uLightMix, 0.0, 1.0));
    color = mix(color, uAccent, clamp(acousticRing * mix(0.26, 0.11, uLightMix), 0.0, 0.28));
    color = mix(color, uSecondary, clamp(polarRing * uEnergy * mix(0.22, 0.09, uLightMix), 0.0, 0.22));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const ACOUSTIC_CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  void main() {
    vec3 n = normalize(position);
    // Smooth harmonic acoustic standing waves — sculpted, never jagged
    float h1 = sin(n.y * 5.2 + uTime * 1.35) * cos(n.x * 4.4 - uTime * 0.9);
    float h2 = sin((n.x + n.z) * 6.5 - uTime * 1.8) * 0.5;
    float harmonic = (h1 * 0.65 + h2 * 0.35);

    float amp = 0.028 + uEnergy * 0.095;
    float disp = harmonic * amp;
    vec3 displaced = position + normal * disp;

    vDisplacement = disp;
    vWorldNormal = normalize(mat3(modelMatrix) * normalize(normal + n * disp * 1.8));
    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPosition = worldPos.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ACOUSTIC_CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uLightMix;
  uniform float uEnergy;
  uniform vec3 uBaseLight;
  uniform vec3 uBaseDark;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  varying float vDisplacement;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);

    // Calibrated 3-point studio lighting
    vec3 keyDir = normalize(vec3(2.8, 3.6, 4.2));
    vec3 fillDir = normalize(vec3(-3.5, -1.2, 2.5));
    vec3 rimDir = normalize(vec3(-1.5, 2.5, -4.0));

    float keyDiff = max(dot(N, keyDir), 0.0);
    float fillDiff = max(dot(N, fillDir), 0.0);
    float spec = pow(max(dot(reflect(-keyDir, N), V), 0.0), 42.0);
    float rimSpec = pow(max(dot(reflect(-rimDir, N), V), 0.0), 16.0);
    float fresnel = pow(1.0 - max(dot(V, N), 0.0), 2.8);

    // Subtle elevation contour lines on the sculptural ceramic core
    float contour = smoothstep(0.92, 0.99, abs(sin(vDisplacement * 95.0)));

    vec3 base = mix(uBaseDark, uBaseLight, uLightMix);
    vec3 lit = base * (0.38 + keyDiff * 0.72 + fillDiff * 0.24);

    // Warm ceramic specular + refined vermilion/jade Fresnel rim
    lit += mix(vec3(0.24, 0.26, 0.30), vec3(0.42, 0.39, 0.34), uLightMix) * spec;
    lit += uSecondary * rimSpec * (0.35 + uEnergy * 0.45);
    lit = mix(lit, uAccent, clamp(fresnel * (0.42 + uEnergy * 0.45), 0.0, 0.82));
    lit = mix(lit, uSecondary, clamp(contour * (0.14 + uEnergy * 0.28), 0.0, 0.35));

    gl_FragColor = vec4(lit, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const HALO_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const HALO_FRAGMENT_SHADER = /* glsl */ `
  uniform float uEnergy;
  uniform float uLightMix;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPosition);
    float fresnel = pow(1.0 - abs(dot(V, N)), 3.4);
    vec3 tint = mix(uSecondary, uAccent, 0.55 + uEnergy * 0.35);
    float alpha = fresnel * (mix(0.32, 0.18, uLightMix) + uEnergy * 0.26);

    gl_FragColor = vec4(tint, clamp(alpha, 0.0, 0.55));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
