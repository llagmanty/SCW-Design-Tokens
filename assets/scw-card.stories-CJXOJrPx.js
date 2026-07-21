import{i as e}from"./preload-helper-CWn0lyrb.js";import{$t as t,A as n,B as r,Bt as ee,Ct as i,Dt as te,E as a,Et as o,F as ne,Ft as s,I as c,Mt as l,Nt as u,P as re,S as d,T as f,Tt as ie,Yt as p,bn as ae,bt as m,ct as h,dt as oe,en as se,et as ce,it as g,lt as _,m as le,ot as v,pt as ue,rt as de,tt as fe,u as pe,ut as me,vt as y,wt as b,xt as x,y as S,yn as C,yt as w}from"./angular-platform-DYAp-6Bx.js";import{G as he,H as ge,U as T,a as _e,d as E,f as D,m as ve,p as O,s as ye}from"./iframe-WpeV4w2E.js";import{n as be,t as xe}from"./scw-button.component-BfI1uy46.js";import{a as Se,c as Ce,i as k,o as we,r as A,s as Te}from"./primeng-fluid-n90TMH0Z.js";var j,Ee=e((()=>{j=`
    :host {
      display: block;
    }

    .scw-card--bordered {
      border: 1px solid var(--p-content-border-color);
    }
  `})),De=e((()=>{})),M,Oe=e((()=>{M=`
    .p-card {
        display: block;
        background: dt('card.background');
        color: dt('card.color');
        box-shadow: dt('card.shadow');
        border-radius: dt('card.border.radius');
        display: flex;
        flex-direction: column;
    }

    .p-card-caption {
        display: flex;
        flex-direction: column;
        gap: dt('card.caption.gap');
    }

    .p-card-body {
        padding: dt('card.body.padding');
        display: flex;
        flex-direction: column;
        gap: dt('card.body.gap');
    }

    .p-card-title {
        font-size: dt('card.title.font.size');
        font-weight: dt('card.title.font.weight');
    }

    .p-card-subtitle {
        color: dt('card.subtitle.color');
        font-size: dt('card.subtitle.font.size');
        font-weight: dt('card.subtitle.font.weight');
    }
`}));function Card_Conditional_0_ng_container_2_Template(e,t){e&1&&y(0)}function Card_Conditional_0_Template(e,t){if(e&1&&(m(0,`div`,1),b(1,1),l(2,Card_Conditional_0_ng_container_2_Template,1,0,`ng-container`,2),w()),e&2){let e=i();v(e.cx(`header`)),o(`pBind`,e.ptm(`header`)),g(2),o(`ngTemplateOutlet`,e.headerTemplate())}}function Card_Conditional_2_Conditional_1_Template(e,t){e&1&&u(0),e&2&&s(` `,i(2).header(),` `)}function Card_Conditional_2_ng_container_2_Template(e,t){e&1&&y(0)}function Card_Conditional_2_Template(e,t){if(e&1&&(m(0,`div`,1),_(1,Card_Conditional_2_Conditional_1_Template,1,1),l(2,Card_Conditional_2_ng_container_2_Template,1,0,`ng-container`,2),w()),e&2){let e=i();v(e.cx(`title`)),o(`pBind`,e.ptm(`title`)),g(),h(e.showHeaderText()?1:-1),g(),o(`ngTemplateOutlet`,e.titleTemplate())}}function Card_Conditional_3_Conditional_1_Template(e,t){e&1&&u(0),e&2&&s(` `,i(2).subheader(),` `)}function Card_Conditional_3_ng_container_2_Template(e,t){e&1&&y(0)}function Card_Conditional_3_Template(e,t){if(e&1&&(m(0,`div`,1),_(1,Card_Conditional_3_Conditional_1_Template,1,1),l(2,Card_Conditional_3_ng_container_2_Template,1,0,`ng-container`,2),w()),e&2){let e=i();v(e.cx(`subtitle`)),o(`pBind`,e.ptm(`subtitle`)),g(),h(e.showSubheaderText()?1:-1),g(),o(`ngTemplateOutlet`,e.subtitleTemplate())}}function Card_ng_container_6_Template(e,t){e&1&&y(0)}function Card_Conditional_7_ng_container_2_Template(e,t){e&1&&y(0)}function Card_Conditional_7_Template(e,t){if(e&1&&(m(0,`div`,1),b(1,2),l(2,Card_Conditional_7_ng_container_2_Template,1,0,`ng-container`,2),w()),e&2){let e=i();v(e.cx(`footer`)),o(`pBind`,e.ptm(`footer`)),g(2),o(`ngTemplateOutlet`,e.footerTemplate())}}var N,P,F,I,L,R,z,B,V,H,U,W,ke=e((()=>{De(),pe(),f(),ve(),Ce(),Se(),Oe(),ye(),N=[`header`],P=[`title`],F=[`subtitle`],I=[`content`],L=[`footer`],R=[`*`,[[`p-header`]],[[`p-footer`]]],z=[`*`,`p-header`,`p-footer`],B={root:`p-card p-component`,header:`p-card-header`,body:`p-card-body`,caption:`p-card-caption`,title:`p-card-title`,subtitle:`p-card-subtitle`,content:`p-card-content`,footer:`p-card-footer`},V=(()=>{class CardStyle extends _e{name=`card`;style=M;classes=B;static ɵfac=(()=>{let e;return function CardStyle_Factory(t){return(e||=x(CardStyle))(t||CardStyle)}})();static ɵprov=t({token:CardStyle,factory:CardStyle.ɵfac})}return CardStyle})(),H=new ee(`CARD_INSTANCE`),U=(()=>{class Card extends we{componentName=`Card`;$pcCard=p(H,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=p(A,{self:!0});_componentStyle=p(V);header=a();subheader=a();headerFacet=d(D,{descendants:!1});footerFacet=d(E,{descendants:!1});headerTemplate=d(`header`,{descendants:!1});titleTemplate=d(`title`,{descendants:!1});subtitleTemplate=d(`subtitle`,{descendants:!1});contentTemplate=d(`content`,{descendants:!1});footerTemplate=d(`footer`,{descendants:!1});hasHeader=n(()=>!!(this.headerFacet()||this.headerTemplate()));hasTitle=n(()=>!!(this.header()||this.titleTemplate()));hasSubtitle=n(()=>!!(this.subheader()||this.subtitleTemplate()));hasFooter=n(()=>!!(this.footerFacet()||this.footerTemplate()));showHeaderText=n(()=>this.header()&&!this.titleTemplate());showSubheaderText=n(()=>this.subheader()&&!this.subtitleTemplate());onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms([`host`,`root`]))}getBlockableElement(){return this.el.nativeElement}static ɵfac=(()=>{let e;return function Card_Factory(t){return(e||=x(Card))(t||Card)}})();static ɵcmp=oe({type:Card,selectors:[[`p-card`]],contentQueries:function Card_ContentQueries(e,t,n){e&1&&me(n,t.headerFacet,D,4)(n,t.footerFacet,E,4)(n,t.headerTemplate,N,4)(n,t.titleTemplate,P,4)(n,t.subtitleTemplate,F,4)(n,t.contentTemplate,I,4)(n,t.footerTemplate,L,4),e&2&&te(7)},hostVars:2,hostBindings:function Card_HostBindings(e,t){e&2&&v(t.cx(`root`))},inputs:{header:[1,`header`],subheader:[1,`subheader`]},features:[de([V,{provide:H,useExisting:Card},{provide:Te,useExisting:Card}]),ce([A]),fe],ngContentSelectors:z,decls:8,vars:11,consts:[[3,`pBind`,`class`],[3,`pBind`],[4,`ngTemplateOutlet`]],template:function Card_Template(e,t){e&1&&(ie(R),_(0,Card_Conditional_0_Template,3,4,`div`,0),m(1,`div`,1),_(2,Card_Conditional_2_Template,3,5,`div`,0),_(3,Card_Conditional_3_Template,3,5,`div`,0),m(4,`div`,1),b(5),l(6,Card_ng_container_6_Template,1,0,`ng-container`,2),w(),_(7,Card_Conditional_7_Template,3,4,`div`,0),w()),e&2&&(h(t.hasHeader()?0:-1),g(),v(t.cx(`body`)),o(`pBind`,t.ptm(`body`)),g(),h(t.hasTitle()?2:-1),g(),h(t.hasSubtitle()?3:-1),g(),v(t.cx(`content`)),o(`pBind`,t.ptm(`content`)),g(2),o(`ngTemplateOutlet`,t.contentTemplate()),g(),h(t.hasFooter()?7:-1))},dependencies:[le,O,k,A],encapsulation:2})}return Card})(),W=(()=>{class CardModule{static ɵfac=function CardModule_Factory(e){return new(e||CardModule)};static ɵmod=ue({type:CardModule,imports:[U,O,k],exports:[U,O,k]});static ɵinj=se({imports:[U,O,k,O,k]})}return CardModule})()})),G,K,q,Ae=e((()=>{ae(),Ee(),f(),ke(),G=class ScwCardHeaderDirective{},G=C([c({selector:`[scwCardHeader]`})],G),K=class ScwCardFooterDirective{},K=C([c({selector:`[scwCardFooter]`})],K),q=class ScwCardComponent{title=a();subtitle=a();elevation=a(`sm`);bordered=a(!1);headerSlot=d(G);footerSlot=d(K);shadowToken=n(()=>`var(--p-shadow-${this.elevation()})`);static propDecorators={title:[{type:r,args:[{isSignal:!0,alias:`title`,required:!1,transform:void 0}]}],subtitle:[{type:r,args:[{isSignal:!0,alias:`subtitle`,required:!1,transform:void 0}]}],elevation:[{type:r,args:[{isSignal:!0,alias:`elevation`,required:!1,transform:void 0}]}],bordered:[{type:r,args:[{isSignal:!0,alias:`bordered`,required:!1,transform:void 0}]}],headerSlot:[{type:S,args:[G,{isSignal:!0}]}],footerSlot:[{type:S,args:[K,{isSignal:!0}]}]}},q=C([ne({selector:`scw-card`,imports:[W],changeDetection:re.OnPush,template:`
    <p-card
      [header]="title()"
      [subheader]="subtitle()"
      [class.scw-card--bordered]="bordered()"
      [style.--p-card-shadow]="shadowToken()"
    >
      @if (headerSlot()) {
        <ng-template #header>
          <ng-content select="[scwCardHeader]" />
        </ng-template>
      }

      <ng-content />

      @if (footerSlot()) {
        <ng-template #footer>
          <ng-content select="[scwCardFooter]" />
        </ng-template>
      }
    </p-card>
  `,styles:[j]})],q)})),J,Y,X,Z,Q,$;e((()=>{ge(),be(),Ae(),J={title:`Components/Card`,component:q,decorators:[he({imports:[q,G,K,xe]})],tags:[`autodocs`],args:{title:`Card title`,subtitle:`Supporting subtitle`,elevation:`sm`,bordered:!1},argTypes:{title:{control:`text`},subtitle:{control:`text`},elevation:{control:`select`,options:[`none`,`xs`,`sm`,`md`,`lg`,`xl`],description:"Depth on the global elevation scale (`--p-shadow-*`)"},bordered:{control:`boolean`,description:`Token-colored 1px border, for flat/bordered layouts`}},parameters:{docs:{description:{component:"Design-system container wrapping PrimeNG `p-card` with header/body/footer slots (`[scwCardHeader]`, default content, `[scwCardFooter]`). Elevation re-binds the `--p-card-shadow` component token to the global shadow scale."}}},render:e=>({props:e,template:`
      <scw-card ${T(e)} style="max-width: 26rem;">
        <p style="margin: 0;">
          Card body content. Everything you project without a slot attribute
          lands here, padded and spaced by the card's body tokens.
        </p>
      </scw-card>
    `})},Y={},X={args:{title:`Quarterly report`,subtitle:`Q2 2026 · Finance`},render:e=>({props:e,template:`
      <scw-card ${T(e)} style="max-width: 26rem;">
        <div scwCardHeader>
          <svg viewBox="0 0 416 120" role="img" aria-label="Decorative header gradient"
               style="display: block; width: 100%; height: 7.5rem;">
            <defs>
              <linearGradient id="scw-hero" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="var(--p-primary-400)" />
                <stop offset="100%" stop-color="var(--p-primary-700)" />
              </linearGradient>
            </defs>
            <rect width="416" height="120" fill="url(#scw-hero)" />
          </svg>
        </div>

        <p style="margin: 0;">
          Revenue grew 14% quarter over quarter, driven by the enterprise
          segment. Full breakdown attached below.
        </p>

        <div scwCardFooter
             style="display: flex; gap: var(--p-space-xs); justify-content: flex-end;">
          <scw-button label="Dismiss" variant="text" />
          <scw-button label="Open report" icon="pi pi-arrow-right" iconPos="right" />
        </div>
      </scw-card>
    `})},Z={args:{elevation:`none`,bordered:!0,title:`Flat card`,subtitle:`elevation="none" + bordered`}},Q={parameters:{controls:{disable:!0}},render:()=>({template:`
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--p-space-xl); padding: var(--p-space-md);">
        <scw-card title="none" elevation="none" [bordered]="true"><p style="margin:0">--p-shadow-none</p></scw-card>
        <scw-card title="xs" elevation="xs"><p style="margin:0">--p-shadow-xs</p></scw-card>
        <scw-card title="sm" elevation="sm"><p style="margin:0">--p-shadow-sm</p></scw-card>
        <scw-card title="md" elevation="md"><p style="margin:0">--p-shadow-md</p></scw-card>
        <scw-card title="lg" elevation="lg"><p style="margin:0">--p-shadow-lg</p></scw-card>
        <scw-card title="xl" elevation="xl"><p style="margin:0">--p-shadow-xl</p></scw-card>
      </div>
    `})},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{}`,...Y.parameters?.docs?.source},description:{story:`Resting card with title, subtitle and body content.`,...Y.parameters?.docs?.description}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    title: 'Quarterly report',
    subtitle: 'Q2 2026 · Finance'
  },
  render: args => ({
    props: args,
    template: \`
      <scw-card \${argsToTemplate(args)} style="max-width: 26rem;">
        <div scwCardHeader>
          <svg viewBox="0 0 416 120" role="img" aria-label="Decorative header gradient"
               style="display: block; width: 100%; height: 7.5rem;">
            <defs>
              <linearGradient id="scw-hero" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="var(--p-primary-400)" />
                <stop offset="100%" stop-color="var(--p-primary-700)" />
              </linearGradient>
            </defs>
            <rect width="416" height="120" fill="url(#scw-hero)" />
          </svg>
        </div>

        <p style="margin: 0;">
          Revenue grew 14% quarter over quarter, driven by the enterprise
          segment. Full breakdown attached below.
        </p>

        <div scwCardFooter
             style="display: flex; gap: var(--p-space-xs); justify-content: flex-end;">
          <scw-button label="Dismiss" variant="text" />
          <scw-button label="Open report" icon="pi pi-arrow-right" iconPos="right" />
        </div>
      </scw-card>
    \`
  })
}`,...X.parameters?.docs?.source},description:{story:`Full slot anatomy: media header, body and action footer.`,...X.parameters?.docs?.description}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: {
    elevation: 'none',
    bordered: true,
    title: 'Flat card',
    subtitle: 'elevation="none" + bordered'
  }
}`,...Z.parameters?.docs?.source},description:{story:`Flat bordered card — use where stacked shadows would add noise.`,...Z.parameters?.docs?.description}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  parameters: {
    controls: {
      disable: true
    }
  },
  render: () => ({
    template: \`
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--p-space-xl); padding: var(--p-space-md);">
        <scw-card title="none" elevation="none" [bordered]="true"><p style="margin:0">--p-shadow-none</p></scw-card>
        <scw-card title="xs" elevation="xs"><p style="margin:0">--p-shadow-xs</p></scw-card>
        <scw-card title="sm" elevation="sm"><p style="margin:0">--p-shadow-sm</p></scw-card>
        <scw-card title="md" elevation="md"><p style="margin:0">--p-shadow-md</p></scw-card>
        <scw-card title="lg" elevation="lg"><p style="margin:0">--p-shadow-lg</p></scw-card>
        <scw-card title="xl" elevation="xl"><p style="margin:0">--p-shadow-xl</p></scw-card>
      </div>
    \`
  })
}`,...Q.parameters?.docs?.source},description:{story:`Every step of the elevation scale side by side.`,...Q.parameters?.docs?.description}}},$=[`Default`,`WithHeaderAndFooter`,`FlatBordered`,`Elevations`]}))();export{Y as Default,Q as Elevations,Z as FlatBordered,X as WithHeaderAndFooter,$ as __namedExportsOrder,J as default};