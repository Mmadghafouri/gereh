// What keeps the scenes looking as they did on three 0.128, which the demo still runs (F16).
// Since then Three.js changed how colors, lights and bump maps are computed. Each change below
// puts back 0.128's behavior, so every number in the scenes stays the demo's.
//
// kit.ts imports this module, and every scene imports kit.ts, on the page and in the scene
// worker, so it runs before any color, light or shader is made.
import * as T from 'three';

// Since r152 Three.js reads hex colors as sRGB and converts them to linear. 0.128 used them as
// they are: turning the conversion off keeps every color the same number.
T.ColorManagement.enabled = false;

/**
 * 0.128 multiplied every light by π itself. Since r155 Three.js uses physical light units and
 * does not. Every intensity is the demo's number times this, so it lights the same.
 */
export const LIGHT_SCALE = Math.PI;

/** Replaces `from` in a shader chunk, and fails loudly if a later release has changed it. */
function patchChunk(name: keyof typeof T.ShaderChunk, from: string, to: string) {
  const chunk = T.ShaderChunk[name];
  if (!chunk.includes(from)) {
    throw new Error(`three's ${name} has changed: check lib/scene/legacy.ts against it`);
  }
  T.ShaderChunk[name] = chunk.replace(from, to);
}

// The room's lamps. 0.128 faded a point light linearly to nothing at its distance, raised to its
// decay. Since r155 the falloff is the physical one over the distance squared, which no single
// intensity can match.
patchChunk(
  'lights_pars_begin',
  // As three's build ships it, without the source's comments and blank lines.
  `	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;`,
  `	if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
		return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
	}
	return 1.0;`,
);

// The carpet's pile, the only bump map. Since r151 the screen-space derivatives are normalized,
// so a bump looks the same at any size. In 0.128 its strength grew as each pixel covered less of
// the surface, and the pile was tuned that way: no single bumpScale matches every view.
patchChunk(
  'bumpmap_pars_fragment',
  `		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );`,
  `		vec3 vSigmaX = dFdx( surf_pos.xyz );
		vec3 vSigmaY = dFdy( surf_pos.xyz );`,
);

// Color textures. 0.128 uploaded them as plain 8-bit data and turned sRGB into linear in the
// shader, after the graphics card had blended texels and built mipmaps in sRGB. Since r152 an
// sRGB texture is uploaded in an sRGB format, which converts first, so blending happens in linear
// light and busy textures shrunk on screen come out brighter: the carpet by up to 17%. Three.js
// still decodes in the shader for video, so every color and glow map now takes that path.
patchChunk(
  'map_fragment',
  `	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif`,
  `	sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );`,
);
patchChunk(
  'emissivemap_fragment',
  `	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif`,
  `	emissiveColor = sRGBTransferEOTF( emissiveColor );`,
);

/**
 * Marks a texture as a color or glow map, which the shader decodes from sRGB as 0.128 did. Every
 * material map in the scenes is one: a map that is not would be decoded too.
 */
export function colorMap<Tex extends T.Texture>(t: Tex): Tex {
  t.colorSpace = T.NoColorSpace;
  return t;
}
