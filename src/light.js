import * as THREE from 'three';

export function lights(scene) {
  scene.add(new THREE.HemisphereLight('#B5CEFF', '#845F79', 1.08));
  const sun = new THREE.DirectionalLight('#C4DCFF', 1.65);
  sun.position.set(-8, 12, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {left: -16, right: 16, top: 13, bottom: -10, near: .5, far: 48});
  Object.assign(sun.shadow, {radius: 1.6, normalBias: .015, bias: -.0003});
  const rim = new THREE.DirectionalLight('#84CFFF', .85);
  rim.position.set(6, 6, -8);
  const warm = new THREE.PointLight('#FFD29C', 52, 16, 2);
  warm.position.set(0, 5, 6.5);
  scene.add(sun, rim, warm);

  // The key stays with the audience as the wheel turns.
  function panel({s, scene}) {
    const pale = scene?.pale;
    warm.intensity = (46 + 10 * THREE.MathUtils.smoothstep(s, 0, 1.2)) * (pale ? .75 : 1);
    sun.intensity = pale ? 1.35 : 1.65;
  }
  return {sun, warm, panel};
}

// The same light as MeshStandardMaterial, for about half the work. Three's
// general shader normalizes two half vectors and evaluates Fresnel twice per
// light, takes five sines per shadow lookup, and shades lights that are off or
// behind the surface. This keeps its formulas (GGX, Schlick, multiple
// scattering, hemisphere reflection, five rotated shadow taps) and leaves out
// everything our materials can't use: maps, clearcoat, sheen, probes.
// `normal`, `diffuseColor` and `outgoingLight` keep their names for later patches.
const lighting=/* glsl */`
  vec3 view=normalize(vViewPosition);
  vec3 slope=max(abs(dFdx(normal)),abs(dFdy(normal)));
  float rough=min(max(roughnessFactor,.045)+max(max(slope.x,slope.y),slope.z),1.);
  float a2=pow4(rough), b2=1.-a2;
  float nv0=dot(normal,view), nv=saturate(nv0), smithV=sqrt(a2+b2*nv*nv);
  vec2 dfg=textureLod(dfgLUT,vec2(rough,nv),0.).rg;
  vec3 lit=vec3(0.), sheen=vec3(0.), rim=vec3(0.);
  vec3 toLight, tint;
  float nl;

  // Diffuse, and specular split into its F0 and grazing parts.
  #define SHADE { \
    float lv=dot(toLight,view), ih=inversesqrt(max(2.+2.*lv,1e-6)); \
    float nh=saturate((nl+nv0)*ih), vh=saturate((1.+lv)*ih); \
    float fresnel=exp2((-5.55473*vh-6.98316)*vh), d=1.-b2*nh*nh; \
    float gloss=a2*.5/(PI*d*d*max(nl*smithV+nv*sqrt(a2+b2*nl*nl),1e-6)); \
    vec3 e=tint*nl; \
    lit+=e*(.96-.96*fresnel); \
    sheen+=e*(gloss*(1.-fresnel)); \
    rim+=e*(gloss*fresnel); }

  #if NUM_POINT_LIGHTS > 0
  #pragma unroll_loop_start
  for(int i=0;i<NUM_POINT_LIGHTS;i++) {
    if(pointLights[i].color!=vec3(0.)) {
      toLight=pointLights[i].position+vViewPosition;
      float far=pointLights[i].distance, d2=dot(toLight,toLight);
      nl=dot(normal,toLight);
      if(nl>0. && d2<far*far) {
        float inv=inversesqrt(d2);
        toLight*=inv; nl*=inv;
        float fall=pointLights[i].decay==2. ? d2 : pow(d2,.5*pointLights[i].decay);
        tint=pointLights[i].color*(pow2(1.-pow2(d2/(far*far)))/max(fall,.01));
        SHADE
      }
    }
  }
  #pragma unroll_loop_end
  #endif

  #if NUM_DIR_LIGHTS > 0
  #pragma unroll_loop_start
  for(int i=0;i<NUM_DIR_LIGHTS;i++) {
    toLight=directionalLights[i].direction;
    nl=dot(normal,toLight);
    if(nl>0.) {
      tint=directionalLights[i].color;
      #if defined(USE_SHADOWMAP) && UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS
      if(RECEIVES && directionalLightShadows[0].shadowIntensity>0.) tint*=softShadow();
      #endif
      SHADE
    }
  }
  #pragma unroll_loop_end
  #endif

  vec3 around=ambientLightColor, mirror=ambientLightColor*RECIPROCAL_PI;
  #if NUM_HEMI_LIGHTS > 0
  {
    vec3 r=normalize(mix(reflect(-view,normal),normal,a2));
    float up=dot(r,hemisphereLights[0].direction), t=2.*rough*rough/(1.+rough*rough);
    float w=saturate(.5+.5*up/max(sqrt(up*up+t*t*(1.-up*up)),1e-4));
    vec3 low=hemisphereLights[0].groundColor, sky=hemisphereLights[0].skyColor;
    around+=mix(low,sky,.5+.5*dot(normal,hemisphereLights[0].direction));
    mirror+=mix(low,sky,w)*RECIPROCAL_PI;
  }
  #endif

  // One scatter term for the surface; a second for the metal part, if any.
  float energy=dfg.x+dfg.y, lost=1.-energy;
  float single=.04*dfg.x+dfg.y;
  float scatter=single+single*.0857143*lost/(1.-lost*.0857143);
  #ifdef METAL
    vec3 f0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
    vec3 singleM=diffuseColor.rgb*dfg.x+dfg.y, average=diffuseColor.rgb*.952381+.047619;
    vec3 back=mix(vec3(scatter),singleM+singleM*average*lost/(1.-lost*average),metalnessFactor);
    vec3 body=diffuseColor.rgb*(1.-metalnessFactor);
  #else
    const float f0=.04;
    float back=scatter;
    vec3 body=diffuseColor.rgb;
  #endif
  vec3 outgoingLight=body*RECIPROCAL_PI*(lit+around*(1.-scatter))
    +(sheen*f0+rim)*(1.+f0*(1./energy-1.))+mirror*back+totalEmissiveRadiance;
`;
const helpers=/* glsl */`
uniform sampler2D dfgLUT;
#include <shadowmap_pars_fragment>
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  // Three's Vogel disk of five taps, turned per pixel. One sine for all five.
  float softShadow() {
    vec3 at=vDirectionalShadowCoord[0].xyz;
    at.z+=directionalLightShadows[0].shadowBias;
    if(at.x<0. || at.x>1. || at.y<0. || at.y>1. || at.z>1.) return 1.;
    #if defined(SHADOWMAP_TYPE_PCF)
      float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;
      vec2 size=directionalLightShadows[0].shadowRadius/directionalLightShadows[0].shadowMapSize;
      float c=cos(phi), s=sin(phi);
      mat2 turn=mat2(c*size.x,s*size.y,-s*size.x,c*size.y);
      float sum=TAPS;
      return mix(1.,sum*.2,directionalLightShadows[0].shadowIntensity);
    #else
      return 1.;
    #endif
  }
#endif
`.replace('TAPS',`texture(directionalShadowMap[0],vec3(at.xy+turn*vec2(0.316228,0.000000),at.z))+
        texture(directionalShadowMap[0],vec3(at.xy+turn*vec2(-0.403874,0.369981),at.z))+
        texture(directionalShadowMap[0],vec3(at.xy+turn*vec2(0.061819,-0.704399),at.z))+
        texture(directionalShadowMap[0],vec3(at.xy+turn*vec2(0.509056,0.663974),at.z))+
        texture(directionalShadowMap[0],vec3(at.xy+turn*vec2(-0.934181,-0.165244),at.z))`);
// For a material with an onBeforeCompile of its own: call this first in there.
// `receives` is the GLSL condition for taking cast shadows at all.
export function leanLight(shader,receives='receiveShadow') {
  const s=shader.fragmentShader, a=s.indexOf('#include <lights_physical_fragment>'), b=s.indexOf('#include <opaque_fragment>');
  shader.fragmentShader=(s.slice(0,a)+lighting.replace('RECEIVES',receives)+s.slice(b))
    .replace('#include <lights_physical_pars_fragment>',helpers)
    .replace(/(#include <shadowmap_pars_fragment>[^]*)#include <shadowmap_pars_fragment>/,'$1');
}
export function lean(material) {
  if(material.metalness) material.defines.METAL='';
  material.onBeforeCompile=shader=>leanLight(shader);
  return material;
}
