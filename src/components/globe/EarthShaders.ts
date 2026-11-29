export const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayTexture;
  uniform sampler2D uNightTexture;
  uniform vec3 uSunDirection;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDirection);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);

    vec3 dayColor = texture2D(uDayTexture, vUv).rgb;
    vec3 nightColor = texture2D(uNightTexture, vUv).rgb;

    // Iluminación solar difusa realista con terminador suave
    float sunDot = dot(normal, sunDir);
    float dayFactor = smoothstep(-0.14, 0.24, sunDot);
    float diffuse = max(sunDot, 0.0);

    // Realce natural de continentes y océanos iluminados por el sol
    vec3 litDay = dayColor * (0.20 + 1.18 * pow(diffuse, 0.74));

    // Detección aproximada de océanos para brillo especular solar realista
    float waterMask = smoothstep(0.02, 0.14, dayColor.b - max(dayColor.r, dayColor.g) * 0.88);
    vec3 halfVec = normalize(sunDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 38.0) * waterMask * diffuse;
    litDay += vec3(0.68, 0.85, 1.0) * spec * 0.45;

    // Luces urbanas nocturnas cálidas en el hemisferio oscuro
    float nightMask = 1.0 - smoothstep(-0.18, 0.10, sunDot);
    vec3 nightBase = dayColor * 0.036;
    vec3 cityLights = pow(nightColor, vec3(1.1)) * vec3(1.55, 1.18, 0.72) * 1.9;
    vec3 litNight = nightBase + cityLights * nightMask;

    // Mezcla día / noche + ligero matiz crepuscular en el terminador
    vec3 surfaceColor = mix(litNight, litDay, dayFactor);
    float twilight = exp(-pow((sunDot + 0.02) * 6.5, 2.0));
    surfaceColor += vec3(0.32, 0.15, 0.06) * twilight * 0.24;

    // Dispersión atmosférica azul en el limbo (efecto Fresnel)
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.4);
    float sunLimb = smoothstep(-0.32, 0.65, sunDot);
    vec3 rimColor = vec3(0.30, 0.68, 1.0) * fresnel * (0.16 + 0.88 * sunLimb);

    vec3 finalColor = surfaceColor + rimColor;
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const CLOUDS_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CLOUDS_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uCloudsTexture;
  uniform vec3 uSunDirection;

  varying vec2 vUv;
  varying vec3 vWorldNormal;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 sunDir = normalize(uSunDirection);
    float sunDot = dot(normal, sunDir);

    float cloud = texture2D(uCloudsTexture, vUv).r;
    float alpha = smoothstep(0.18, 0.82, cloud) * 0.68;

    float lit = smoothstep(-0.18, 0.35, sunDot);
    vec3 dayCloud = vec3(0.96, 0.98, 1.0);
    vec3 nightCloud = vec3(0.05, 0.08, 0.14);
    vec3 color = mix(nightCloud, dayCloud, lit);

    // En el hemisferio nocturno reducir opacidad para dejar ver las luces urbanas
    float finalAlpha = alpha * mix(0.22, 1.0, lit);
    gl_FragColor = vec4(color, finalAlpha);
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSunDirection;

  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    vec3 sunDir = normalize(uSunDirection);

    // BackSide halo fino y suave hacia el espacio exterior
    float rim = pow(clamp(0.64 - dot(normal, viewDir), 0.0, 1.0), 4.2);
    float sunInfluence = smoothstep(-0.42, 0.65, dot(normal, sunDir));
    float intensity = rim * (0.24 + 0.96 * sunInfluence);

    vec3 haloColor = mix(vec3(0.12, 0.44, 0.90), vec3(0.48, 0.82, 1.0), sunInfluence);
    gl_FragColor = vec4(haloColor, intensity * 0.82);
  }
`;
