import{_ as e,a as t,b as n,f as r,g as i,i as a,m as o,n as s,o as c,r as l,s as u,t as d,v as f,y as p}from"./index-BA_Sas6O.js";var m=p(((e,t,n)=>{var r;(function(n,i){typeof e==`object`&&typeof t==`object`?t.exports=i():typeof r==`function`&&r.amd?r([],i):typeof e==`object`?e.YZhanWeather=i():n.YZhanWeather=i()})(n,(function(){return function(){var e={d:function(t,n){for(var r in n)e.o(n,r)&&!e.o(t,r)&&Object.defineProperty(t,r,{enumerable:!0,get:n[r]})},o:function(e,t){return Object.prototype.hasOwnProperty.call(e,t)}},t={};e.d(t,{default:function(){return a}});var n={container:{style:`
      position: fixed;
      top: 0;
      width: 100%;
      height: 0;
      display: flex;
      justify-content: space-evenly;
      pointer-events: none;
    `},fall:{styles:[`animation-delay: .1s;
       animation-duration: 4s`,`animation-delay: .5s;
       animation-duration: 5s`,`animation-delay: .3s;
       animation-duration: 3s;
       animation-name: {keyframes2}`,`animation-delay: .2s;
       animation-duration: 3.5s;
       animation-name: {keyframes1}`,`animation-delay: .9s;
       animation-duration: 3s;
       animation-name: {keyframes1};
       animation-duration: 4.5s`,`animation-delay: .7s;
       animation-duration: 5.5s;
       animation-name: {keyframes1}`,`animation-delay: .4s;
       animation-duration: 3s`,`animation-delay: .6s;
       animation-duration: 4s;
       animation-name: {keyframes1}`,`animation-delay: .5s;
       animation-duration: 5.5s;
       animation-name: {keyframes2};`,`animation-delay: .3s;`,`animation-delay: .7s;
       animation-duration: 3.5s`,`animation-delay: .5s;
       animation-duration: 4s`,`animation-delay: .15s;
       animation-duration: 6.5s;
       animation-name: {keyframes2};`,`animation-delay: .5s;
       animation-duration: 6.5s;
       animation-name: {keyframes3};`,`animation-delay: .55s;
       animation-duration: 5.5s;
       animation-name: {keyframes3};`,`animation-delay: .75s;
       animation-duration: 7.5s;
       animation-name: {keyframes3};`],keyframes:[`from {
        opacity: .9;
      }
      to {
        transform: translate(10vw, 100vh) rotateX(45deg);
        opacity: .2;
      }`,`from {
        opacity: .9;
      }
      to {
        transform: translate(-10vw, 100vh) rotateY(45deg);
        opacity: .2;
      }`,`from {
        opacity: .9;
      }
      to {
        transform: translate(5vw, 100vh) rotateX(-45deg);
        opacity: .2;
      }`,`from {
        opacity: .9;
      }
      to {
        transform: translate(-5vw, 100vh) rotateX(-45deg);
        opacity: .2;
      }`]},spread:{keyframes:[`from {
        transform: translateY(50vh) rotateZ(55deg) skew(5deg, 5deg);
        opacity: .1;
      }
      to {
        transform: translate(10vw, -100%) rotateZ(45deg);
        opacity: .9;
      }`,`from {
        transform: translateY(50vh) rotateZ(-55deg) skew(5deg, 5deg);
        opacity: .1;
      }
      to {
        transform: translate(-10vw, -100%) rotateZ(-45deg);
        opacity: .9;
      }`,`from {
        transform: translateY(50vh) rotateZ(155deg) skew(-5deg, 5deg);
        opacity: .1;
      }
      to {
        transform: translate(10vw, 105vh) rotateZ(145deg);
        opacity: .9;
      }`,`from {
        transform: translateY(50vh) rotateZ(195deg) skew(-5deg, 5deg);
        opacity: .1;
      }
      to {
        transform: translate(-10vw, 105vh) rotateZ(185deg);
        opacity: .9;
      }`]},snow:{style:`
      width: .5vw;
      height: .5vw;
      border-radius: 50%;
      background-color: white;
      border: 1px solid #fefefe;
      transform: translateY(-100%);
      animation: {keyframes0} 6s linear infinite;
    `}},r={sakura:{num:20,containerStyle:n.container.style,style:`
      width: 1.5vw;
      height: 1.5vh;
      border-radius: 50% 0;
      background-image: linear-gradient(to right, pink, white);
      transform: translateY(-100%);
      animation: {keyframes0} 5s linear infinite;
    `,styles:n.fall.styles,keyframes:n.fall.keyframes},snow:{num:60,containerStyle:n.container.style,style:n.snow.style,styles:n.fall.styles,keyframes:n.fall.keyframes},rain:{num:60,containerStyle:n.container.style,style:`
      width: .2vw;
      height: 1vw;
      border-radius: 30%;
      background-color: rgba(255, 255, 255, .5);
      transform: translateY(-100%);
      animation: {keyframes0} 6s ease-in-out infinite;
    `,styles:n.fall.styles,keyframes:n.fall.keyframes},firefly:{num:60,containerStyle:n.container.style,style:n.snow.style.replace(`white`,`#fff06b`),styles:n.fall.styles,keyframes:n.spread.keyframes},butterfly:{num:40,containerStyle:n.container.style,html:`
      <div class="wing"></div>
      <div class="wing"></div>
    `,style:{"":`
        display: inline-block;
        position: relative;
        width: 1.25vw;
        height: 1.25vw;
        transform: translateY(-100%);
        animation: {keyframes0} 6s linear infinite;
      `,"::after":`
        position: absolute;
        content: ' ';
        background-color: lightgoldenrodyellow;
        border-radius: 50%;
        display: block;
        left: .5vw;
        width: .25vw;
        height: .75vw;
      `,".wing":`
        position: absolute;
        width: .75vw;
        height: .75vw;
        animation: wing .3s infinite ease-in-out alternate;
      `,".wing:last-child":`
        right: 0;
      `,".wing:last-child::after":`
        right: .125vw;
        left: auto;
      `,".wing::before":`
        position: absolute;
        content: ' ';
        display: block;
        width: .6vw;
        height: .6vw;
        background-color: lightyellow;
        border-radius: 50%;
      `,".wing::after":`
        position: absolute;
        content: ' ';
        display: block;
        top: .5vw;
        left: .12vw;
        width: .5vw;
        height: .5vw;
        background-color: lightyellow;
        border-radius: 50%;
      `},keyframe:{wing:`
        from {
          transform: scale(.9);
        }
        to {
          transform: scale(1.1);
        }`},styles:n.fall.styles,keyframes:n.spread.keyframes}};function i(e,t){for(var n=0;n<t.length;n++){var r=t[n];r.enumerable=r.enumerable||!1,r.configurable=!0,`value`in r&&(r.writable=!0),Object.defineProperty(e,r.key,r)}}var a=function(){function e(){(function(e,t){if(!(e instanceof t))throw TypeError(`Cannot call a class as a function`)})(this,e),this.wrapper=document.createElement(`DIV`),document.body.appendChild(this.wrapper),this.styleSheet=this.wrapper.appendChild(document.createElement(`STYLE`)).sheet,this.container=this.wrapper.appendChild(document.createElement(`DIV`))}var t=e,n=[{key:`uuid`,value:function(){return`xxxxxxxxxx`.replace(/x/g,(function(e){return(16*Math.random()|0).toString(16)}))}},{key:`createRules`,value:function(e,t){var n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:function(e){return e},r=[],i=!0,a=!1,o=void 0;try{for(var s,c=e[Symbol.iterator]();!(i=(s=c.next()).done);i=!0){var l=s.value,u=`yz`+this.uuid();r.push(u),this.styleSheet.insertRule(`${t(u)} { ${n(l)} }`,0)}}catch(e){a=!0,o=e}finally{try{i||c.return==null||c.return()}finally{if(a)throw o}}return r}},{key:`createRule`,value:function(e,t){for(var n in e)this.styleSheet.insertRule(`${t(n)} { ${e[n]} }`,0)}},{key:`createKeyfarme`,value:function(e){this.createRule(e,(function(e){return`@keyframes `+e}))}},{key:`createKeyfarmes`,value:function(e){return this.createRules(e,(function(e){return`@keyframes `+e}))}},{key:`createStyles`,value:function(e,t,n){return this.createRules(e,t,(function(e){return e.replace(/\{keyframes(\d+)\}/g,(function(e,t){return n[t]}))}))}},{key:`processStyles`,value:function(e,t){for(var n=e.length,r=0;r<n;r++){var i=e[r].match(RegExp(`animation-duration:(?<duration>.*)`));i!==null&&t(parseFloat(i.groups.duration),i.groups.duration,r)}}},{key:`replaceStyles`,value:function(e,t){var n=0;this.processStyles(e,(function(e){return n<e&&(n=e)})),this.processStyles(e,(function(r,i,a){var o=r/n*t.maxDuration,s=i.replace(r,o);e[a]=e[a].replace(i,s)}))}},{key:`load`,value:function(e,t){var n=this,i=r[e],a=i.num,o=i.html,s=i.containerStyle,c=i.style,l=i.styles,u=i.keyframe,d=u===void 0?{}:u,f=i.keyframes;this.createKeyfarme(d);var p=this.createKeyfarmes(f);typeof c==`string`&&(c={"":c}),this.createStyles([c[``]],(function(e){return`.`+(n.container.className=e)+` div`}),p),this.createStyles([s],(function(e){return`.`+n.container.className}),p),this.createRule(c,(function(e){return`.`+n.container.className+` div`+(e[0]===`:`?``:` `)+e})),this.replaceStyles(l,t);for(var m=this.createStyles(l,(function(e){return` .`+n.container.className+` .`+e}),p),h=document.createDocumentFragment(),g=0;g<a;g++){var _=document.createElement(`DIV`);o&&(_.innerHTML=o),h.appendChild(_).className=m[g%m.length]}this.container.appendChild(h)}},{key:`run`,value:function(e){var t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{maxDuration:10};this.clear(),this.load(e,t)}},{key:`clear`,value:function(){for(this.container.innerHTML=``;this.styleSheet.cssRules.length;)this.styleSheet.deleteRule(0)}},{key:`destory`,value:function(){this.wrapper.remove(),this.wrapper=this.styleSheet=this.container=null}}];return n&&i(t.prototype,n),e}();return t.default}()}))})),h=n(f(),1),g=n(m(),1),_=c();function v(){let n=i(),[c]=e(),f=c.get(`uid`),p=c.get(`hash`),[m,v]=(0,h.useState)(`checking`),[y,b]=(0,h.useState)(null),[x,S]=(0,h.useState)(!0),[C,w]=(0,h.useState)(``),[T,E]=(0,h.useState)(!1);return(0,h.useEffect)(()=>{let e=!0,r=new g.default;return r.run(`sakura`,{maxDuration:10}),(async()=>{try{if(!f||!p){n(`/login`,{replace:!0});return}let r=await t(f+d);if(!e)return;let i=p===r,o=a(f);if(!i){s(),n(`/login`,{replace:!0});return}i&&!o&&l(f),v(`authorized`)}catch(t){console.error(`Session verification failed:`,t),e&&(s(),n(`/login`,{replace:!0}))}})(),()=>{e=!1,r.clear()}},[f,p,n]),(0,h.useEffect)(()=>{if(m!==`authorized`||!f)return;let e=!0;S(!0),w(``);let t=r(u,async t=>{if(e)try{if(!t||t.uid!==f||!t.providerData?.find(e=>e.providerId===`google.com`)){s(),n(`/login`,{replace:!0});return}let r={uid:t.uid,displayName:t.displayName||`Google User`,email:t.email||`Email unavailable`,photoURL:t.photoURL||``,emailVerified:t.emailVerified,provider:`Google`,createdAt:t.metadata?.creationTime||`Unavailable`,lastSignIn:t.metadata?.lastSignInTime||`Unavailable`};if(!e)return;b(r),S(!1),w(``)}catch(t){console.error(`Profile loading error:`,t),e&&(w(`Unable to load your Google profile.`),S(!1))}});return()=>{e=!1,t()}},[f,m,n]),m===`checking`?(0,_.jsxs)(`div`,{className:`love-loading`,children:[(0,_.jsx)(`div`,{className:`loading-heart`,children:`❤️`}),(0,_.jsx)(`h2`,{children:`Checking your session...`}),(0,_.jsx)(`p`,{children:`Please wait a moment.`})]}):m===`authorized`?(0,_.jsxs)(`div`,{className:`love-page`,children:[(0,_.jsxs)(`div`,{className:`love-background`,children:[Array.from({length:15}).map((e,t)=>(0,_.jsx)(`span`,{className:`falling-heart`,style:{left:`${Math.random()*100}%`,animationDelay:`${Math.random()*8}s`,animationDuration:`${6+Math.random()*8}s`},children:`❤️`},`heart-${t}`)),Array.from({length:10}).map((e,t)=>(0,_.jsx)(`span`,{className:`ice-crystal`,style:{left:`${Math.random()*100}%`,animationDelay:`${Math.random()*8}s`,animationDuration:`${7+Math.random()*8}s`},children:`❄️`},`ice-${t}`))]}),(0,_.jsxs)(`main`,{className:`love-container`,children:[(0,_.jsxs)(`section`,{className:`profile-card`,children:[(0,_.jsxs)(`div`,{className:`profile-header`,children:[(0,_.jsx)(`div`,{className:`profile-avatar`,children:x?(0,_.jsx)(`div`,{className:`profile-fallback`,children:`...`}):y?.photoURL?(0,_.jsx)(`img`,{src:y.photoURL,alt:`Google profile`,referrerPolicy:`no-referrer`,onError:e=>{e.currentTarget.style.display=`none`}}):(0,_.jsx)(`div`,{className:`profile-fallback`,children:y?.displayName?.charAt(0)?.toUpperCase()||`U`})}),(0,_.jsxs)(`div`,{className:`profile-heading`,children:[(0,_.jsx)(`span`,{className:`profile-label`,children:`YOUR ACCOUNT`}),(0,_.jsx)(`h2`,{children:x?`Loading profile...`:y?.displayName}),(0,_.jsx)(`p`,{children:y?.email||``}),(0,_.jsxs)(`span`,{className:`google-badge`,children:[(0,_.jsx)(`span`,{children:`G`}),` Google Account`]})]})]}),(0,_.jsx)(`div`,{className:`profile-divider`}),x?(0,_.jsx)(`div`,{className:`profile-loading`,children:`Loading your account information...`}):C?(0,_.jsx)(`div`,{className:`profile-error`,children:C}):y?(0,_.jsxs)(`div`,{className:`profile-details`,children:[(0,_.jsxs)(`div`,{className:`profile-detail`,children:[(0,_.jsx)(`span`,{children:`Email verification`}),(0,_.jsx)(`strong`,{className:y.emailVerified?`verified`:`unverified`,children:y.emailVerified?`Verified ✓`:`Not verified`})]}),(0,_.jsxs)(`div`,{className:`profile-detail`,children:[(0,_.jsx)(`span`,{children:`Login provider`}),(0,_.jsx)(`strong`,{children:y.provider})]}),(0,_.jsxs)(`div`,{className:`profile-detail`,children:[(0,_.jsx)(`span`,{children:`Account created`}),(0,_.jsx)(`strong`,{children:y.createdAt})]}),(0,_.jsxs)(`div`,{className:`profile-detail`,children:[(0,_.jsx)(`span`,{children:`Last sign in`}),(0,_.jsx)(`strong`,{children:y.lastSignIn})]})]}):null,y&&(0,_.jsxs)(`div`,{className:`profile-uid`,children:[(0,_.jsx)(`span`,{children:`Firebase UID`}),(0,_.jsx)(`code`,{children:y.uid})]}),(0,_.jsx)(`button`,{className:`logout-button`,onClick:async()=>{try{await o(u)}catch(e){console.error(`Logout error:`,e)}finally{s(),n(`/login`,{replace:!0})}},children:`Sign out`})]}),(0,_.jsxs)(`section`,{className:`love-hero`,children:[(0,_.jsx)(`div`,{className:`hero-heart`,children:`❤️`}),(0,_.jsx)(`p`,{className:`hero-subtitle`,children:`A little message from my heart`}),(0,_.jsxs)(`h1`,{children:[`Welcome to My`,(0,_.jsx)(`span`,{children:` Little World ❤️`})]}),(0,_.jsx)(`p`,{className:`hero-description`,children:`Some people make ordinary moments special. This little space is made with love, care, and a thousand beautiful feelings.`}),(0,_.jsx)(`button`,{className:`love-button`,onClick:()=>E(!T),children:T?`Hide Message ❤️`:`Open Your Message 💌`}),T&&(0,_.jsxs)(`div`,{className:`love-message`,children:[(0,_.jsx)(`h2`,{children:`A Message From My Heart ❤️`}),(0,_.jsx)(`p`,{children:`No matter how many words I write, they will never be enough to express how special you are.`}),(0,_.jsx)(`p`,{children:`I hope this little corner brings a smile to your face.`})]})]}),(0,_.jsxs)(`section`,{className:`sorry-card`,children:[(0,_.jsx)(`div`,{className:`sorry-icon`,children:`🥺`}),(0,_.jsx)(`h2`,{children:`I'm Sorry ❤️`}),(0,_.jsx)(`p`,{children:`If I ever made you feel sad, ignored, or hurt, I am truly sorry.`}),(0,_.jsx)(`p`,{children:`Sometimes words are not enough, but I hope this small effort can express how much I care.`}),(0,_.jsx)(`div`,{className:`sorry-heart`,children:`❤️`})]}),(0,_.jsxs)(`footer`,{className:`love-footer`,children:[(0,_.jsx)(`p`,{children:`Made with ❤️ and lots of feelings.`}),(0,_.jsx)(`p`,{children:`Always keep smiling ✨`})]})]})]}):null}export{v as default};