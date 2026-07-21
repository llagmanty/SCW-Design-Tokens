import{i as e}from"./preload-helper-CWn0lyrb.js";var t,swatch,ramp,n,r,i,a,o;e((()=>{t={title:`Foundations/Design Tokens`,parameters:{controls:{disable:!0},docs:{description:{component:`Foundations reference: renders the live CSS custom properties emitted by
the SCW theme preset, so what you see here is exactly what components
consume at runtime.`}}}},swatch=e=>`
  <div style="display: flex; flex-direction: column; gap: 0.25rem; align-items: center;">
    <div style="width: 3.5rem; height: 3.5rem; border-radius: var(--p-border-radius-md);
                border: 1px solid var(--p-content-border-color);
                background: var(--p-${e});"></div>
    <code style="font-size: 0.6875rem;">${e}</code>
  </div>`,ramp=e=>[`50`,`100`,`200`,`300`,`400`,`500`,`600`,`700`,`800`,`900`,`950`].map(t=>swatch(`${e}-${t}`)).join(``),n={render:()=>({template:`
      <div style="display: flex; flex-direction: column; gap: var(--p-space-lg);">
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Primary (alias → brand ramp)</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">${ramp(`primary`)}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Surface</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">${ramp(`surface`)}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Semantic roles</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">
            ${swatch(`primary-color`)}
            ${swatch(`primary-contrast-color`)}
            ${swatch(`text-color`)}
            ${swatch(`text-muted-color`)}
            ${swatch(`content-background`)}
            ${swatch(`content-border-color`)}
            ${swatch(`red-500`)}
            ${swatch(`green-500`)}
          </div>
        </section>
      </div>
    `})},r={render:()=>({template:`
      <div style="display: flex; flex-direction: column; gap: var(--p-space-sm);">
        ${[`2xs`,`xs`,`sm`,`md`,`lg`,`xl`,`2xl`].map(e=>`
          <div style="display: flex; align-items: center; gap: var(--p-space-md);">
            <code style="width: 8rem;">--p-space-${e}</code>
            <div style="height: 1rem; width: var(--p-space-${e}); background: var(--p-primary-color); border-radius: 2px;"></div>
          </div>`).join(``)}
      </div>
    `})},i={render:()=>({template:`
      <div style="display: flex; gap: var(--p-space-lg); flex-wrap: wrap;">
        ${[`none`,`xs`,`sm`,`md`,`lg`,`xl`].map(e=>`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
            <div style="width: 4rem; height: 4rem; background: var(--p-primary-100);
                        border: 2px solid var(--p-primary-color);
                        border-radius: var(--p-border-radius-${e});"></div>
            <code style="font-size: 0.6875rem;">border-radius-${e}</code>
          </div>`).join(``)}
      </div>
    `})},a={render:()=>({template:`
      <div style="display: flex; gap: var(--p-space-xl); flex-wrap: wrap; padding: var(--p-space-md);">
        ${[`none`,`xs`,`sm`,`md`,`lg`,`xl`].map(e=>`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
            <div style="width: 6rem; height: 4rem; background: var(--p-content-background);
                        border-radius: var(--p-border-radius-lg);
                        box-shadow: var(--p-shadow-${e});"></div>
            <code style="font-size: 0.6875rem;">shadow-${e}</code>
          </div>`).join(``)}
      </div>
    `})},n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  render: () => ({
    template: \`
      <div style="display: flex; flex-direction: column; gap: var(--p-space-lg);">
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Primary (alias → brand ramp)</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">\${ramp('primary')}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Surface</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">\${ramp('surface')}</div>
        </section>
        <section>
          <h3 style="margin: 0 0 var(--p-space-sm);">Semantic roles</h3>
          <div style="display: flex; gap: var(--p-space-xs); flex-wrap: wrap;">
            \${swatch('primary-color')}
            \${swatch('primary-contrast-color')}
            \${swatch('text-color')}
            \${swatch('text-muted-color')}
            \${swatch('content-background')}
            \${swatch('content-border-color')}
            \${swatch('red-500')}
            \${swatch('green-500')}
          </div>
        </section>
      </div>
    \`
  })
}`,...n.parameters?.docs?.source},description:{story:`Global + alias color ramps as resolved by the active theme.`,...n.parameters?.docs?.description}}},r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  render: () => ({
    template: \`
      <div style="display: flex; flex-direction: column; gap: var(--p-space-sm);">
        \${['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl'].map(step => \`
          <div style="display: flex; align-items: center; gap: var(--p-space-md);">
            <code style="width: 8rem;">--p-space-\${step}</code>
            <div style="height: 1rem; width: var(--p-space-\${step}); background: var(--p-primary-color); border-radius: 2px;"></div>
          </div>\`).join('')}
      </div>
    \`
  })
}`,...r.parameters?.docs?.source},description:{story:"Spacing primitives (`--p-space-*`).",...r.parameters?.docs?.description}}},i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{
  render: () => ({
    template: \`
      <div style="display: flex; gap: var(--p-space-lg); flex-wrap: wrap;">
        \${['none', 'xs', 'sm', 'md', 'lg', 'xl'].map(step => \`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.25rem;">
            <div style="width: 4rem; height: 4rem; background: var(--p-primary-100);
                        border: 2px solid var(--p-primary-color);
                        border-radius: var(--p-border-radius-\${step});"></div>
            <code style="font-size: 0.6875rem;">border-radius-\${step}</code>
          </div>\`).join('')}
      </div>
    \`
  })
}`,...i.parameters?.docs?.source},description:{story:"Radius primitives (`--p-border-radius-*`).",...i.parameters?.docs?.description}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  render: () => ({
    template: \`
      <div style="display: flex; gap: var(--p-space-xl); flex-wrap: wrap; padding: var(--p-space-md);">
        \${['none', 'xs', 'sm', 'md', 'lg', 'xl'].map(step => \`
          <div style="display: flex; flex-direction: column; align-items: center; gap: 0.5rem;">
            <div style="width: 6rem; height: 4rem; background: var(--p-content-background);
                        border-radius: var(--p-border-radius-lg);
                        box-shadow: var(--p-shadow-\${step});"></div>
            <code style="font-size: 0.6875rem;">shadow-\${step}</code>
          </div>\`).join('')}
      </div>
    \`
  })
}`,...a.parameters?.docs?.source},description:{story:"Elevation primitives (`--p-shadow-*`) as used by Card and overlays.",...a.parameters?.docs?.description}}},o=[`Colors`,`Spacing`,`Radii`,`Elevation`]}))();export{n as Colors,a as Elevation,i as Radii,r as Spacing,o as __namedExportsOrder,t as default};