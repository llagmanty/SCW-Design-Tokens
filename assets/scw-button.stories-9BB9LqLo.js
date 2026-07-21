import{i as e}from"./preload-helper-CWn0lyrb.js";import{G as t,H as n,U as r}from"./iframe-WpeV4w2E.js";import{n as i,t as a}from"./scw-button.component-BfI1uy46.js";var o,s,c,l,u,d,f,p,m,h,g;e((()=>{n(),i(),o={title:`Components/Button`,component:a,decorators:[t({imports:[a]})],tags:[`autodocs`],args:{label:`Button`,variant:`primary`,severity:`primary`,size:`md`,disabled:!1,loading:!1,rounded:!1,fluid:!1,iconPos:`left`,type:`button`},argTypes:{label:{control:`text`},variant:{control:`select`,options:[`primary`,`secondary`,`outlined`,`text`],description:`Visual variant of the button`},severity:{control:`select`,options:[`primary`,`success`,`info`,`warn`,`danger`,`contrast`],description:"Semantic color intent (ignored by the `secondary` variant)"},size:{control:`inline-radio`,options:[`sm`,`md`,`lg`]},disabled:{control:`boolean`},loading:{control:`boolean`},rounded:{control:`boolean`},fluid:{control:`boolean`},icon:{control:`text`,description:"PrimeIcons class, e.g. `pi pi-check`"},iconPos:{control:`inline-radio`,options:[`left`,`right`]},type:{control:`inline-radio`,options:[`button`,`submit`,`reset`]},ariaLabel:{control:`text`},clicked:{control:!1},focused:{control:!1},blurred:{control:!1}},parameters:{docs:{description:{component:"Design-system button wrapping PrimeNG `p-button`. All colors, spacing, radii and focus styles resolve through the SCW theme preset tokens (`--p-button-*`)."}}}},s={},c={args:{variant:`secondary`,label:`Secondary`}},l={args:{variant:`outlined`,label:`Outlined`}},u={args:{variant:`text`,label:`Text`}},d={args:{loading:!0,label:`Saving…`}},f={args:{disabled:!0,label:`Disabled`}},p={args:{icon:`pi pi-check`,label:`Confirm`}},m={render:e=>({props:e,template:`
      <div style="display: flex; align-items: center; gap: var(--p-space-sm);">
        <scw-button label="Small" size="sm" ${r({variant:e.variant})} />
        <scw-button label="Medium" size="md" ${r({variant:e.variant})} />
        <scw-button label="Large" size="lg" ${r({variant:e.variant})} />
      </div>
    `})},h={parameters:{controls:{disable:!0}},render:()=>({template:`
      <div style="display: grid; grid-template-columns: repeat(4, max-content); gap: var(--p-space-sm); align-items: center;">
        <scw-button label="Primary" variant="primary" />
        <scw-button label="Secondary" variant="secondary" />
        <scw-button label="Outlined" variant="outlined" />
        <scw-button label="Text" variant="text" />

        <scw-button label="Danger" variant="primary" severity="danger" />
        <scw-button label="Danger" variant="secondary" severity="danger" />
        <scw-button label="Danger" variant="outlined" severity="danger" />
        <scw-button label="Danger" variant="text" severity="danger" />

        <scw-button label="Success" variant="primary" severity="success" />
        <scw-button label="Success" variant="secondary" severity="success" />
        <scw-button label="Success" variant="outlined" severity="success" />
        <scw-button label="Success" variant="text" severity="success" />
      </div>
    `})},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source},description:{story:`Filled brand-primary button — the default call to action.`,...s.parameters?.docs?.description}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'secondary',
    label: 'Secondary'
  }
}`,...c.parameters?.docs?.source},description:{story:`Neutral emphasis for secondary actions placed next to a primary CTA.`,...c.parameters?.docs?.description}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'outlined',
    label: 'Outlined'
  }
}`,...l.parameters?.docs?.source},description:{story:"Border-only emphasis; pairs with `severity` for semantic accents.",...l.parameters?.docs?.description}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: 'text',
    label: 'Text'
  }
}`,...u.parameters?.docs?.source},description:{story:`Lowest emphasis — for inline or toolbar actions.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    label: 'Saving…'
  }
}`,...d.parameters?.docs?.source},description:{story:`Spinner replaces the icon and interaction is blocked while an async action runs.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true,
    label: 'Disabled'
  }
}`,...f.parameters?.docs?.source},description:{story:`Disabled state keeps the label readable at the theme's disabled opacity.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    icon: 'pi pi-check',
    label: 'Confirm'
  }
}`,...p.parameters?.docs?.source},description:{story:`With a leading PrimeIcons glyph.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: args => ({
    props: args,
    template: \`
      <div style="display: flex; align-items: center; gap: var(--p-space-sm);">
        <scw-button label="Small" size="sm" \${argsToTemplate({
      variant: args.variant
    })} />
        <scw-button label="Medium" size="md" \${argsToTemplate({
      variant: args.variant
    })} />
        <scw-button label="Large" size="lg" \${argsToTemplate({
      variant: args.variant
    })} />
      </div>
    \`
  })
}`,...m.parameters?.docs?.source},description:{story:`All supported sizes side by side.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  parameters: {
    controls: {
      disable: true
    }
  },
  render: () => ({
    template: \`
      <div style="display: grid; grid-template-columns: repeat(4, max-content); gap: var(--p-space-sm); align-items: center;">
        <scw-button label="Primary" variant="primary" />
        <scw-button label="Secondary" variant="secondary" />
        <scw-button label="Outlined" variant="outlined" />
        <scw-button label="Text" variant="text" />

        <scw-button label="Danger" variant="primary" severity="danger" />
        <scw-button label="Danger" variant="secondary" severity="danger" />
        <scw-button label="Danger" variant="outlined" severity="danger" />
        <scw-button label="Danger" variant="text" severity="danger" />

        <scw-button label="Success" variant="primary" severity="success" />
        <scw-button label="Success" variant="secondary" severity="success" />
        <scw-button label="Success" variant="outlined" severity="success" />
        <scw-button label="Success" variant="text" severity="success" />
      </div>
    \`
  })
}`,...h.parameters?.docs?.source},description:{story:`Matrix of every variant × severity supported by the design system.`,...h.parameters?.docs?.description}}},g=[`Primary`,`Secondary`,`Outlined`,`Text`,`Loading`,`Disabled`,`WithIcon`,`Sizes`,`VariantMatrix`]}))();export{f as Disabled,d as Loading,l as Outlined,s as Primary,c as Secondary,m as Sizes,u as Text,h as VariantMatrix,p as WithIcon,g as __namedExportsOrder,o as default};