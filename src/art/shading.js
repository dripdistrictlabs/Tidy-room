// "Realistic" pass over the flat vector art: every outlined shape gets soft 3D lighting
// (diffuse + specular SVG lighting), and outlines become thin and soft.
// Applied when SVG strings are turned into textures, so the drawings stay simple to edit.

export function lightFilter(id, { blur = 2.2, scale = 3, diffuse = 1.32, spec = 0.75, exp = 22, light = [-30, -50, 120] } = {}) {
  return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/>
 <feDiffuseLighting in="b" surfaceScale="${scale}" diffuseConstant="${diffuse}" lighting-color="#fff" result="diff"><feDistantLight azimuth="235" elevation="50"/></feDiffuseLighting>
 <feComposite in="diff" in2="SourceAlpha" operator="in" result="diffIn"/>
 <feBlend in="SourceGraphic" in2="diffIn" mode="multiply" result="lit"/>
 <feSpecularLighting in="b" surfaceScale="${scale}" specularConstant="${spec}" specularExponent="${exp}" lighting-color="#fff" result="spec"><fePointLight x="${light[0]}" y="${light[1]}" z="${light[2]}"/></feSpecularLighting>
 <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
 <feComposite in="lit" in2="specIn" operator="arithmetic" k2="1" k3="0.5"/>
</filter>`;
}

// Adds the lighting filter to every shape drawn with the thick ink outline (filled parts),
// and softens all outlines. `thick` / `thin` are the outline widths used by the source art.
export function shade(markup, { id = 'lit', thick = ['4'], thin = ['3'], outline = 2.2 } = {}) {
  let s = markup;
  for (const w of thick) {
    s = s.split(`stroke="#4A3B35" stroke-width="${w}"`).join(`stroke="#4A3B35" stroke-opacity=".5" stroke-width="${outline}" filter="url(#${id})"`);
  }
  for (const w of thin) {
    s = s.split(`stroke="#4A3B35" stroke-width="${w}"`).join(`stroke="#4A3B35" stroke-opacity=".55" stroke-width="${outline}"`);
  }
  return s;
}
