import{i as e}from"./preload-helper-CWn0lyrb.js";import{$t as t,A as n,At as r,B as i,Bt as a,Ct as o,Dt as s,E as c,Et as l,F as u,Gt as d,H as f,L as p,Mt as m,Nt as h,O as g,Ot as ee,P as te,Pt as ne,Qt as re,S as _,St as ie,T as v,Tt as ae,Yt as y,_t as b,at as x,bn as oe,bt as se,ct as S,d as ce,dt as C,en as le,et as w,ft as T,gt as E,it as D,jt as ue,k as O,kt as de,lt as k,m as fe,ot as A,pt as pe,rt as j,st as me,tn as M,tt as N,u as P,ut as he,vt as F,wt as ge,x as I,xt as L,yn as _e,yt as ve}from"./angular-platform-DYAp-6Bx.js";import{B as ye,C as be,D as xe,I as Se,O as Ce,R as we,S as Te,T as Ee,V as De,a as R,b as Oe,h as z,k as ke,m as Ae,p as B,s as V,w as H,x as je}from"./iframe-WpeV4w2E.js";import{a as Me,c as U,n as Ne,o as W,r as G,s as K,t as Pe}from"./primeng-fluid-n90TMH0Z.js";var Fe=e((()=>{})),Ie,Le=e((()=>{Ie=`
    .p-ink {
        display: block;
        position: absolute;
        background: dt('ripple.background');
        border-radius: 100%;
        transform: scale(0);
        pointer-events: none;
    }

    .p-ink-active {
        animation: ripple 0.4s linear;
    }

    @keyframes ripple {
        100% {
            opacity: 0;
            transform: scale(2.5);
        }
    }
`})),Re,ze,Be,Ve,He=e((()=>{P(),v(),z(),U(),Le(),V(),Re=`
    ${Ie}

    /* For PrimeNG */
    .p-ripple {
        overflow: hidden;
        position: relative;
    }

    .p-ripple-disabled .p-ink {
        display: none !important;
    }

    @keyframes ripple {
        100% {
            opacity: 0;
            transform: scale(2.5);
        }
    }
`,ze={root:`p-ink`},Be=(()=>{class RippleStyle extends R{name=`ripple`;style=Re;classes=ze;static ɵfac=(()=>{let e;return function RippleStyle_Factory(t){return(e||=L(RippleStyle))(t||RippleStyle)}})();static ɵprov=t({token:RippleStyle,factory:RippleStyle.ɵfac})}return RippleStyle})(),Ve=(()=>{class Ripple extends W{componentName=`Ripple`;_componentStyle=y(Be);animationListener;mouseDownListener;timeout;constructor(){super(),d(()=>{ce(this.platformId)&&(this.config.ripple()?(this.create(),this.mouseDownListener=this.renderer.listen(this.el.nativeElement,`mousedown`,this.onMouseDown.bind(this))):this.remove())})}onMouseDown(e){let t=this.getInk();if(!t||this.document.defaultView?.getComputedStyle(t,null).display===`none`)return;if(!this.$unstyled()&&H(t,`p-ink-active`),t.setAttribute(`data-p-ink-active`,`false`),!Te(t)&&!xe(t)){let e=Math.max(Oe(this.el.nativeElement),Ce(this.el.nativeElement));t.style.height=e+`px`,t.style.width=e+`px`}let n=ke(this.el.nativeElement),r=e.pageX-n.left+this.document.body.scrollTop-xe(t)/2,i=e.pageY-n.top+this.document.body.scrollLeft-Te(t)/2;this.renderer.setStyle(t,`top`,i+`px`),this.renderer.setStyle(t,`left`,r+`px`),!this.$unstyled()&&be(t,`p-ink-active`),t.setAttribute(`data-p-ink-active`,`true`),this.timeout=setTimeout(()=>{let e=this.getInk();e&&(!this.$unstyled()&&H(e,`p-ink-active`),e.setAttribute(`data-p-ink-active`,`false`))},401)}getInk(){let e=this.el.nativeElement.children;for(let t=0;t<e.length;t++)if(typeof e[t].className==`string`&&e[t].className.indexOf(`p-ink`)!==-1)return e[t];return null}resetInk(){let e=this.getInk();e&&(!this.$unstyled()&&H(e,`p-ink-active`),e.setAttribute(`data-p-ink-active`,`false`))}onAnimationEnd(e){this.timeout&&clearTimeout(this.timeout),!this.$unstyled()&&H(e.currentTarget,`p-ink-active`),e.currentTarget.setAttribute(`data-p-ink-active`,`false`)}create(){let e=this.renderer.createElement(`span`);this.renderer.addClass(e,`p-ink`),this.renderer.appendChild(this.el.nativeElement,e),this.renderer.setAttribute(e,`data-p-ink`,`true`),this.renderer.setAttribute(e,`data-p-ink-active`,`false`),this.renderer.setAttribute(e,`aria-hidden`,`true`),this.renderer.setAttribute(e,`role`,`presentation`),this.animationListener||=this.renderer.listen(e,`animationend`,this.onAnimationEnd.bind(this))}remove(){let e=this.getInk();e&&(this.mouseDownListener&&this.mouseDownListener(),this.animationListener&&this.animationListener(),this.mouseDownListener=null,this.animationListener=null,Ee(e))}onDestroy(){this.config&&this.config.ripple()&&this.remove()}static ɵfac=function Ripple_Factory(e){return new(e||Ripple)};static ɵdir=T({type:Ripple,selectors:[[``,`pRipple`,``]],hostAttrs:[1,`p-ripple`],features:[j([Be]),N]})}return Ripple})()})),Ue,We=e((()=>{Ue=`
    .p-button {
        display: inline-flex;
        cursor: pointer;
        user-select: none;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        position: relative;
        color: dt('button.primary.color');
        background: dt('button.primary.background');
        border: 1px solid dt('button.primary.border.color');
        padding: dt('button.padding.y') dt('button.padding.x');
        font-size: dt('button.font.size');
        font-weight: dt('button.label.font.weight');
        transition:
            background dt('button.transition.duration'),
            color dt('button.transition.duration'),
            border-color dt('button.transition.duration'),
            outline-color dt('button.transition.duration'),
            box-shadow dt('button.transition.duration');
        border-radius: dt('button.border.radius');
        outline-color: transparent;
        gap: dt('button.gap');
    }

    .p-button:disabled {
        cursor: default;
    }

    .p-button-icon-right {
        order: 1;
    }

    .p-button-icon-right:dir(rtl) {
        order: -1;
    }

    .p-button:not(.p-button-vertical) .p-button-icon:not(.p-button-icon-right):dir(rtl) {
        order: 1;
    }

    .p-button-icon-bottom {
        order: 2;
    }

    .p-button-icon-only {
        width: dt('button.icon.only.width');
        padding-inline-start: 0;
        padding-inline-end: 0;
        gap: 0;
    }

    .p-button-icon-only.p-button-rounded {
        border-radius: 50%;
        height: dt('button.icon.only.width');
    }

    .p-button-icon-only .p-button-label {
        visibility: hidden;
        width: 0;
    }

    .p-button-icon-only::after {
        content: "\xA0";
        visibility: hidden;
        width: 0;
    }

    .p-button-sm {
        font-size: dt('button.sm.font.size');
        padding: dt('button.sm.padding.y') dt('button.sm.padding.x');
    }

    .p-button-sm .p-button-icon {
        font-size: dt('button.sm.font.size');
    }

    .p-button-sm.p-button-icon-only {
        width: dt('button.sm.icon.only.width');
    }

    .p-button-sm.p-button-icon-only.p-button-rounded {
        height: dt('button.sm.icon.only.width');
    }

    .p-button-lg {
        font-size: dt('button.lg.font.size');
        padding: dt('button.lg.padding.y') dt('button.lg.padding.x');
    }

    .p-button-lg .p-button-icon {
        font-size: dt('button.lg.font.size');
    }

    .p-button-lg.p-button-icon-only {
        width: dt('button.lg.icon.only.width');
    }

    .p-button-lg.p-button-icon-only.p-button-rounded {
        height: dt('button.lg.icon.only.width');
    }

    .p-button-vertical {
        flex-direction: column;
    }

    .p-button-label {
        font-weight: dt('button.label.font.weight');
    }

    .p-button-fluid {
        width: 100%;
    }

    .p-button-fluid.p-button-icon-only {
        width: dt('button.icon.only.width');
    }

    .p-button:not(:disabled):hover {
        background: dt('button.primary.hover.background');
        border: 1px solid dt('button.primary.hover.border.color');
        color: dt('button.primary.hover.color');
    }

    .p-button:not(:disabled):active {
        background: dt('button.primary.active.background');
        border: 1px solid dt('button.primary.active.border.color');
        color: dt('button.primary.active.color');
    }

    .p-button:focus-visible {
        box-shadow: dt('button.primary.focus.ring.shadow');
        outline: dt('button.focus.ring.width') dt('button.focus.ring.style') dt('button.primary.focus.ring.color');
        outline-offset: dt('button.focus.ring.offset');
    }

    .p-button .p-badge {
        min-width: dt('button.badge.size');
        height: dt('button.badge.size');
        line-height: dt('button.badge.size');
    }

    .p-button-raised {
        box-shadow: dt('button.raised.shadow');
    }

    .p-button-rounded {
        border-radius: dt('button.rounded.border.radius');
    }

    .p-button-secondary {
        background: dt('button.secondary.background');
        border: 1px solid dt('button.secondary.border.color');
        color: dt('button.secondary.color');
    }

    .p-button-secondary:not(:disabled):hover {
        background: dt('button.secondary.hover.background');
        border: 1px solid dt('button.secondary.hover.border.color');
        color: dt('button.secondary.hover.color');
    }

    .p-button-secondary:not(:disabled):active {
        background: dt('button.secondary.active.background');
        border: 1px solid dt('button.secondary.active.border.color');
        color: dt('button.secondary.active.color');
    }

    .p-button-secondary:focus-visible {
        outline-color: dt('button.secondary.focus.ring.color');
        box-shadow: dt('button.secondary.focus.ring.shadow');
    }

    .p-button-success {
        background: dt('button.success.background');
        border: 1px solid dt('button.success.border.color');
        color: dt('button.success.color');
    }

    .p-button-success:not(:disabled):hover {
        background: dt('button.success.hover.background');
        border: 1px solid dt('button.success.hover.border.color');
        color: dt('button.success.hover.color');
    }

    .p-button-success:not(:disabled):active {
        background: dt('button.success.active.background');
        border: 1px solid dt('button.success.active.border.color');
        color: dt('button.success.active.color');
    }

    .p-button-success:focus-visible {
        outline-color: dt('button.success.focus.ring.color');
        box-shadow: dt('button.success.focus.ring.shadow');
    }

    .p-button-info {
        background: dt('button.info.background');
        border: 1px solid dt('button.info.border.color');
        color: dt('button.info.color');
    }

    .p-button-info:not(:disabled):hover {
        background: dt('button.info.hover.background');
        border: 1px solid dt('button.info.hover.border.color');
        color: dt('button.info.hover.color');
    }

    .p-button-info:not(:disabled):active {
        background: dt('button.info.active.background');
        border: 1px solid dt('button.info.active.border.color');
        color: dt('button.info.active.color');
    }

    .p-button-info:focus-visible {
        outline-color: dt('button.info.focus.ring.color');
        box-shadow: dt('button.info.focus.ring.shadow');
    }

    .p-button-warn {
        background: dt('button.warn.background');
        border: 1px solid dt('button.warn.border.color');
        color: dt('button.warn.color');
    }

    .p-button-warn:not(:disabled):hover {
        background: dt('button.warn.hover.background');
        border: 1px solid dt('button.warn.hover.border.color');
        color: dt('button.warn.hover.color');
    }

    .p-button-warn:not(:disabled):active {
        background: dt('button.warn.active.background');
        border: 1px solid dt('button.warn.active.border.color');
        color: dt('button.warn.active.color');
    }

    .p-button-warn:focus-visible {
        outline-color: dt('button.warn.focus.ring.color');
        box-shadow: dt('button.warn.focus.ring.shadow');
    }

    .p-button-help {
        background: dt('button.help.background');
        border: 1px solid dt('button.help.border.color');
        color: dt('button.help.color');
    }

    .p-button-help:not(:disabled):hover {
        background: dt('button.help.hover.background');
        border: 1px solid dt('button.help.hover.border.color');
        color: dt('button.help.hover.color');
    }

    .p-button-help:not(:disabled):active {
        background: dt('button.help.active.background');
        border: 1px solid dt('button.help.active.border.color');
        color: dt('button.help.active.color');
    }

    .p-button-help:focus-visible {
        outline-color: dt('button.help.focus.ring.color');
        box-shadow: dt('button.help.focus.ring.shadow');
    }

    .p-button-danger {
        background: dt('button.danger.background');
        border: 1px solid dt('button.danger.border.color');
        color: dt('button.danger.color');
    }

    .p-button-danger:not(:disabled):hover {
        background: dt('button.danger.hover.background');
        border: 1px solid dt('button.danger.hover.border.color');
        color: dt('button.danger.hover.color');
    }

    .p-button-danger:not(:disabled):active {
        background: dt('button.danger.active.background');
        border: 1px solid dt('button.danger.active.border.color');
        color: dt('button.danger.active.color');
    }

    .p-button-danger:focus-visible {
        outline-color: dt('button.danger.focus.ring.color');
        box-shadow: dt('button.danger.focus.ring.shadow');
    }

    .p-button-contrast {
        background: dt('button.contrast.background');
        border: 1px solid dt('button.contrast.border.color');
        color: dt('button.contrast.color');
    }

    .p-button-contrast:not(:disabled):hover {
        background: dt('button.contrast.hover.background');
        border: 1px solid dt('button.contrast.hover.border.color');
        color: dt('button.contrast.hover.color');
    }

    .p-button-contrast:not(:disabled):active {
        background: dt('button.contrast.active.background');
        border: 1px solid dt('button.contrast.active.border.color');
        color: dt('button.contrast.active.color');
    }

    .p-button-contrast:focus-visible {
        outline-color: dt('button.contrast.focus.ring.color');
        box-shadow: dt('button.contrast.focus.ring.shadow');
    }

    .p-button-outlined {
        background: transparent;
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined:not(:disabled):hover {
        background: dt('button.outlined.primary.hover.background');
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined:not(:disabled):active {
        background: dt('button.outlined.primary.active.background');
        border-color: dt('button.outlined.primary.border.color');
        color: dt('button.outlined.primary.color');
    }

    .p-button-outlined.p-button-secondary {
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-secondary:not(:disabled):hover {
        background: dt('button.outlined.secondary.hover.background');
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-secondary:not(:disabled):active {
        background: dt('button.outlined.secondary.active.background');
        border-color: dt('button.outlined.secondary.border.color');
        color: dt('button.outlined.secondary.color');
    }

    .p-button-outlined.p-button-success {
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-success:not(:disabled):hover {
        background: dt('button.outlined.success.hover.background');
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-success:not(:disabled):active {
        background: dt('button.outlined.success.active.background');
        border-color: dt('button.outlined.success.border.color');
        color: dt('button.outlined.success.color');
    }

    .p-button-outlined.p-button-info {
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-info:not(:disabled):hover {
        background: dt('button.outlined.info.hover.background');
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-info:not(:disabled):active {
        background: dt('button.outlined.info.active.background');
        border-color: dt('button.outlined.info.border.color');
        color: dt('button.outlined.info.color');
    }

    .p-button-outlined.p-button-warn {
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-warn:not(:disabled):hover {
        background: dt('button.outlined.warn.hover.background');
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-warn:not(:disabled):active {
        background: dt('button.outlined.warn.active.background');
        border-color: dt('button.outlined.warn.border.color');
        color: dt('button.outlined.warn.color');
    }

    .p-button-outlined.p-button-help {
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-help:not(:disabled):hover {
        background: dt('button.outlined.help.hover.background');
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-help:not(:disabled):active {
        background: dt('button.outlined.help.active.background');
        border-color: dt('button.outlined.help.border.color');
        color: dt('button.outlined.help.color');
    }

    .p-button-outlined.p-button-danger {
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-danger:not(:disabled):hover {
        background: dt('button.outlined.danger.hover.background');
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-danger:not(:disabled):active {
        background: dt('button.outlined.danger.active.background');
        border-color: dt('button.outlined.danger.border.color');
        color: dt('button.outlined.danger.color');
    }

    .p-button-outlined.p-button-contrast {
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-contrast:not(:disabled):hover {
        background: dt('button.outlined.contrast.hover.background');
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-contrast:not(:disabled):active {
        background: dt('button.outlined.contrast.active.background');
        border-color: dt('button.outlined.contrast.border.color');
        color: dt('button.outlined.contrast.color');
    }

    .p-button-outlined.p-button-plain {
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-outlined.p-button-plain:not(:disabled):hover {
        background: dt('button.outlined.plain.hover.background');
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-outlined.p-button-plain:not(:disabled):active {
        background: dt('button.outlined.plain.active.background');
        border-color: dt('button.outlined.plain.border.color');
        color: dt('button.outlined.plain.color');
    }

    .p-button-text {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text:not(:disabled):hover {
        background: dt('button.text.primary.hover.background');
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text:not(:disabled):active {
        background: dt('button.text.primary.active.background');
        border-color: transparent;
        color: dt('button.text.primary.color');
    }

    .p-button-text.p-button-secondary {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-secondary:not(:disabled):hover {
        background: dt('button.text.secondary.hover.background');
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-secondary:not(:disabled):active {
        background: dt('button.text.secondary.active.background');
        border-color: transparent;
        color: dt('button.text.secondary.color');
    }

    .p-button-text.p-button-success {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-success:not(:disabled):hover {
        background: dt('button.text.success.hover.background');
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-success:not(:disabled):active {
        background: dt('button.text.success.active.background');
        border-color: transparent;
        color: dt('button.text.success.color');
    }

    .p-button-text.p-button-info {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-info:not(:disabled):hover {
        background: dt('button.text.info.hover.background');
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-info:not(:disabled):active {
        background: dt('button.text.info.active.background');
        border-color: transparent;
        color: dt('button.text.info.color');
    }

    .p-button-text.p-button-warn {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-warn:not(:disabled):hover {
        background: dt('button.text.warn.hover.background');
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-warn:not(:disabled):active {
        background: dt('button.text.warn.active.background');
        border-color: transparent;
        color: dt('button.text.warn.color');
    }

    .p-button-text.p-button-help {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-help:not(:disabled):hover {
        background: dt('button.text.help.hover.background');
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-help:not(:disabled):active {
        background: dt('button.text.help.active.background');
        border-color: transparent;
        color: dt('button.text.help.color');
    }

    .p-button-text.p-button-danger {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-danger:not(:disabled):hover {
        background: dt('button.text.danger.hover.background');
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-danger:not(:disabled):active {
        background: dt('button.text.danger.active.background');
        border-color: transparent;
        color: dt('button.text.danger.color');
    }

    .p-button-text.p-button-contrast {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-contrast:not(:disabled):hover {
        background: dt('button.text.contrast.hover.background');
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-contrast:not(:disabled):active {
        background: dt('button.text.contrast.active.background');
        border-color: transparent;
        color: dt('button.text.contrast.color');
    }

    .p-button-text.p-button-plain {
        background: transparent;
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-text.p-button-plain:not(:disabled):hover {
        background: dt('button.text.plain.hover.background');
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-text.p-button-plain:not(:disabled):active {
        background: dt('button.text.plain.active.background');
        border-color: transparent;
        color: dt('button.text.plain.color');
    }

    .p-button-link {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.color');
    }

    .p-button-link:not(:disabled):hover {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.hover.color');
    }

    .p-button-link:not(:disabled):hover .p-button-label {
        text-decoration: underline;
    }

    .p-button-link:not(:disabled):active {
        background: transparent;
        border-color: transparent;
        color: dt('button.link.active.color');
    }
`})),Ge,Ke=e((()=>{v(),De(),Ge=(()=>{class CoreIcon{_iconSignal=re(null);get _icon(){return this._iconSignal()}set _icon(e){this._iconSignal.set(e)}size=c(void 0);color=c(void 0);styleClass=c(void 0);spin=c(void 0);iconNodes=n(()=>this._iconSignal()?.nodes??[]);computedSize=n(()=>this.size()??20);computedClass=n(()=>{let e=this._iconSignal();return ye(`p-icon`,e?.name&&`p-icon-${e.name}`,this.spin()&&`p-icon-spin`,this.styleClass())});get hostWidth(){return this.computedSize()}get hostHeight(){return this.computedSize()}get hostViewBox(){return this._iconSignal()?.svg?.viewBox}get hostFill(){return this._iconSignal()?.svg?.fill}get hostXmlns(){return this._iconSignal()?.svg?.xmlns}hostAriaHidden=`true`;get hostClass(){return this.computedClass()}get hostColor(){return this.color()||null}get hostIconSize(){return this.size()?`${this.size()}px`:null}static ɵfac=function CoreIcon_Factory(e){return new(e||CoreIcon)};static ɵdir=T({type:CoreIcon,hostVars:12,hostBindings:function CoreIcon_HostBindings(e,t){e&2&&(x(`width`,t.hostWidth)(`height`,t.hostHeight)(`viewBox`,t.hostViewBox)(`fill`,t.hostFill)(`xmlns`,t.hostXmlns)(`aria-hidden`,t.hostAriaHidden),A(t.hostClass),ue(`color`,t.hostColor)(`--px-icon-size`,t.hostIconSize))},inputs:{size:[1,`size`],color:[1,`color`],styleClass:[1,`styleClass`],spin:[1,`spin`]}})}return CoreIcon})()})),qe,Je=e((()=>{qe={name:`spinner`,meta:{tags:[`spinner`,`loading`,`process`,`wait`,`buffering`]},svg:{xmlns:`http://www.w3.org/2000/svg`,width:20,height:20,viewBox:`0 0 20 20`,fill:`none`},nodes:[[`path`,{d:`M1 10C1 5.02579 5.02579 1 10 1C12.3905 1 14.562 1.9393 16.1738 3.45312C16.4756 3.73669 16.4905 4.21178 16.207 4.51367C15.9235 4.81558 15.4484 4.83039 15.1465 4.54688C13.7983 3.2807 11.9895 2.5 10 2.5C5.85421 2.5 2.5 5.85421 2.5 10C2.5 14.1458 5.85421 17.5 10 17.5C14.1458 17.5 17.5 14.1458 17.5 10C17.5 9.58579 17.8358 9.25 18.25 9.25C18.6642 9.25 19 9.58579 19 10C19 14.9742 14.9742 19 10 19C5.02579 19 1 14.9742 1 10Z`,fill:`currentColor`,key:`p4wko0`}]]}}));function Spinner_For_1_Case_0_Template(e,t){if(e&1&&(M(),E(0,`path`)),e&2){let e=o().$implicit;x(`d`,e[1].d)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`fill-rule`,e[1].fillRule)(`clip-rule`,e[1].clipRule)(`stroke`,e[1].stroke)(`stroke-width`,e[1].strokeWidth)(`stroke-opacity`,e[1].strokeOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_1_Template(e,t){if(e&1&&(M(),E(0,`circle`)),e&2){let e=o().$implicit;x(`cx`,e[1].cx)(`cy`,e[1].cy)(`r`,e[1].r)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_2_Template(e,t){if(e&1&&(M(),E(0,`rect`)),e&2){let e=o().$implicit;x(`x`,e[1].x)(`y`,e[1].y)(`width`,e[1].width)(`height`,e[1].height)(`rx`,e[1].rx)(`ry`,e[1].ry)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_3_Template(e,t){if(e&1&&(M(),E(0,`line`)),e&2){let e=o().$implicit;x(`x1`,e[1].x1)(`y1`,e[1].y1)(`x2`,e[1].x2)(`y2`,e[1].y2)(`stroke`,e[1].stroke)(`stroke-opacity`,e[1].strokeOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_4_Template(e,t){if(e&1&&(M(),E(0,`polyline`)),e&2){let e=o().$implicit;x(`points`,e[1].points)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_5_Template(e,t){if(e&1&&(M(),E(0,`polygon`)),e&2){let e=o().$implicit;x(`points`,e[1].points)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Case_6_Template(e,t){if(e&1&&(M(),E(0,`ellipse`)),e&2){let e=o().$implicit;x(`cx`,e[1].cx)(`cy`,e[1].cy)(`rx`,e[1].rx)(`ry`,e[1].ry)(`fill`,e[1].fill)(`fill-opacity`,e[1].fillOpacity)(`opacity`,e[1].opacity)}}function Spinner_For_1_Template(e,t){if(e&1&&k(0,Spinner_For_1_Case_0_Template,1,9,`:svg:path`)(1,Spinner_For_1_Case_1_Template,1,6,`:svg:circle`)(2,Spinner_For_1_Case_2_Template,1,9,`:svg:rect`)(3,Spinner_For_1_Case_3_Template,1,7,`:svg:line`)(4,Spinner_For_1_Case_4_Template,1,4,`:svg:polyline`)(5,Spinner_For_1_Case_5_Template,1,4,`:svg:polygon`)(6,Spinner_For_1_Case_6_Template,1,7,`:svg:ellipse`),e&2){let e,n=t.$implicit;S((e=n[0])===`path`?0:e===`circle`?1:e===`rect`?2:e===`line`?3:e===`polyline`?4:e===`polygon`?5:e===`ellipse`?6:-1)}}var _forTrack0,Ye,Xe=e((()=>{v(),Ke(),Je(),_forTrack0=(e,t)=>t[1].key||e,Ye=(()=>{class Spinner extends Ge{constructor(){super(),this._icon=qe}static ɵfac=function Spinner_Factory(e){return new(e||Spinner)};static ɵcmp=C({type:Spinner,selectors:[[`svg`,`data-p-icon`,`spinner`]],features:[N],decls:2,vars:0,template:function Spinner_Template(e,t){e&1&&de(0,Spinner_For_1_Template,7,1,null,null,_forTrack0),e&2&&ee(t.iconNodes())},encapsulation:2,changeDetection:1})}return Spinner})()})),Ze,Qe=e((()=>{z(),Ze=(()=>{class DomHandler{static zindex=1e3;static calculatedScrollbarWidth=null;static calculatedScrollbarHeight=null;static browser;static addClass(e,t){e&&t&&(e.classList?e.classList.add(t):e.className+=` `+t)}static addMultipleClasses(e,t){if(e&&t)if(e.classList){let n=t.trim().split(` `);for(let t=0;t<n.length;t++)e.classList.add(n[t])}else{let n=t.split(` `);for(let t=0;t<n.length;t++)e.className+=` `+n[t]}}static removeClass(e,t){e&&t&&(e.classList?e.classList.remove(t):e.className=e.className.replace(RegExp(`(^|\\b)`+t.split(` `).join(`|`)+`(\\b|$)`,`gi`),` `))}static removeMultipleClasses(e,t){e&&t&&[t].flat().filter(Boolean).forEach(t=>t.split(` `).forEach(t=>this.removeClass(e,t)))}static hasClass(e,t){return e&&t?e.classList?e.classList.contains(t):RegExp(`(^| )`+t+`( |$)`,`gi`).test(e.className):!1}static siblings(e){return Array.prototype.filter.call(e.parentNode.children,function(t){return t!==e})}static find(e,t){return Array.from(e.querySelectorAll(t))}static findSingle(e,t){return this.isElement(e)?e.querySelector(t):null}static index(e){let t=e.parentNode.childNodes,n=0;for(var r=0;r<t.length;r++){if(t[r]==e)return n;t[r].nodeType==1&&n++}return-1}static indexWithinGroup(e,t){let n=e.parentNode?e.parentNode.childNodes:[],r=0;for(var i=0;i<n.length;i++){if(n[i]==e)return r;n[i].attributes&&n[i].attributes[t]&&n[i].nodeType==1&&r++}return-1}static appendOverlay(e,t,n=`self`){n!==`self`&&e&&t&&this.appendChild(e,t)}static alignOverlay(e,t,n=`self`,r=!0){e&&t&&(r&&(e.style.minWidth=`${DomHandler.getOuterWidth(t)}px`),n===`self`?this.relativePosition(e,t):this.absolutePosition(e,t))}static relativePosition(e,t,n=!0){let getClosestRelativeElement=e=>{if(e)return getComputedStyle(e).getPropertyValue(`position`)===`relative`?e:getClosestRelativeElement(e.parentElement)},r=e.offsetParent?{width:e.offsetWidth,height:e.offsetHeight}:this.getHiddenElementDimensions(e),i=t.offsetHeight,a=t.getBoundingClientRect(),o=this.getWindowScrollTop(),s=this.getWindowScrollLeft(),c=this.getViewport(),l=getClosestRelativeElement(e)?.getBoundingClientRect()||{top:-1*o,left:-1*s},u,d,f=`top`;a.top+i+r.height>c.height?(u=a.top-l.top-r.height,f=`bottom`,a.top+u<0&&(u=-1*a.top)):(u=i+a.top-l.top,f=`top`);let p=a.left+r.width-c.width,m=a.left-l.left;if(d=r.width>c.width?(a.left-l.left)*-1:p>0?m-p:a.left-l.left,e.style.top=u+`px`,e.style.left=d+`px`,e.style.transformOrigin=f,n){let t=je(/-anchor-gutter$/)?.value;e.style.marginTop=f===`bottom`?`calc(${t??`2px`} * -1)`:t??``}}static absolutePosition(e,t,n=!0){let r=e.offsetParent?{width:e.offsetWidth,height:e.offsetHeight}:this.getHiddenElementDimensions(e),i=r.height,a=r.width,o=t.offsetHeight,s=t.offsetWidth,c=t.getBoundingClientRect(),l=this.getWindowScrollTop(),u=this.getWindowScrollLeft(),d=this.getViewport(),f,p;c.top+o+i>d.height?(f=c.top+l-i,e.style.transformOrigin=`bottom`,f<0&&(f=l)):(f=o+c.top+l,e.style.transformOrigin=`top`),p=c.left+a>d.width?Math.max(0,c.left+u+s-a):c.left+u,e.style.top=f+`px`,e.style.left=p+`px`,n&&(e.style.marginTop=origin===`bottom`?`calc(var(--p-anchor-gutter) * -1)`:`calc(var(--p-anchor-gutter))`)}static getParents(e,t=[]){return e.parentNode===null?t:this.getParents(e.parentNode,t.concat([e.parentNode]))}static getScrollableParents(e){let t=[];if(e){let n=this.getParents(e),r=/(auto|scroll)/,overflowCheck=e=>{let t=window.getComputedStyle(e,null);return r.test(t.getPropertyValue(`overflow`))||r.test(t.getPropertyValue(`overflowX`))||r.test(t.getPropertyValue(`overflowY`))};for(let e of n){let n=e.nodeType===1&&e.dataset.scrollselectors;if(n){let r=n.split(`,`);for(let n of r){let r=this.findSingle(e,n);r&&overflowCheck(r)&&t.push(r)}}e.nodeType!==9&&overflowCheck(e)&&t.push(e)}}return t}static getHiddenElementOuterHeight(e){e.style.visibility=`hidden`,e.style.display=`block`;let t=e.offsetHeight;return e.style.display=`none`,e.style.visibility=`visible`,t}static getHiddenElementOuterWidth(e){e.style.visibility=`hidden`,e.style.display=`block`;let t=e.offsetWidth;return e.style.display=`none`,e.style.visibility=`visible`,t}static getHiddenElementDimensions(e){let t={};return e.style.visibility=`hidden`,e.style.display=`block`,t.width=e.offsetWidth,t.height=e.offsetHeight,e.style.display=`none`,e.style.visibility=`visible`,t}static scrollInView(e,t){let n=getComputedStyle(e).getPropertyValue(`borderTopWidth`),r=n?parseFloat(n):0,i=getComputedStyle(e).getPropertyValue(`paddingTop`),a=i?parseFloat(i):0,o=e.getBoundingClientRect(),s=t.getBoundingClientRect().top+document.body.scrollTop-(o.top+document.body.scrollTop)-r-a,c=e.scrollTop,l=e.clientHeight,u=this.getOuterHeight(t);s<0?e.scrollTop=c+s:s+u>l&&(e.scrollTop=c+s-l+u)}static fadeIn(e,t){e.style.opacity=0;let n=+new Date,r=0,tick=function(){r=+e.style.opacity.replace(`,`,`.`)+(new Date().getTime()-n)/t,e.style.opacity=r,n=+new Date,+r<1&&(window.requestAnimationFrame?window.requestAnimationFrame(tick):setTimeout(tick,16))};tick()}static fadeOut(e,t){var n=1,r=50,i=r/t;let a=setInterval(()=>{n-=i,n<=0&&(n=0,clearInterval(a)),e.style.opacity=n},r)}static getWindowScrollTop(){let e=document.documentElement;return(window.pageYOffset||e.scrollTop)-(e.clientTop||0)}static getWindowScrollLeft(){let e=document.documentElement;return(window.pageXOffset||e.scrollLeft)-(e.clientLeft||0)}static matches(e,t){var n=Element.prototype;return(n.matches||n.webkitMatchesSelector||n.mozMatchesSelector||n.msMatchesSelector||function(e){return[].indexOf.call(document.querySelectorAll(e),this)!==-1}).call(e,t)}static getOuterWidth(e,t){let n=e.offsetWidth;if(t){let t=getComputedStyle(e);n+=parseFloat(t.marginLeft)+parseFloat(t.marginRight)}return n}static getHorizontalPadding(e){let t=getComputedStyle(e);return parseFloat(t.paddingLeft)+parseFloat(t.paddingRight)}static getHorizontalMargin(e){let t=getComputedStyle(e);return parseFloat(t.marginLeft)+parseFloat(t.marginRight)}static innerWidth(e){let t=e.offsetWidth,n=getComputedStyle(e);return t+=parseFloat(n.paddingLeft)+parseFloat(n.paddingRight),t}static width(e){let t=e.offsetWidth,n=getComputedStyle(e);return t-=parseFloat(n.paddingLeft)+parseFloat(n.paddingRight),t}static getInnerHeight(e){let t=e.offsetHeight,n=getComputedStyle(e);return t+=parseFloat(n.paddingTop)+parseFloat(n.paddingBottom),t}static getOuterHeight(e,t){let n=e.offsetHeight;if(t){let t=getComputedStyle(e);n+=parseFloat(t.marginTop)+parseFloat(t.marginBottom)}return n}static getHeight(e){let t=e.offsetHeight,n=getComputedStyle(e);return t-=parseFloat(n.paddingTop)+parseFloat(n.paddingBottom)+parseFloat(n.borderTopWidth)+parseFloat(n.borderBottomWidth),t}static getWidth(e){let t=e.offsetWidth,n=getComputedStyle(e);return t-=parseFloat(n.paddingLeft)+parseFloat(n.paddingRight)+parseFloat(n.borderLeftWidth)+parseFloat(n.borderRightWidth),t}static getViewport(){let e=window,t=document,n=t.documentElement,r=t.getElementsByTagName(`body`)[0];return{width:e.innerWidth||n.clientWidth||r.clientWidth,height:e.innerHeight||n.clientHeight||r.clientHeight}}static getOffset(e){var t=e.getBoundingClientRect();return{top:t.top+(window.pageYOffset||document.documentElement.scrollTop||document.body.scrollTop||0),left:t.left+(window.pageXOffset||document.documentElement.scrollLeft||document.body.scrollLeft||0)}}static replaceElementWith(e,t){let n=e.parentNode;if(!n)throw`Can't replace element`;return n.replaceChild(t,e)}static getUserAgent(){if(navigator&&this.isClient())return navigator.userAgent}static isIE(){var e=window.navigator.userAgent;return e.indexOf(`MSIE `)>0?!0:e.indexOf(`Trident/`)>0?(e.indexOf(`rv:`),!0):e.indexOf(`Edge/`)>0}static isIOS(){return/iPad|iPhone|iPod/.test(navigator.userAgent)&&!window.MSStream}static isAndroid(){return/(android)/i.test(navigator.userAgent)}static isTouchDevice(){return`ontouchstart`in window||navigator.maxTouchPoints>0}static appendChild(e,t){if(this.isElement(t))t.appendChild(e);else if(t&&t.el&&t.el.nativeElement)t.el.nativeElement.appendChild(e);else throw`Cannot append `+t+` to `+e}static removeChild(e,t){if(this.isElement(t))t.removeChild(e);else if(t.el&&t.el.nativeElement)t.el.nativeElement.removeChild(e);else throw`Cannot remove `+e+` from `+t}static removeElement(e){`remove`in Element.prototype?e.remove():e.parentNode?.removeChild(e)}static isElement(e){return typeof HTMLElement==`object`?e instanceof HTMLElement:e&&typeof e==`object`&&!!e&&e.nodeType===1&&typeof e.nodeName==`string`}static calculateScrollbarWidth(e){if(e){let t=getComputedStyle(e);return e.offsetWidth-e.clientWidth-parseFloat(t.borderLeftWidth)-parseFloat(t.borderRightWidth)}else{if(this.calculatedScrollbarWidth!==null)return this.calculatedScrollbarWidth;let e=document.createElement(`div`);e.className=`p-scrollbar-measure`,document.body.appendChild(e);let t=e.offsetWidth-e.clientWidth;return document.body.removeChild(e),this.calculatedScrollbarWidth=t,t}}static calculateScrollbarHeight(){if(this.calculatedScrollbarHeight!==null)return this.calculatedScrollbarHeight;let e=document.createElement(`div`);e.className=`p-scrollbar-measure`,document.body.appendChild(e);let t=e.offsetHeight-e.clientHeight;return document.body.removeChild(e),this.calculatedScrollbarWidth=t,t}static invokeElementMethod(e,t,n){e[t].apply(e,n)}static clearSelection(){if(window.getSelection&&window.getSelection())window.getSelection()?.empty?window.getSelection()?.empty():window.getSelection()?.removeAllRanges&&(window.getSelection()?.rangeCount||0)>0&&(window.getSelection()?.getRangeAt(0)?.getClientRects()?.length||0)>0&&window.getSelection()?.removeAllRanges();else if(document.selection&&document.selection.empty)try{document.selection.empty()}catch{}}static getBrowser(){if(!this.browser){let e=this.resolveUserAgent();this.browser={},e.browser&&(this.browser[e.browser]=!0,this.browser.version=e.version),this.browser.chrome?this.browser.webkit=!0:this.browser.webkit&&(this.browser.safari=!0)}return this.browser}static resolveUserAgent(){let e=navigator.userAgent.toLowerCase(),t=/(chrome)[ \/]([\w.]+)/.exec(e)||/(webkit)[ \/]([\w.]+)/.exec(e)||/(opera)(?:.*version|)[ \/]([\w.]+)/.exec(e)||/(msie) ([\w.]+)/.exec(e)||e.indexOf(`compatible`)<0&&/(mozilla)(?:.*? rv:([\w.]+)|)/.exec(e)||[];return{browser:t[1]||``,version:t[2]||`0`}}static isInteger(e){return Number.isInteger?Number.isInteger(e):typeof e==`number`&&isFinite(e)&&Math.floor(e)===e}static isHidden(e){return!e||e.offsetParent===null}static isVisible(e){return e&&e.offsetParent!=null}static isExist(e){return e!=null&&e.nodeName&&e.parentNode}static focus(e,t){e&&document.activeElement!==e&&e.focus(t)}static getFocusableSelectorString(e=``){return`button:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        [href][clientHeight][clientWidth]:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        input:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        select:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        textarea:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        [tabIndex]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        [contenteditable]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        .p-inputtext:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e},
        .p-button:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${e}`}static getFocusableElements(e,t=``){let n=this.find(e,this.getFocusableSelectorString(t)),r=[];for(let e of n){let t=getComputedStyle(e);this.isVisible(e)&&t.display!=`none`&&t.visibility!=`hidden`&&r.push(e)}return r}static getFocusableElement(e,t=``){let n=this.findSingle(e,this.getFocusableSelectorString(t));if(n){let e=getComputedStyle(n);if(this.isVisible(n)&&e.display!=`none`&&e.visibility!=`hidden`)return n}return null}static getFirstFocusableElement(e,t=``){let n=this.getFocusableElements(e,t);return n.length>0?n[0]:null}static getLastFocusableElement(e,t){let n=this.getFocusableElements(e,t);return n.length>0?n[n.length-1]:null}static getNextFocusableElement(e,t=!1){let n=DomHandler.getFocusableElements(e),r=0;if(n&&n.length>0){let e=n.indexOf(n[0].ownerDocument.activeElement);t?r=e==-1||e===0?n.length-1:e-1:e!=-1&&e!==n.length-1&&(r=e+1)}return n[r]}static generateZIndex(){return this.zindex=this.zindex||999,++this.zindex}static getSelection(){return window.getSelection?window.getSelection()?.toString():document.getSelection?document.getSelection()?.toString():document.selection?document.selection.createRange().text:null}static getTargetElement(e,t){if(!e)return null;switch(e){case`document`:return document;case`window`:return window;case`@next`:return t?.nextElementSibling;case`@prev`:return t?.previousElementSibling;case`@parent`:return t?.parentElement;case`@grandparent`:return t?.parentElement?.parentElement;default:let n=typeof e;if(n===`string`)return document.querySelector(e);if(n===`object`&&e.hasOwnProperty(`nativeElement`))return this.isExist(e.nativeElement)?e.nativeElement:void 0;let isFunction=e=>!!(e&&e.constructor&&e.call&&e.apply),r=isFunction(e)?e():e;return r&&r.nodeType===9||this.isExist(r)?r:null}}static isClient(){return!!(typeof window<`u`&&window.document&&window.document.createElement)}static getAttribute(e,t){if(e){let n=e.getAttribute(t);return isNaN(n)?n===`true`||n===`false`?n===`true`:n:+n}}static calculateBodyScrollbarWidth(){return window.innerWidth-document.documentElement.offsetWidth}static blockBodyScroll(e=`p-overflow-hidden`){document.body.style.setProperty(`--px-scrollbar-width`,this.calculateBodyScrollbarWidth()+`px`),this.addClass(document.body,e)}static unblockBodyScroll(e=`p-overflow-hidden`){document.body.style.removeProperty(`--px-scrollbar-width`),this.removeClass(document.body,e)}static createElement(e,t={},...n){if(e){let r=document.createElement(e);return this.setAttributes(r,t),r.append(...n),r}}static setAttribute(e,t=``,n){this.isElement(e)&&n!=null&&e.setAttribute(t,n)}static setAttributes(e,t={}){if(this.isElement(e)){let computedStyles=(t,n)=>{let r=e?.$attrs?.[t]?[e?.$attrs?.[t]]:[];return[n].flat().reduce((e,n)=>{if(n!=null){let r=typeof n;if(r===`string`||r===`number`)e.push(n);else if(r===`object`){let r=Array.isArray(n)?computedStyles(t,n):Object.entries(n).map(([e,n])=>t===`style`&&(n||n===0)?`${e.replace(/([a-z])([A-Z])/g,`$1-$2`).toLowerCase()}:${n}`:n?e:void 0);e=r.length?e.concat(r.filter(e=>!!e)):e}}return e},r)};Object.entries(t).forEach(([t,n])=>{if(n!=null){let r=t.match(/^on(.+)/);r?e.addEventListener(r[1].toLowerCase(),n):t===`pBind`?this.setAttributes(e,n):(n=t===`class`?[...new Set(computedStyles(`class`,n))].join(` `).trim():t===`style`?computedStyles(`style`,n).join(`;`).trim():n,(e.$attrs=e.$attrs||{})&&(e.$attrs[t]=n),e.setAttribute(t,n))}})}}static isFocusableElement(e,t=``){return this.isElement(e)?e.matches(`button:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                [href][clientHeight][clientWidth]:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                input:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                select:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                textarea:not([tabindex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                [tabIndex]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t},
                [contenteditable]:not([tabIndex = "-1"]):not([disabled]):not([style*="display:none"]):not([hidden])${t}`):!1}}return DomHandler})()})),$e,et=e((()=>{P(),v(),U(),Qe(),$e=(()=>{class AutoFocus extends W{autofocus=c(!1,{alias:`pAutoFocus`,transform:I});focused=!1;host=y(p);onAfterContentChecked(){this.autofocus()===!1?this.host.nativeElement.removeAttribute(`autofocus`):this.host.nativeElement.setAttribute(`autofocus`,!0),this.focused||this.autoFocus()}onAfterViewChecked(){this.focused||this.autoFocus()}autoFocus(){ce(this.platformId)&&this.autofocus()&&setTimeout(()=>{let e=Ze.getFocusableElements(this.host?.nativeElement);e.length===0&&this.host.nativeElement.focus(),e.length>0&&e[0].focus(),this.focused=!0})}static ɵfac=(()=>{let e;return function AutoFocus_Factory(t){return(e||=L(AutoFocus))(t||AutoFocus)}})();static ɵdir=T({type:AutoFocus,selectors:[[``,`pAutoFocus`,``]],inputs:{autofocus:[1,`pAutoFocus`,`autofocus`]},features:[N]})}return AutoFocus})()})),tt,nt=e((()=>{tt=`
    .p-badge {
        display: inline-flex;
        border-radius: dt('badge.border.radius');
        align-items: center;
        justify-content: center;
        padding: dt('badge.padding');
        background: dt('badge.primary.background');
        color: dt('badge.primary.color');
        font-size: dt('badge.font.size');
        font-weight: dt('badge.font.weight');
        min-width: dt('badge.min.width');
        height: dt('badge.height');
    }

    .p-badge-dot {
        width: dt('badge.dot.size');
        min-width: dt('badge.dot.size');
        height: dt('badge.dot.size');
        border-radius: 50%;
        padding: 0;
    }

    .p-badge-circle {
        padding: 0;
        border-radius: 50%;
    }

    .p-badge-secondary {
        background: dt('badge.secondary.background');
        color: dt('badge.secondary.color');
    }

    .p-badge-success {
        background: dt('badge.success.background');
        color: dt('badge.success.color');
    }

    .p-badge-info {
        background: dt('badge.info.background');
        color: dt('badge.info.color');
    }

    .p-badge-warn {
        background: dt('badge.warn.background');
        color: dt('badge.warn.color');
    }

    .p-badge-danger {
        background: dt('badge.danger.background');
        color: dt('badge.danger.color');
    }

    .p-badge-contrast {
        background: dt('badge.contrast.background');
        color: dt('badge.contrast.color');
    }

    .p-badge-sm {
        font-size: dt('badge.sm.font.size');
        min-width: dt('badge.sm.min.width');
        height: dt('badge.sm.height');
    }

    .p-badge-lg {
        font-size: dt('badge.lg.font.size');
        min-width: dt('badge.lg.min.width');
        height: dt('badge.lg.height');
    }

    .p-badge-xl {
        font-size: dt('badge.xl.font.size');
        min-width: dt('badge.xl.min.width');
        height: dt('badge.xl.height');
    }
`})),rt,it,at,ot,q,st,ct=e((()=>{v(),Ae(),U(),Me(),nt(),z(),V(),rt=`
    ${tt}
`,it={root:({instance:e})=>{let t=e.value(),n=e.size(),r=e.badgeSize(),i=e.severity();return[`p-badge p-component`,{"p-badge-circle":Se(t)&&String(t).length===1,"p-badge-dot":we(t),"p-badge-sm":n===`small`||r===`small`,"p-badge-lg":n===`large`||r===`large`,"p-badge-xl":n===`xlarge`||r===`xlarge`,"p-badge-info":i===`info`,"p-badge-success":i===`success`,"p-badge-warn":i===`warn`,"p-badge-danger":i===`danger`,"p-badge-secondary":i===`secondary`,"p-badge-contrast":i===`contrast`}]}},at=(()=>{class BadgeStyle extends R{name=`badge`;style=rt;classes=it;static ɵfac=(()=>{let e;return function BadgeStyle_Factory(t){return(e||=L(BadgeStyle))(t||BadgeStyle)}})();static ɵprov=t({token:BadgeStyle,factory:BadgeStyle.ɵfac})}return BadgeStyle})(),ot=new a(`BADGE_INSTANCE`),q=(()=>{class Badge extends W{componentName=`Badge`;$pcBadge=y(ot,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=y(G,{self:!0});onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms([`host`,`root`]))}badgeSize=c();size=c();severity=c();value=c();badgeDisabled=c(!1,{transform:I});_componentStyle=y(at);displayStyle=n(()=>this.badgeDisabled()?`none`:null);dataP=n(()=>{let e=this.value(),t=this.severity(),n=this.size();return this.cn({circle:e!=null&&String(e).length===1,empty:e==null,disabled:this.badgeDisabled(),[t]:t,[n]:n})});static ɵfac=(()=>{let e;return function Badge_Factory(t){return(e||=L(Badge))(t||Badge)}})();static ɵcmp=C({type:Badge,selectors:[[`p-badge`]],hostVars:5,hostBindings:function Badge_HostBindings(e,t){e&2&&(x(`data-p`,t.dataP()),A(t.cx(`root`)),ue(`display`,t.displayStyle()))},inputs:{badgeSize:[1,`badgeSize`],size:[1,`size`],severity:[1,`severity`],value:[1,`value`],badgeDisabled:[1,`badgeDisabled`]},features:[j([at,{provide:ot,useExisting:Badge},{provide:K,useExisting:Badge}]),w([G]),N],decls:1,vars:1,template:function Badge_Template(e,t){e&1&&h(0),e&2&&ne(t.value())},dependencies:[B],encapsulation:2})}return Badge})(),st=(()=>{class BadgeModule{static ɵfac=function BadgeModule_Factory(e){return new(e||BadgeModule)};static ɵmod=pe({type:BadgeModule,imports:[q,B],exports:[q,B]});static ɵinj=le({imports:[q,B,B]})}return BadgeModule})()}));function Button_ng_container_2_Template(e,t){e&1&&F(0)}function Button_Conditional_3_Conditional_0_Conditional_0_Template(e,t){if(e&1&&b(0,`span`,5),e&2){let e=o(3);A(e.cn(e.cx(`loadingIcon`),`pi-spin`,e.$loadingIcon())),l(`pBind`,e.ptm(`loadingIcon`)),x(`aria-hidden`,!0)}}function Button_Conditional_3_Conditional_0_Conditional_1_Template(e,t){if(e&1&&(M(),b(0,`svg`,6)),e&2){let e=o(3);A(e.cn(e.cx(`loadingIcon`),e.cx(`spinnerIcon`))),l(`spin`,!0)(`pBind`,e.ptm(`loadingIcon`)),x(`aria-hidden`,!0)}}function Button_Conditional_3_Conditional_0_Template(e,t){e&1&&k(0,Button_Conditional_3_Conditional_0_Conditional_0_Template,1,4,`span`,2)(1,Button_Conditional_3_Conditional_0_Conditional_1_Template,1,5,`:svg:svg`,4),e&2&&S(+!o(2).$loadingIcon())}function Button_Conditional_3_Conditional_1_ng_container_0_Template(e,t){e&1&&F(0)}function Button_Conditional_3_Conditional_1_Template(e,t){if(e&1&&m(0,Button_Conditional_3_Conditional_1_ng_container_0_Template,1,0,`ng-container`,7),e&2){let e=o(2);l(`ngTemplateOutlet`,e.loadingIconTemplate())(`ngTemplateOutletContext`,e.getLoadingIconTemplateContext())}}function Button_Conditional_3_Template(e,t){e&1&&k(0,Button_Conditional_3_Conditional_0_Template,2,1)(1,Button_Conditional_3_Conditional_1_Template,1,2,`ng-container`),e&2&&S(+!!o().loadingIconTemplate())}function Button_Conditional_4_Conditional_0_Template(e,t){if(e&1&&b(0,`span`,5),e&2){let e=o(2);A(e.cn(e.cx(`icon`),e.$icon())),l(`pBind`,e.ptm(`icon`)),x(`data-p`,e.dataIconP())}}function Button_Conditional_4_Conditional_1_ng_container_0_Template(e,t){e&1&&F(0)}function Button_Conditional_4_Conditional_1_Template(e,t){if(e&1&&m(0,Button_Conditional_4_Conditional_1_ng_container_0_Template,1,0,`ng-container`,7),e&2){let e=o(2);l(`ngTemplateOutlet`,e.iconTemplate())(`ngTemplateOutletContext`,e.getIconTemplateContext())}}function Button_Conditional_4_Template(e,t){if(e&1&&(k(0,Button_Conditional_4_Conditional_0_Template,1,4,`span`,2),k(1,Button_Conditional_4_Conditional_1_Template,1,2,`ng-container`)),e&2){let e=o();S(e.$icon()&&!e.iconTemplate()?0:-1),D(),S(!e.icon()&&e.iconTemplate()?1:-1)}}function Button_Conditional_5_Template(e,t){if(e&1&&(se(0,`span`,5),h(1),ve()),e&2){let e=o();A(e.cx(`label`)),l(`pBind`,e.ptm(`label`)),x(`aria-hidden`,e.$icon()&&!e.$label())(`data-p`,e.dataLabelP()),D(),ne(e.$label())}}function Button_Conditional_6_Template(e,t){if(e&1&&b(0,`p-badge`,3),e&2){let e=o();l(`value`,e.$badge())(`severity`,e.$badgeSeverity())(`pt`,e.ptm(`pcBadge`))(`unstyled`,e.unstyled())}}var lt,ut,dt,ft,pt,J,mt,Y,ht,X,gt,Z,_t,Q,vt,yt=e((()=>{Fe(),v(),U(),Me(),Ne(),He(),We(),V(),P(),Xe(),et(),ct(),lt=[`content`],ut=[`loadingicon`],dt=[`icon`],ft=[`*`],pt={root:({instance:e})=>{let t=e.hasIcon(),n=e.label(),r=e.buttonProps(),i=e.loading(),a=e.link(),o=e.severity(),s=e.raised(),c=e.rounded(),l=e.text(),u=e.variant(),d=e.outlined(),f=e.size(),p=e.plain(),m=e.badge(),h=e.hasFluid(),g=e.iconPos();return[`p-button p-component`,{"p-button-icon-only":t&&!n&&!r?.label&&!m,"p-button-vertical":(g===`top`||g===`bottom`)&&n,"p-button-loading":i||r?.loading,"p-button-link":a||r?.link,[`p-button-${o||r?.severity}`]:o||r?.severity,"p-button-raised":s||r?.raised,"p-button-rounded":c||r?.rounded,"p-button-text":l||u===`text`||r?.text||r?.variant===`text`,"p-button-outlined":d||u===`outlined`||r?.outlined||r?.variant===`outlined`,"p-button-sm":f===`small`||r?.size===`small`,"p-button-lg":f===`large`||r?.size===`large`,"p-button-plain":p||r?.plain,"p-button-fluid":h}]},loadingIcon:`p-button-loading-icon`,icon:({instance:e})=>{let t=e.iconPos(),n=e.buttonProps(),r=e.label(),i=e.icon();return[`p-button-icon`,{[`p-button-icon-${t||n?.iconPos}`]:r||n?.label,"p-button-icon-left":(t===`left`||n?.iconPos===`left`)&&r||n?.label,"p-button-icon-right":(t===`right`||n?.iconPos===`right`)&&r||n?.label,"p-button-icon-top":(t===`top`||n?.iconPos===`top`)&&r||n?.label,"p-button-icon-bottom":(t===`bottom`||n?.iconPos===`bottom`)&&r||n?.label},i,n?.icon]},spinnerIcon:({instance:e})=>Object.entries(e.cx(`icon`)).filter(([,e])=>!!e).reduce((e,[t])=>e+` ${t}`,`p-button-loading-icon`),label:`p-button-label`},J=(()=>{class ButtonStyle extends R{name=`button`;style=Ue;classes=pt;static ɵfac=(()=>{let e;return function ButtonStyle_Factory(t){return(e||=L(ButtonStyle))(t||ButtonStyle)}})();static ɵprov=t({token:ButtonStyle,factory:ButtonStyle.ɵfac})}return ButtonStyle})(),mt=new a(`BUTTON_INSTANCE`),Y=(()=>{class Button extends W{componentName=`Button`;hostName=c(``);$pcButton=y(mt,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=y(G,{self:!0});_componentStyle=y(J);onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptm(`host`))}type=c(`button`);badge=c();disabled=c(!1,{transform:I});raised=c(!1,{transform:I});rounded=c(!1,{transform:I});text=c(!1,{transform:I});plain=c(!1,{transform:I});outlined=c(!1,{transform:I});link=c(!1,{transform:I});tabindex=c(0,{transform:g});size=c();variant=c();style=c();styleClass=c();badgeSeverity=c(`secondary`);ariaLabel=c();autofocus=c(!1,{transform:I});iconPos=c(`left`);icon=c();label=c();loading=c(!1,{transform:I});loadingIcon=c();severity=c();buttonProps=c();fluid=c(void 0,{transform:I});iconOnly=c(!1,{transform:I});onClick=O();onFocus=O();onBlur=O();contentTemplate=_(`content`,{descendants:!1});loadingIconTemplate=_(`loadingicon`,{descendants:!1});iconTemplate=_(`icon`,{descendants:!1});pcFluid=y(Pe,{optional:!0,host:!0,skipSelf:!0});hasFluid=n(()=>this.fluid()??!!this.pcFluid);$type=n(()=>this.type()||this.buttonProps()?.type);$ariaLabel=n(()=>this.ariaLabel()||this.buttonProps()?.ariaLabel);mergedStyle=n(()=>this.style()||this.buttonProps()?.style);$disabled=n(()=>this.disabled()||this.loading()||this.buttonProps()?.disabled);$severity=n(()=>this.severity()||this.buttonProps()?.severity);$tabindex=n(()=>this.tabindex()||this.buttonProps()?.tabindex);$autofocus=n(()=>this.autofocus()||this.buttonProps()?.autofocus);$loading=n(()=>this.loading()||this.buttonProps()?.loading);$icon=n(()=>this.icon()||this.buttonProps()?.icon);$label=n(()=>this.label()||this.buttonProps()?.label);$badge=n(()=>this.badge()||this.buttonProps()?.badge);$loadingIcon=n(()=>this.loadingIcon()||this.buttonProps()?.loadingIcon);$badgeSeverity=n(()=>this.badgeSeverity()||this.buttonProps()?.badgeSeverity);showLabel=n(()=>!this.contentTemplate()&&this.$label());showBadge=n(()=>!this.contentTemplate()&&this.$badge());getLoadingIconTemplateContext(){return{class:this.cx(`loadingIcon`),pt:this.ptm(`loadingIcon`)}}getIconTemplateContext(){return{class:this.cx(`icon`),pt:this.ptm(`icon`)}}hasIcon=n(()=>this.$icon()||this.iconTemplate()||this.loadingIcon()||this.loadingIconTemplate());$outlined=n(()=>this.outlined()||this.variant()===`outlined`||this.buttonProps()?.outlined||this.buttonProps()?.variant===`outlined`);$text=n(()=>this.text()||this.variant()===`text`||this.buttonProps()?.text||this.buttonProps()?.variant===`text`);$iconOnly=n(()=>this.iconOnly()||this.hasIcon()&&!this.$label()&&!this.$badge());dataP=n(()=>this.cn({[this.size()]:this.size(),"icon-only":this.$iconOnly(),loading:this.$loading(),fluid:this.hasFluid(),rounded:this.rounded(),raised:this.raised(),outlined:this.$outlined(),text:this.$text(),link:this.link(),vertical:(this.iconPos()===`top`||this.iconPos()===`bottom`)&&this.$label()}));dataIconP=n(()=>this.cn({[this.iconPos()]:this.iconPos(),[this.size()]:this.size()}));dataLabelP=n(()=>this.cn({[this.size()]:this.size(),"icon-only":this.$iconOnly()}));static ɵfac=(()=>{let e;return function Button_Factory(t){return(e||=L(Button))(t||Button)}})();static ɵcmp=C({type:Button,selectors:[[`p-button`]],contentQueries:function Button_ContentQueries(e,t,n){e&1&&he(n,t.contentTemplate,lt,4)(n,t.loadingIconTemplate,ut,4)(n,t.iconTemplate,dt,4),e&2&&s(3)},inputs:{hostName:[1,`hostName`],type:[1,`type`],badge:[1,`badge`],disabled:[1,`disabled`],raised:[1,`raised`],rounded:[1,`rounded`],text:[1,`text`],plain:[1,`plain`],outlined:[1,`outlined`],link:[1,`link`],tabindex:[1,`tabindex`],size:[1,`size`],variant:[1,`variant`],style:[1,`style`],styleClass:[1,`styleClass`],badgeSeverity:[1,`badgeSeverity`],ariaLabel:[1,`ariaLabel`],autofocus:[1,`autofocus`],iconPos:[1,`iconPos`],icon:[1,`icon`],label:[1,`label`],loading:[1,`loading`],loadingIcon:[1,`loadingIcon`],severity:[1,`severity`],buttonProps:[1,`buttonProps`],fluid:[1,`fluid`],iconOnly:[1,`iconOnly`]},outputs:{onClick:`onClick`,onFocus:`onFocus`,onBlur:`onBlur`},features:[j([J,{provide:mt,useExisting:Button},{provide:K,useExisting:Button}]),w([G]),N],ngContentSelectors:ft,decls:7,vars:18,consts:[[`pRipple`,``,3,`click`,`focus`,`blur`,`disabled`,`pAutoFocus`,`pBind`],[4,`ngTemplateOutlet`],[3,`class`,`pBind`],[3,`value`,`severity`,`pt`,`unstyled`],[`data-p-icon`,`spinner`,3,`class`,`spin`,`pBind`],[3,`pBind`],[`data-p-icon`,`spinner`,3,`spin`,`pBind`],[4,`ngTemplateOutlet`,`ngTemplateOutletContext`]],template:function Button_Template(e,t){e&1&&(ae(),se(0,`button`,0),ie(`click`,function Button_Template_button_click_0_listener(e){return t.onClick.emit(e)})(`focus`,function Button_Template_button_focus_0_listener(e){return t.onFocus.emit(e)})(`blur`,function Button_Template_button_blur_0_listener(e){return t.onBlur.emit(e)}),ge(1),m(2,Button_ng_container_2_Template,1,0,`ng-container`,1),k(3,Button_Conditional_3_Template,2,1),k(4,Button_Conditional_4_Template,2,2),k(5,Button_Conditional_5_Template,2,6,`span`,2),k(6,Button_Conditional_6_Template,1,4,`p-badge`,3),ve()),e&2&&(r(t.mergedStyle()),A(t.cn(t.cx(`root`),t.styleClass(),t.buttonProps()?.styleClass)),l(`disabled`,t.$disabled())(`pAutoFocus`,t.$autofocus())(`pBind`,t.ptm(`root`)),x(`type`,t.$type())(`aria-label`,t.$ariaLabel())(`tabindex`,t.$tabindex())(`data-p`,t.dataP())(`data-p-disabled`,t.$disabled())(`data-p-severity`,t.$severity()),D(2),l(`ngTemplateOutlet`,t.contentTemplate()),D(),S(t.$loading()?3:-1),D(),S(t.$loading()?-1:4),D(),S(t.showLabel()?5:-1),D(),S(t.showBadge()?6:-1))},dependencies:[fe,Ve,$e,Ye,st,q,G],encapsulation:2})}return Button})(),ht=new a(`BUTTON_ICON_INSTANCE`),X=(()=>{class ButtonIcon extends W{componentName=`ButtonIcon`;pButtonIconPT=c();pButtonUnstyled=c();$pcButtonIcon=y(ht,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=y(G,{self:!0});constructor(){super(),d(()=>{let e=this.pButtonIconPT();e&&this.directivePT.set(e)}),d(()=>{this.pButtonUnstyled()&&this.directiveUnstyled.set(this.pButtonUnstyled())})}onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms([`host`,`root`]))}static ɵfac=function ButtonIcon_Factory(e){return new(e||ButtonIcon)};static ɵdir=T({type:ButtonIcon,selectors:[[``,`pButtonIcon`,``]],hostVars:2,hostBindings:function ButtonIcon_HostBindings(e,t){e&2&&me(`p-button-icon`,!t.$unstyled()&&!0)},inputs:{pButtonIconPT:[1,`pButtonIconPT`],pButtonUnstyled:[1,`pButtonUnstyled`]},features:[j([J,{provide:ht,useExisting:ButtonIcon},{provide:K,useExisting:ButtonIcon}]),w([G]),N]})}return ButtonIcon})(),gt=new a(`BUTTON_LABEL_INSTANCE`),Z=(()=>{class ButtonLabel extends W{componentName=`ButtonLabel`;pButtonLabelPT=c();pButtonLabelUnstyled=c();$pcButtonLabel=y(gt,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=y(G,{self:!0});constructor(){super(),d(()=>{let e=this.pButtonLabelPT();e&&this.directivePT.set(e)}),d(()=>{this.pButtonLabelUnstyled()&&this.directiveUnstyled.set(this.pButtonLabelUnstyled())})}onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms([`host`,`root`]))}static ɵfac=function ButtonLabel_Factory(e){return new(e||ButtonLabel)};static ɵdir=T({type:ButtonLabel,selectors:[[``,`pButtonLabel`,``]],hostVars:2,hostBindings:function ButtonLabel_HostBindings(e,t){e&2&&me(`p-button-label`,!t.$unstyled()&&!0)},inputs:{pButtonLabelPT:[1,`pButtonLabelPT`],pButtonLabelUnstyled:[1,`pButtonLabelUnstyled`]},features:[j([J,{provide:gt,useExisting:ButtonLabel},{provide:K,useExisting:ButtonLabel}]),w([G]),N]})}return ButtonLabel})(),_t=new a(`BUTTON_DIRECTIVE_INSTANCE`),Q=(()=>{class ButtonDirective extends W{componentName=`Button`;pButton=c(void 0,{alias:`pButton`});pButtonPT=c();pButtonUnstyled=c();hostName=c(``);text=c(!1,{transform:I});plain=c(!1,{transform:I});raised=c(!1,{transform:I});size=c();outlined=c(!1,{transform:I});link=c(!1,{transform:I});rounded=c(!1,{transform:I});fluid=c(void 0,{transform:I});variant=c();iconOnly=c(!1,{transform:I});loading=c(!1,{transform:I});severity=c();$pcButtonDirective=y(_t,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=y(G,{self:!0});pcFluid=y(Pe,{optional:!0,host:!0,skipSelf:!0});_componentStyle=y(J);iconSignal=_(X,{descendants:!1});labelSignal=_(Z,{descendants:!1});isIconOnly=n(()=>!!(!this.labelSignal()&&this.iconSignal()));styleClass=n(()=>{if(this.$unstyled())return``;let e=this.pButton(),t=typeof e==`object`&&e?e:{},n=typeof e==`string`&&e!==``?e:void 0,r=t.severity??n??this.severity(),i=t.size??this.size(),a=t.variant??this.variant(),o=this.cn(`p-button`,`p-component`,{"p-button-icon-only":this.iconOnly()||t.iconOnly||this.isIconOnly(),"p-button-loading":this.loading(),"p-disabled":this.loading(),"p-button-text":this.text()||a===`text`||t.text,"p-button-outlined":this.outlined()||a===`outlined`||t.outlined,"p-button-link":this.link()||a===`link`||t.link,"p-button-plain":this.plain()||t.plain,"p-button-raised":this.raised()||t.raised,"p-button-rounded":this.rounded()||t.rounded,"p-button-sm":i===`small`,"p-button-lg":i===`large`,"p-button-fluid":this.fluid()??t.fluid??!!this.pcFluid,[`p-button-${r}`]:!!r});return t.styleClass?`${o} ${t.styleClass}`:o});hostStyle=n(()=>{let e=this.pButton();return(typeof e==`object`&&e?e:{}).style??null});constructor(){super(),d(()=>{let e=this.pButtonPT();e&&this.directivePT.set(e)}),d(()=>{let e=this.pButtonUnstyled();e!==void 0&&this.directiveUnstyled.set(e)})}onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptm(`root`))}static ɵfac=function ButtonDirective_Factory(e){return new(e||ButtonDirective)};static ɵdir=T({type:ButtonDirective,selectors:[[``,`pButton`,``]],contentQueries:function ButtonDirective_ContentQueries(e,t,n){e&1&&he(n,t.iconSignal,X,4)(n,t.labelSignal,Z,4),e&2&&s(2)},hostVars:4,hostBindings:function ButtonDirective_HostBindings(e,t){e&2&&(r(t.hostStyle()),A(t.styleClass()))},inputs:{pButton:[1,`pButton`],pButtonPT:[1,`pButtonPT`],pButtonUnstyled:[1,`pButtonUnstyled`],hostName:[1,`hostName`],text:[1,`text`],plain:[1,`plain`],raised:[1,`raised`],size:[1,`size`],outlined:[1,`outlined`],link:[1,`link`],rounded:[1,`rounded`],fluid:[1,`fluid`],variant:[1,`variant`],iconOnly:[1,`iconOnly`],loading:[1,`loading`],severity:[1,`severity`]},features:[j([J,{provide:_t,useExisting:ButtonDirective},{provide:K,useExisting:ButtonDirective}]),w([G,Ve]),N]})}return ButtonDirective})(),vt=(()=>{class ButtonModule{static ɵfac=function ButtonModule_Factory(e){return new(e||ButtonModule)};static ɵmod=pe({type:ButtonModule,imports:[Q,Y,Z,X],exports:[Q,Y,Z,X]});static ɵinj=le({imports:[Y]})}return ButtonModule})()})),$,bt=e((()=>{oe(),v(),yt(),$=class ScwButtonComponent{label=c();variant=c(`primary`);severity=c(`primary`);size=c(`md`);disabled=c(!1);loading=c(!1);icon=c();iconPos=c(`left`);rounded=c(!1);fluid=c(!1);type=c(`button`);ariaLabel=c();clicked=O();focused=O();blurred=O();primeSeverity=n(()=>this.variant()===`secondary`?`secondary`:this.severity());primeSize=n(()=>{switch(this.size()){case`sm`:return`small`;case`lg`:return`large`;default:return}});static propDecorators={label:[{type:i,args:[{isSignal:!0,alias:`label`,required:!1,transform:void 0}]}],variant:[{type:i,args:[{isSignal:!0,alias:`variant`,required:!1,transform:void 0}]}],severity:[{type:i,args:[{isSignal:!0,alias:`severity`,required:!1,transform:void 0}]}],size:[{type:i,args:[{isSignal:!0,alias:`size`,required:!1,transform:void 0}]}],disabled:[{type:i,args:[{isSignal:!0,alias:`disabled`,required:!1,transform:void 0}]}],loading:[{type:i,args:[{isSignal:!0,alias:`loading`,required:!1,transform:void 0}]}],icon:[{type:i,args:[{isSignal:!0,alias:`icon`,required:!1,transform:void 0}]}],iconPos:[{type:i,args:[{isSignal:!0,alias:`iconPos`,required:!1,transform:void 0}]}],rounded:[{type:i,args:[{isSignal:!0,alias:`rounded`,required:!1,transform:void 0}]}],fluid:[{type:i,args:[{isSignal:!0,alias:`fluid`,required:!1,transform:void 0}]}],type:[{type:i,args:[{isSignal:!0,alias:`type`,required:!1,transform:void 0}]}],ariaLabel:[{type:i,args:[{isSignal:!0,alias:`ariaLabel`,required:!1,transform:void 0}]}],clicked:[{type:f,args:[`clicked`]}],focused:[{type:f,args:[`focused`]}],blurred:[{type:f,args:[`blurred`]}]}},$=_e([u({selector:`scw-button`,imports:[vt],changeDetection:te.OnPush,template:`
    <p-button
      [label]="label()"
      [icon]="icon()"
      [iconPos]="iconPos()"
      [severity]="primeSeverity()"
      [outlined]="variant() === 'outlined'"
      [text]="variant() === 'text'"
      [size]="primeSize()"
      [disabled]="disabled()"
      [loading]="loading()"
      [rounded]="rounded()"
      [fluid]="fluid()"
      [type]="type()"
      [ariaLabel]="ariaLabel() ?? label()"
      (onClick)="clicked.emit($event)"
      (onFocus)="focused.emit($event)"
      (onBlur)="blurred.emit($event)"
    />
  `})],$)}));export{bt as n,$ as t};