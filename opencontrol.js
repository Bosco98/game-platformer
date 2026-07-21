"use strict";var OpenControl=(()=>{var Kn=Object.create;var Ce=Object.defineProperty;var Jn=Object.getOwnPropertyDescriptor;var Vn=Object.getOwnPropertyNames;var Yn=Object.getPrototypeOf,Wn=Object.prototype.hasOwnProperty;var qn=t=>{throw TypeError(t)};var Xn=(t,e)=>()=>(e||t((e={exports:{}}).exports,e),e.exports),ne=(t,e)=>{for(var n in e)Ce(t,n,{get:e[n],enumerable:!0})},an=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of Vn(e))!Wn.call(t,o)&&o!==n&&Ce(t,o,{get:()=>e[o],enumerable:!(r=Jn(e,o))||r.enumerable});return t};var cn=(t,e,n)=>(n=t!=null?Kn(Yn(t)):{},an(e||!t||!t.__esModule?Ce(n,"default",{value:t,enumerable:!0}):n,t)),Zn=t=>an(Ce({},"__esModule",{value:!0}),t);var re=(t,e,n)=>e.has(t)?qn("Cannot add the same private member more than once"):e instanceof WeakSet?e.add(t):e.set(t,n);var Ut=Xn((vo,Nt)=>{"use strict";var u={};u.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)};u.localCName=u.generateIdentifier();u.splitLines=function(t){return t.trim().split(`
`).map(e=>e.trim())};u.splitSections=function(t){return t.split(`
m=`).map((n,r)=>(r>0?"m="+n:n).trim()+`\r
`)};u.getDescription=function(t){let e=u.splitSections(t);return e&&e[0]};u.getMediaSections=function(t){let e=u.splitSections(t);return e.shift(),e};u.matchPrefix=function(t,e){return u.splitLines(t).filter(n=>n.indexOf(e)===0)};u.parseCandidate=function(t){let e;t.indexOf("a=candidate:")===0?e=t.substring(12).split(" "):e=t.substring(10).split(" ");let n={foundation:e[0],component:{1:"rtp",2:"rtcp"}[e[1]]||e[1],protocol:e[2].toLowerCase(),priority:parseInt(e[3],10),ip:e[4],address:e[4],port:parseInt(e[5],10),type:e[7]};for(let r=8;r<e.length;r+=2)switch(e[r]){case"raddr":n.relatedAddress=e[r+1];break;case"rport":n.relatedPort=parseInt(e[r+1],10);break;case"tcptype":n.tcpType=e[r+1];break;case"ufrag":n.ufrag=e[r+1],n.usernameFragment=e[r+1];break;default:n[e[r]]===void 0&&(n[e[r]]=e[r+1]);break}return n};u.writeCandidate=function(t){let e=[];e.push(t.foundation);let n=t.component;n==="rtp"?e.push(1):n==="rtcp"?e.push(2):e.push(n),e.push(t.protocol.toUpperCase()),e.push(t.priority),e.push(t.address||t.ip),e.push(t.port);let r=t.type;return e.push("typ"),e.push(r),r!=="host"&&t.relatedAddress&&t.relatedPort!==void 0&&(e.push("raddr"),e.push(t.relatedAddress),e.push("rport"),e.push(t.relatedPort)),t.tcpType&&t.protocol.toLowerCase()==="tcp"&&(e.push("tcptype"),e.push(t.tcpType)),(t.usernameFragment||t.ufrag)&&(e.push("ufrag"),e.push(t.usernameFragment||t.ufrag)),"candidate:"+e.join(" ")};u.parseIceOptions=function(t){return t.substring(14).split(" ")};u.parseRtpMap=function(t){let e=t.substring(9).split(" "),n={payloadType:parseInt(e.shift(),10)};return e=e[0].split("/"),n.name=e[0],n.clockRate=parseInt(e[1],10),n.channels=e.length===3?parseInt(e[2],10):1,n.numChannels=n.channels,n};u.writeRtpMap=function(t){let e=t.payloadType;t.preferredPayloadType!==void 0&&(e=t.preferredPayloadType);let n=t.channels||t.numChannels||1;return"a=rtpmap:"+e+" "+t.name+"/"+t.clockRate+(n!==1?"/"+n:"")+`\r
`};u.parseExtmap=function(t){let e=t.substring(9).split(" ");return{id:parseInt(e[0],10),direction:e[0].indexOf("/")>0?e[0].split("/")[1]:"sendrecv",uri:e[1],attributes:e.slice(2).join(" ")}};u.writeExtmap=function(t){return"a=extmap:"+(t.id||t.preferredId)+(t.direction&&t.direction!=="sendrecv"?"/"+t.direction:"")+" "+t.uri+(t.attributes?" "+t.attributes:"")+`\r
`};u.parseFmtp=function(t){let e={},n,r=t.substring(t.indexOf(" ")+1).split(";");for(let o=0;o<r.length;o++)n=r[o].trim().split("="),e[n[0].trim()]=n[1];return e};u.writeFmtp=function(t){let e="",n=t.payloadType;if(t.preferredPayloadType!==void 0&&(n=t.preferredPayloadType),t.parameters&&Object.keys(t.parameters).length){let r=[];Object.keys(t.parameters).forEach(o=>{t.parameters[o]!==void 0?r.push(o+"="+t.parameters[o]):r.push(o)}),e+="a=fmtp:"+n+" "+r.join(";")+`\r
`}return e};u.parseRtcpFb=function(t){let e=t.substring(t.indexOf(" ")+1).split(" ");return{type:e.shift(),parameter:e.join(" ")}};u.writeRtcpFb=function(t){let e="",n=t.payloadType;return t.preferredPayloadType!==void 0&&(n=t.preferredPayloadType),t.rtcpFeedback&&t.rtcpFeedback.length&&t.rtcpFeedback.forEach(r=>{e+="a=rtcp-fb:"+n+" "+r.type+(r.parameter&&r.parameter.length?" "+r.parameter:"")+`\r
`}),e};u.parseSsrcMedia=function(t){let e=t.indexOf(" "),n={ssrc:parseInt(t.substring(7,e),10)},r=t.indexOf(":",e);return r>-1?(n.attribute=t.substring(e+1,r),n.value=t.substring(r+1)):n.attribute=t.substring(e+1),n};u.parseSsrcGroup=function(t){let e=t.substring(13).split(" ");return{semantics:e.shift(),ssrcs:e.map(n=>parseInt(n,10))}};u.getMid=function(t){let e=u.matchPrefix(t,"a=mid:")[0];if(e)return e.substring(6)};u.parseFingerprint=function(t){let e=t.substring(14).split(" ");return{algorithm:e[0].toLowerCase(),value:e[1].toUpperCase()}};u.getDtlsParameters=function(t,e){return{role:"auto",fingerprints:u.matchPrefix(t+e,"a=fingerprint:").map(u.parseFingerprint)}};u.writeDtlsParameters=function(t,e){let n="a=setup:"+e+`\r
`;return t.fingerprints.forEach(r=>{n+="a=fingerprint:"+r.algorithm+" "+r.value+`\r
`}),n};u.parseCryptoLine=function(t){let e=t.substring(9).split(" ");return{tag:parseInt(e[0],10),cryptoSuite:e[1],keyParams:e[2],sessionParams:e.slice(3)}};u.writeCryptoLine=function(t){return"a=crypto:"+t.tag+" "+t.cryptoSuite+" "+(typeof t.keyParams=="object"?u.writeCryptoKeyParams(t.keyParams):t.keyParams)+(t.sessionParams?" "+t.sessionParams.join(" "):"")+`\r
`};u.parseCryptoKeyParams=function(t){if(t.indexOf("inline:")!==0)return null;let e=t.substring(7).split("|");return{keyMethod:"inline",keySalt:e[0],lifeTime:e[1],mkiValue:e[2]?e[2].split(":")[0]:void 0,mkiLength:e[2]?e[2].split(":")[1]:void 0}};u.writeCryptoKeyParams=function(t){return t.keyMethod+":"+t.keySalt+(t.lifeTime?"|"+t.lifeTime:"")+(t.mkiValue&&t.mkiLength?"|"+t.mkiValue+":"+t.mkiLength:"")};u.getCryptoParameters=function(t,e){return u.matchPrefix(t+e,"a=crypto:").map(u.parseCryptoLine)};u.getIceParameters=function(t,e){let n=u.matchPrefix(t+e,"a=ice-ufrag:")[0],r=u.matchPrefix(t+e,"a=ice-pwd:")[0];return n&&r?{usernameFragment:n.substring(12),password:r.substring(10)}:null};u.writeIceParameters=function(t){let e="a=ice-ufrag:"+t.usernameFragment+`\r
a=ice-pwd:`+t.password+`\r
`;return t.iceLite&&(e+=`a=ice-lite\r
`),e};u.parseRtpParameters=function(t){let e={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},r=u.splitLines(t)[0].split(" ");e.profile=r[2];for(let i=3;i<r.length;i++){let s=r[i],a=u.matchPrefix(t,"a=rtpmap:"+s+" ")[0];if(a){let c=u.parseRtpMap(a),l=u.matchPrefix(t,"a=fmtp:"+s+" ");switch(c.parameters=l.length?u.parseFmtp(l[0]):{},c.rtcpFeedback=u.matchPrefix(t,"a=rtcp-fb:"+s+" ").map(u.parseRtcpFb),e.codecs.push(c),c.name.toUpperCase()){case"RED":case"ULPFEC":e.fecMechanisms.push(c.name.toUpperCase());break;default:break}}}u.matchPrefix(t,"a=extmap:").forEach(i=>{e.headerExtensions.push(u.parseExtmap(i))});let o=u.matchPrefix(t,"a=rtcp-fb:* ").map(u.parseRtcpFb);return e.codecs.forEach(i=>{o.forEach(s=>{i.rtcpFeedback.find(c=>c.type===s.type&&c.parameter===s.parameter)||i.rtcpFeedback.push(s)})}),e};u.writeRtpDescription=function(t,e){let n="";n+="m="+t+" ",n+=e.codecs.length>0?"9":"0",n+=" "+(e.profile||"UDP/TLS/RTP/SAVPF")+" ",n+=e.codecs.map(o=>o.preferredPayloadType!==void 0?o.preferredPayloadType:o.payloadType).join(" ")+`\r
`,n+=`c=IN IP4 0.0.0.0\r
`,n+=`a=rtcp:9 IN IP4 0.0.0.0\r
`,e.codecs.forEach(o=>{n+=u.writeRtpMap(o),n+=u.writeFmtp(o),n+=u.writeRtcpFb(o)});let r=0;return e.codecs.forEach(o=>{o.maxptime>r&&(r=o.maxptime)}),r>0&&(n+="a=maxptime:"+r+`\r
`),e.headerExtensions&&e.headerExtensions.forEach(o=>{n+=u.writeExtmap(o)}),n};u.parseRtpEncodingParameters=function(t){let e=[],n=u.parseRtpParameters(t),r=n.fecMechanisms.indexOf("RED")!==-1,o=n.fecMechanisms.indexOf("ULPFEC")!==-1,i=u.matchPrefix(t,"a=ssrc:").map(p=>u.parseSsrcMedia(p)).filter(p=>p.attribute==="cname"),s=i.length>0&&i[0].ssrc,a,c=u.matchPrefix(t,"a=ssrc-group:FID").map(p=>p.substring(17).split(" ").map(f=>parseInt(f,10)));c.length>0&&c[0].length>1&&c[0][0]===s&&(a=c[0][1]),n.codecs.forEach(p=>{if(p.name.toUpperCase()==="RTX"&&p.parameters.apt){let d={ssrc:s,codecPayloadType:parseInt(p.parameters.apt,10)};s&&a&&(d.rtx={ssrc:a}),e.push(d),r&&(d=JSON.parse(JSON.stringify(d)),d.fec={ssrc:s,mechanism:o?"red+ulpfec":"red"},e.push(d))}}),e.length===0&&s&&e.push({ssrc:s});let l=u.matchPrefix(t,"b=");return l.length&&(l[0].indexOf("b=TIAS:")===0?l=parseInt(l[0].substring(7),10):l[0].indexOf("b=AS:")===0?l=parseInt(l[0].substring(5),10)*1e3*.95-2e3*8:l=void 0,e.forEach(p=>{p.maxBitrate=l})),e};u.parseRtcpParameters=function(t){let e={},n=u.matchPrefix(t,"a=ssrc:").map(i=>u.parseSsrcMedia(i)).filter(i=>i.attribute==="cname")[0];n&&(e.cname=n.value,e.ssrc=n.ssrc);let r=u.matchPrefix(t,"a=rtcp-rsize");e.reducedSize=r.length>0,e.compound=r.length===0;let o=u.matchPrefix(t,"a=rtcp-mux");return e.mux=o.length>0,e};u.writeRtcpParameters=function(t){let e="";return t.reducedSize&&(e+=`a=rtcp-rsize\r
`),t.mux&&(e+=`a=rtcp-mux\r
`),t.ssrc!==void 0&&t.cname&&(e+="a=ssrc:"+t.ssrc+" cname:"+t.cname+`\r
`),e};u.parseMsid=function(t){let e,n=u.matchPrefix(t,"a=msid:");if(n.length===1)return e=n[0].substring(7).split(" "),{stream:e[0],track:e[1]};let r=u.matchPrefix(t,"a=ssrc:").map(o=>u.parseSsrcMedia(o)).filter(o=>o.attribute==="msid");if(r.length>0)return e=r[0].value.split(" "),{stream:e[0],track:e[1]}};u.parseSctpDescription=function(t){let e=u.parseMLine(t),n=u.matchPrefix(t,"a=max-message-size:"),r;n.length>0&&(r=parseInt(n[0].substring(19),10)),isNaN(r)&&(r=65536);let o=u.matchPrefix(t,"a=sctp-port:");if(o.length>0)return{port:parseInt(o[0].substring(12),10),protocol:e.fmt,maxMessageSize:r};let i=u.matchPrefix(t,"a=sctpmap:");if(i.length>0){let s=i[0].substring(10).split(" ");return{port:parseInt(s[0],10),protocol:s[1],maxMessageSize:r}}};u.writeSctpDescription=function(t,e){let n=[];return t.protocol!=="DTLS/SCTP"?n=["m="+t.kind+" 9 "+t.protocol+" "+e.protocol+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctp-port:"+e.port+`\r
`]:n=["m="+t.kind+" 9 "+t.protocol+" "+e.port+`\r
`,`c=IN IP4 0.0.0.0\r
`,"a=sctpmap:"+e.port+" "+e.protocol+` 65535\r
`],e.maxMessageSize!==void 0&&n.push("a=max-message-size:"+e.maxMessageSize+`\r
`),n.join("")};u.generateSessionId=function(){return Math.random().toString().substr(2,22)};u.writeSessionBoilerplate=function(t,e,n){let r,o=e!==void 0?e:2;return t?r=t:r=u.generateSessionId(),`v=0\r
o=`+(n||"thisisadapterortc")+" "+r+" "+o+` IN IP4 127.0.0.1\r
s=-\r
t=0 0\r
`};u.getDirection=function(t,e){let n=u.splitLines(t);for(let r=0;r<n.length;r++)switch(n[r]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return n[r].substring(2);default:}return e?u.getDirection(e):"sendrecv"};u.getKind=function(t){return u.splitLines(t)[0].split(" ")[0].substring(2)};u.isRejected=function(t){return t.split(" ",2)[1]==="0"};u.parseMLine=function(t){let n=u.splitLines(t)[0].substring(2).split(" ");return{kind:n[0],port:parseInt(n[1],10),protocol:n[2],fmt:n.slice(3).join(" ")}};u.parseOLine=function(t){let n=u.matchPrefix(t,"o=")[0].substring(2).split(" ");return{username:n[0],sessionId:n[1],sessionVersion:parseInt(n[2],10),netType:n[3],addressType:n[4],address:n[5]}};u.isValidSDP=function(t){if(typeof t!="string"||t.length===0)return!1;let e=u.splitLines(t);for(let n=0;n<e.length;n++)if(e[n].length<2||e[n].charAt(1)!=="=")return!1;return!0};typeof Nt=="object"&&(Nt.exports=u)});var Jr={};ne(Jr,{BRIDGE_VERSION:()=>U,ConnectionTimeoutError:()=>I,ConsoleBridgeAdapter:()=>Z,ControllerSession:()=>be,Emitter:()=>O,HostSession:()=>ve,JoinRejectedError:()=>H,MemoryAdapter:()=>Qe,OpenControl:()=>Gn,OpenControlError:()=>S,PeerJSAdapter:()=>J,Player:()=>ee,RoomNotFoundError:()=>w,RoomUnavailableError:()=>L,arcadeProfile:()=>Se,classicProfile:()=>Te,connectToBridgedGame:()=>Un,createHostSession:()=>qe,default:()=>Kr,generateRoomCode:()=>We,getProfile:()=>Re,host:()=>$n,installLandscapeLock:()=>_e,isConsoleEmbedded:()=>Ye,join:()=>Fn,joinControllerSession:()=>Xe,menuProfile:()=>ke,normalizeRoomCode:()=>Q,parseMessage:()=>V,registerProfile:()=>z,resetMemoryAdapter:()=>zn,tiltProfile:()=>Ee,withConsoleParam:()=>Nn});function A(t,e){let n=r=>r.preventDefault();t.addEventListener("touchstart",n,{passive:!1,signal:e}),t.addEventListener("touchmove",n,{passive:!1,signal:e}),t.addEventListener("touchend",n,{passive:!1,signal:e}),t.addEventListener("gesturestart",n,{signal:e}),t.addEventListener("gesturechange",n,{signal:e}),t.addEventListener("contextmenu",n,{signal:e}),t.addEventListener("selectstart",n,{signal:e})}var ln="opencontrol-landscape-style",Qn=`
.oc-landscape-host {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.oc-landscape-host > .oc-landscape-surface {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
}
.oc-landscape-host > .oc-landscape-surface.oc-rotated {
  transform: rotate(90deg);
  transform-origin: 0 0;
}
`;function er(){if(document.getElementById(ln))return;let t=document.createElement("style");t.id=ln,t.textContent=Qn,document.head.appendChild(t)}var oe=0;function pn(){return oe}function xe(t,e){let n=e.getBoundingClientRect(),r=(t.clientX-(n.left+n.width/2))/(n.width/2),o=(t.clientY-(n.top+n.height/2))/(n.height/2);return oe===90?{dx:o,dy:-r}:{dx:r,dy:o}}function _e(t){er(),t.classList.add("oc-landscape-host");let e=document.createElement("div");e.className="oc-landscape-surface",t.appendChild(e);let n=()=>{let i=t.clientWidth,s=t.clientHeight;s>i?(oe=90,e.classList.add("oc-rotated"),e.style.width=`${s}px`,e.style.height=`${i}px`,e.style.left=`${i}px`,e.style.top="0"):(oe=0,e.classList.remove("oc-rotated"),e.style.width="",e.style.height="",e.style.left="",e.style.top="")};n();let r=typeof screen<"u"?screen.orientation:void 0;try{r?.lock?.("landscape").catch(()=>{})}catch{}let o=typeof ResizeObserver<"u"?new ResizeObserver(n):null;return o?.observe(t),window.addEventListener("resize",n),window.addEventListener("orientationchange",n),{surface:e,cleanup:()=>{o?.disconnect(),window.removeEventListener("resize",n),window.removeEventListener("orientationchange",n);try{r?.unlock?.()}catch{}oe=0,e.remove(),t.classList.remove("oc-landscape-host")}}}var Se={id:"arcade",version:1,render:or},dn="opencontrol-arcade-style",tr=`
.oca-arcade {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(120% 120% at 50% 0%, #23262e 0%, #101216 60%, #0a0b0e 100%);
  color: #e8eaf0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
  overscroll-behavior: none;
  display: flex;
  flex-direction: column;
}
.oca-top {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top)) 12px 4px;
}
.oca-chip {
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .14em;
}
.oca-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 max(5vw, env(safe-area-inset-left)) calc(16px + env(safe-area-inset-bottom));
  gap: 16px;
}
.oca-stick {
  position: relative;
  width: clamp(150px, 40vmin, 300px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  flex: none;
  touch-action: none;
}
.oca-stick::before {
  content: "";
  position: absolute;
  inset: 30%;
  border-radius: 50%;
  border: 1px dashed rgba(255,255,255,.12);
}
.oca-thumb {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 38%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.35), rgba(255,255,255,.12) 60%);
  border: 1px solid rgba(255,255,255,.3);
  transform: translate(-50%, -50%);
  will-change: transform;
  pointer-events: none;
  box-shadow: 0 6px 18px rgba(0,0,0,.45);
}
.oca-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: flex-end;
  flex: none;
}
.oca-buttons { display: flex; gap: 14px; }
.oca-btn {
  width: clamp(52px, 12vmin, 80px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: clamp(15px, 3.2vmin, 24px);
  font-weight: 800;
  color: rgba(0,0,0,.55);
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
}
.oca-btn.oca-active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
  filter: brightness(1.15);
}
.oca-btn-a { background: #c792ea; }
.oca-btn-b { background: #4dd0e1; }
.oca-triggers { display: flex; gap: 14px; }
.oca-trigger {
  width: clamp(84px, 19vmin, 150px);
  height: clamp(110px, 26vmin, 200px);
  border: none;
  border-radius: 22px;
  padding: 0;
  font-family: inherit;
  font-size: clamp(13px, 2.8vmin, 20px);
  font-weight: 800;
  letter-spacing: .1em;
  color: rgba(0,0,0,.6);
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 5px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
}
.oca-trigger.oca-active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
  filter: brightness(1.12);
}
.oca-trigger-left { background: #ff5a5f; }
.oca-trigger-right { background: #46d369; }
`;function nr(){if(document.getElementById(dn))return;let t=document.createElement("style");t.id=dn,t.textContent=tr,document.head.appendChild(t)}function tt(t=10){typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}var rr=.08,fn=.03;function or(t,e){nr(),t.classList.add("oca-arcade");let n=e.room.replace(/[^A-Z0-9-]/gi,"");t.innerHTML=`
    <div class="oca-top">
      <span class="oca-chip">P${e.playerIndex+1}</span>
      <span class="oca-chip">${n}</span>
    </div>
    <div class="oca-main">
      <div class="oca-stick" data-oc="stick">
        <div class="oca-thumb"></div>
      </div>
      <div class="oca-right">
        <div class="oca-buttons">
          <button class="oca-btn oca-btn-b" data-btn="b">B</button>
          <button class="oca-btn oca-btn-a" data-btn="a">A</button>
        </div>
        <div class="oca-triggers">
          <button class="oca-trigger oca-trigger-left" data-trigger="left">BRAKE</button>
          <button class="oca-trigger oca-trigger-right" data-trigger="right">GAS</button>
        </div>
      </div>
    </div>
  `;let r=new AbortController,{signal:o}=r;A(t,o);let i=t.querySelector('[data-oc="stick"]'),s=t.querySelector(".oca-thumb"),a={x:0,y:0},c=null,l=(f,m)=>{Math.abs(f-a.x)<fn&&Math.abs(m-a.y)<fn||(a={x:f,y:m},e.emit("joystick",{x:f,y:m}))},p=f=>{let m=i.getBoundingClientRect().width,{dx:h,dy:y}=xe(f,i),v=Math.hypot(h,y);if(v>1&&(h/=v,y/=v),s.style.transform=`translate(-50%, -50%) translate(${h*m*.3}px, ${y*m*.3}px)`,v<rr){l(0,0);return}l(Math.round(h*100)/100,Math.round(y*100)/100)},d=()=>{c=null,s.style.transform="translate(-50%, -50%)",a={x:NaN,y:NaN},l(0,0)};i.addEventListener("pointerdown",f=>{c===null&&(c=f.pointerId,i.setPointerCapture(f.pointerId),tt(8),p(f))},{signal:o}),i.addEventListener("pointermove",f=>{f.pointerId===c&&p(f)},{signal:o});for(let f of["pointerup","pointercancel"])i.addEventListener(f,m=>{m.pointerId===c&&d()},{signal:o});for(let f of t.querySelectorAll("[data-btn]")){let m=f.dataset.btn,h=null;f.addEventListener("pointerdown",y=>{h===null&&(h=y.pointerId,f.setPointerCapture(y.pointerId),f.classList.add("oca-active"),tt(),e.emit("buttonDown",{button:m}))},{signal:o});for(let y of["pointerup","pointercancel"])f.addEventListener(y,v=>{v.pointerId===h&&(h=null,f.classList.remove("oca-active"),e.emit("buttonUp",{button:m}))},{signal:o})}for(let f of t.querySelectorAll("[data-trigger]")){let m=f.dataset.trigger,h=null;f.addEventListener("pointerdown",y=>{h===null&&(h=y.pointerId,f.setPointerCapture(y.pointerId),f.classList.add("oca-active"),tt(),e.emit("trigger",{side:m,value:1}))},{signal:o});for(let y of["pointerup","pointercancel"])f.addEventListener(y,v=>{v.pointerId===h&&(h=null,f.classList.remove("oca-active"),e.emit("trigger",{side:m,value:0}))},{signal:o})}return()=>{r.abort(),t.innerHTML="",t.classList.remove("oca-arcade")}}var Te={id:"classic",version:1,render:lr},un="opencontrol-classic-style",ir=`
.ocx-classic {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(120% 120% at 50% 0%, #23262e 0%, #101216 60%, #0a0b0e 100%);
  color: #e8eaf0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
  overscroll-behavior: none;
  display: flex;
  flex-direction: column;
}
.ocx-top {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top)) 12px 4px;
}
.ocx-chip {
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .14em;
}
.ocx-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 max(5vw, env(safe-area-inset-left)) calc(16px + env(safe-area-inset-bottom));
  gap: 12px;
}
.ocx-dpad {
  position: relative;
  width: clamp(150px, 38vmin, 280px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  flex: none;
  touch-action: none;
}
.ocx-dpad-cross::before, .ocx-dpad-cross::after {
  content: "";
  position: absolute;
  background: rgba(255,255,255,.07);
  border-radius: 14px;
}
.ocx-dpad-cross::before { left: 50%; top: 9%; bottom: 9%; width: 32%; transform: translateX(-50%); }
.ocx-dpad-cross::after  { top: 50%; left: 9%; right: 9%; height: 32%; transform: translateY(-50%); }
.ocx-thumb {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 36%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255,255,255,.16);
  border: 1px solid rgba(255,255,255,.28);
  transform: translate(-50%, -50%);
  transition: transform .06s linear;
  will-change: transform;
  pointer-events: none;
}
.ocx-face {
  position: relative;
  width: clamp(150px, 38vmin, 280px);
  aspect-ratio: 1;
  flex: none;
}
.ocx-btn {
  position: absolute;
  width: 34%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: clamp(16px, 3.6vmin, 26px);
  font-weight: 800;
  color: rgba(0,0,0,.55);
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
}
.ocx-btn.ocx-active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
  filter: brightness(1.15);
}
.ocx-btn-y { left: 33%; top: 0;   background: #ffd042; }
.ocx-btn-x { left: 0;   top: 33%; background: #4aa8ff; }
.ocx-btn-b { left: 66%; top: 33%; background: #ff5a5f; }
.ocx-btn-a { left: 33%; top: 66%; background: #46d369; }
.ocx-center {
  position: absolute;
  bottom: calc(10px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
}
.ocx-pill {
  background: rgba(255,255,255,.1);
  border: 1px solid rgba(255,255,255,.16);
  color: #cfd3dc;
  border-radius: 999px;
  padding: 9px 20px;
  font-family: inherit;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
}
.ocx-pill.ocx-active { background: rgba(255,255,255,.28); }
`;function sr(){if(document.getElementById(un))return;let t=document.createElement("style");t.id=un,t.textContent=ir,document.head.appendChild(t)}function nt(t=10){typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}var ar={0:{x:1,y:0},1:{x:1,y:1},2:{x:0,y:1},3:{x:-1,y:1},4:{x:-1,y:0},[-4]:{x:-1,y:0},[-3]:{x:-1,y:-1},[-2]:{x:0,y:-1},[-1]:{x:1,y:-1}},cr=.28;function lr(t,e){sr(),t.classList.add("ocx-classic");let n=e.room.replace(/[^A-Z0-9-]/gi,"");t.innerHTML=`
    <div class="ocx-top">
      <span class="ocx-chip">P${e.playerIndex+1}</span>
      <span class="ocx-chip">${n}</span>
    </div>
    <div class="ocx-main">
      <div class="ocx-dpad" data-oc="dpad">
        <div class="ocx-dpad-cross"></div>
        <div class="ocx-thumb"></div>
      </div>
      <div class="ocx-face">
        <button class="ocx-btn ocx-btn-y" data-btn="y">Y</button>
        <button class="ocx-btn ocx-btn-x" data-btn="x">X</button>
        <button class="ocx-btn ocx-btn-b" data-btn="b">B</button>
        <button class="ocx-btn ocx-btn-a" data-btn="a">A</button>
      </div>
    </div>
    <div class="ocx-center">
      <button class="ocx-pill" data-pill="select">SELECT</button>
      <button class="ocx-pill" data-pill="start">START</button>
    </div>
  `;let r=new AbortController,{signal:o}=r;A(t,o);let i=t.querySelector('[data-oc="dpad"]'),s=t.querySelector(".ocx-thumb"),a={x:0,y:0},c=null,l=(f,m)=>{f===a.x&&m===a.y||(a={x:f,y:m},e.emit("move",{x:f,y:m}))},p=f=>{let m=i.getBoundingClientRect().width,{dx:h,dy:y}=xe(f,i),v=Math.hypot(h,y);if(v>1&&(h/=v,y/=v),s.style.transform=`translate(-50%, -50%) translate(${h*m*.28}px, ${y*m*.28}px)`,v<cr){l(0,0);return}let R=Math.round(Math.atan2(y,h)/(Math.PI/4)),j=ar[R]??{x:0,y:0};l(j.x,j.y)},d=()=>{c=null,s.style.transform="translate(-50%, -50%)",l(0,0)};i.addEventListener("pointerdown",f=>{c===null&&(c=f.pointerId,i.setPointerCapture(f.pointerId),nt(8),p(f))},{signal:o}),i.addEventListener("pointermove",f=>{f.pointerId===c&&p(f)},{signal:o});for(let f of["pointerup","pointercancel"])i.addEventListener(f,m=>{m.pointerId===c&&d()},{signal:o});for(let f of t.querySelectorAll("[data-btn]")){let m=f.dataset.btn,h=null,y=R=>{h===null&&(h=R.pointerId,f.setPointerCapture(R.pointerId),f.classList.add("ocx-active"),nt(),e.emit("buttonDown",{button:m}))},v=R=>{R.pointerId===h&&(h=null,f.classList.remove("ocx-active"),e.emit("buttonUp",{button:m}))};f.addEventListener("pointerdown",y,{signal:o}),f.addEventListener("pointerup",v,{signal:o}),f.addEventListener("pointercancel",v,{signal:o})}for(let f of t.querySelectorAll("[data-pill]")){let m=f.dataset.pill;f.addEventListener("pointerdown",()=>{f.classList.add("ocx-active"),nt(),e.emit(m,{})},{signal:o});for(let h of["pointerup","pointercancel"])f.addEventListener(h,()=>f.classList.remove("ocx-active"),{signal:o})}return()=>{r.abort(),t.innerHTML="",t.classList.remove("ocx-classic")}}var ke={id:"menu",version:1,render:hr},hn="opencontrol-menu-style",pr=400,dr=150,fr=`
.ocm-menu {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(120% 120% at 50% 0%, #23262e 0%, #101216 60%, #0a0b0e 100%);
  color: #e8eaf0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
  overscroll-behavior: none;
  display: flex;
  flex-direction: column;
}
.ocm-top {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top)) 12px 4px;
}
.ocm-chip {
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .14em;
}
.ocm-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 max(5vw, env(safe-area-inset-left)) calc(16px + env(safe-area-inset-bottom));
  gap: 12px;
}
.ocm-pad {
  position: relative;
  width: clamp(150px, 38vmin, 280px);
  aspect-ratio: 1;
  flex: none;
}
.ocm-arrow {
  position: absolute;
  width: 34%;
  aspect-ratio: 1;
  border: 1px solid rgba(255,255,255,.14);
  border-radius: 18px;
  padding: 0;
  background: rgba(255,255,255,.07);
  color: #cfd3dc;
  font-family: inherit;
  font-size: clamp(18px, 4vmin, 28px);
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
}
.ocm-arrow.ocm-active { background: rgba(255,255,255,.24); color: #ffffff; }
.ocm-arrow-up    { left: 33%; top: 0; }
.ocm-arrow-left  { left: 0;   top: 33%; }
.ocm-arrow-right { left: 66%; top: 33%; }
.ocm-arrow-down  { left: 33%; top: 66%; }
.ocm-hub {
  position: absolute;
  left: 33%;
  top: 33%;
  width: 34%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgba(255,255,255,.04);
  border: 1px solid rgba(255,255,255,.08);
}
.ocm-face {
  position: relative;
  width: clamp(150px, 38vmin, 280px);
  aspect-ratio: 1;
  flex: none;
}
.ocm-btn {
  position: absolute;
  width: 40%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: clamp(16px, 3.6vmin, 26px);
  font-weight: 800;
  color: rgba(0,0,0,.55);
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
}
.ocm-btn.ocm-active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
  filter: brightness(1.15);
}
.ocm-btn-a { left: 44%; top: 52%; background: #46d369; }
.ocm-btn-b { left: 6%;  top: 16%; background: #ff5a5f; }
.ocm-hint {
  position: absolute;
  bottom: calc(10px + env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .16em;
  color: #9aa1af;
  white-space: nowrap;
}
`;function ur(){if(document.getElementById(hn))return;let t=document.createElement("style");t.id=hn,t.textContent=fr,document.head.appendChild(t)}function mn(t=10){typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}function hr(t,e){ur(),t.classList.add("ocm-menu");let n=e.room.replace(/[^A-Z0-9-]/gi,"");t.innerHTML=`
    <div class="ocm-top">
      <span class="ocm-chip">P${e.playerIndex+1}</span>
      <span class="ocm-chip">${n}</span>
    </div>
    <div class="ocm-main">
      <div class="ocm-pad">
        <div class="ocm-hub"></div>
        <button class="ocm-arrow ocm-arrow-up" data-dir="up">\u25B2</button>
        <button class="ocm-arrow ocm-arrow-left" data-dir="left">\u25C0</button>
        <button class="ocm-arrow ocm-arrow-right" data-dir="right">\u25B6</button>
        <button class="ocm-arrow ocm-arrow-down" data-dir="down">\u25BC</button>
      </div>
      <div class="ocm-face">
        <button class="ocm-btn ocm-btn-b" data-btn="back">B</button>
        <button class="ocm-btn ocm-btn-a" data-btn="confirm">A</button>
      </div>
    </div>
    <div class="ocm-hint">A \xB7 SELECT&nbsp;&nbsp;&nbsp;B \xB7 BACK</div>
  `;let r=new AbortController,{signal:o}=r;A(t,o);let i=new Set,s=()=>{for(let a of i)clearTimeout(a);i.clear()};o.addEventListener("abort",s);for(let a of t.querySelectorAll("[data-dir]")){let c=a.dataset.dir,l=null,p=null,d=null,f=()=>{p!==null&&(clearTimeout(p),i.delete(p),p=null),d!==null&&(clearInterval(d),i.delete(d),d=null)},m=y=>{l===null&&(l=y.pointerId,a.setPointerCapture(y.pointerId),a.classList.add("ocm-active"),mn(8),e.emit("navigate",{dir:c}),p=setTimeout(()=>{d=setInterval(()=>e.emit("navigate",{dir:c}),dr),i.add(d)},pr),i.add(p))},h=y=>{y.pointerId===l&&(l=null,a.classList.remove("ocm-active"),f())};a.addEventListener("pointerdown",m,{signal:o}),a.addEventListener("pointerup",h,{signal:o}),a.addEventListener("pointercancel",h,{signal:o})}for(let a of t.querySelectorAll("[data-btn]")){let c=a.dataset.btn,l=null;a.addEventListener("pointerdown",p=>{l===null&&(l=p.pointerId,a.setPointerCapture(p.pointerId),a.classList.add("ocm-active"),mn(),e.emit(c,{}))},{signal:o});for(let p of["pointerup","pointercancel"])a.addEventListener(p,d=>{d.pointerId===l&&(l=null,a.classList.remove("ocm-active"))},{signal:o})}return()=>{r.abort(),t.innerHTML="",t.classList.remove("ocm-menu")}}var Ee={id:"tilt",version:1,render:_r},gn="opencontrol-tilt-style",mr=`
.oct-tilt {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: radial-gradient(120% 120% at 50% 0%, #23262e 0%, #101216 60%, #0a0b0e 100%);
  color: #e8eaf0;
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: none;
  overscroll-behavior: none;
  display: flex;
  flex-direction: column;
}
.oct-top {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: calc(8px + env(safe-area-inset-top)) 12px 4px;
}
.oct-chip {
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 999px;
  padding: 4px 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .14em;
}
.oct-chip-warn { border-color: rgba(255,90,95,.5); color: #ff8a8e; }
.oct-main {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 max(5vw, env(safe-area-inset-left)) calc(16px + env(safe-area-inset-bottom));
  gap: 16px;
}
.oct-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.oct-gauge {
  position: relative;
  width: min(100%, 340px);
  height: clamp(44px, 10vmin, 64px);
  border-radius: 999px;
  background: rgba(255,255,255,.05);
  border: 1px solid rgba(255,255,255,.1);
  touch-action: none;
}
.oct-gauge::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 18%;
  bottom: 18%;
  width: 2px;
  transform: translateX(-50%);
  background: rgba(255,255,255,.18);
  border-radius: 2px;
}
.oct-needle {
  position: absolute;
  left: 50%;
  top: 50%;
  width: clamp(30px, 7vmin, 44px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.4), rgba(255,255,255,.14) 60%);
  border: 1px solid rgba(255,255,255,.3);
  transform: translate(-50%, -50%);
  will-change: transform;
  pointer-events: none;
  box-shadow: 0 4px 12px rgba(0,0,0,.45);
}
.oct-hint {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .14em;
  color: rgba(255,255,255,.45);
  text-align: center;
}
.oct-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
  flex: none;
}
.oct-buttons { display: flex; gap: 14px; }
.oct-btn {
  width: clamp(48px, 11vmin, 72px);
  aspect-ratio: 1;
  border-radius: 50%;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: clamp(14px, 3vmin, 22px);
  font-weight: 800;
  color: rgba(0,0,0,.55);
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 4px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
}
.oct-btn.oct-active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.35);
  filter: brightness(1.15);
}
.oct-btn-a { background: #c792ea; }
.oct-btn-b { background: #4dd0e1; }
.oct-trigger {
  width: clamp(84px, 19vmin, 150px);
  height: clamp(110px, 26vmin, 200px);
  border: none;
  border-radius: 22px;
  padding: 0;
  font-family: inherit;
  font-size: clamp(13px, 2.8vmin, 20px);
  font-weight: 800;
  letter-spacing: .1em;
  color: rgba(0,0,0,.6);
  touch-action: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 5px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
}
.oct-trigger.oct-active {
  transform: translateY(4px);
  box-shadow: 0 1px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
  filter: brightness(1.12);
}
.oct-trigger-left { background: #ff5a5f; }
.oct-trigger-right { background: #46d369; }
.oct-overlay {
  position: absolute;
  inset: 0;
  background: rgba(10,11,14,.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  z-index: 10;
  padding: 24px;
  text-align: center;
}
.oct-overlay[hidden] { display: none; }
.oct-enable {
  border: none;
  border-radius: 999px;
  padding: 16px 32px;
  font-family: inherit;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: .1em;
  color: rgba(0,0,0,.65);
  background: #46d369;
  -webkit-tap-highlight-color: transparent;
  box-shadow: 0 5px 0 rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.3);
}
.oct-overlay-note {
  font-size: 12px;
  color: rgba(255,255,255,.5);
}
.oct-overlay-error { color: #ff8a8e; font-size: 13px; font-weight: 600; }
`;function gr(){if(document.getElementById(gn))return;let t=document.createElement("style");t.id=gn,t.textContent=mr,document.head.appendChild(t)}function rt(t=10){typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}var yr=28,vr=.06,br=.02,Cr=2500;function xr(t){let{beta:e,gamma:n}=t;if(e===null||n===null)return null;switch(((screen.orientation?.angle??(typeof window.orientation=="number"?window.orientation:0))+pn()+360)%360){case 90:return e;case 270:return-e;case 180:return-n;default:return n}}function _r(t,e){gr(),t.classList.add("oct-tilt");let n=e.room.replace(/[^A-Z0-9-]/gi,"");t.innerHTML=`
    <div class="oct-top">
      <span class="oct-chip">P${e.playerIndex+1}</span>
      <span class="oct-chip">${n}</span>
      <span class="oct-chip" data-oc="status">TILT</span>
    </div>
    <div class="oct-main">
      <button class="oct-trigger oct-trigger-left" data-trigger="left">BRAKE</button>
      <div class="oct-center">
        <div class="oct-gauge" data-oc="gauge">
          <div class="oct-needle"></div>
        </div>
        <div class="oct-hint">TILT TO STEER \xB7 TAP GAUGE TO RECENTER</div>
      </div>
      <div class="oct-side">
        <div class="oct-buttons">
          <button class="oct-btn oct-btn-b" data-btn="b">B</button>
          <button class="oct-btn oct-btn-a" data-btn="a">A</button>
        </div>
        <button class="oct-trigger oct-trigger-right" data-trigger="right">GAS</button>
      </div>
    </div>
    <div class="oct-overlay" data-oc="overlay" hidden>
      <button class="oct-enable" data-oc="enable">ENABLE TILT STEERING</button>
      <div class="oct-overlay-note">Uses your phone's motion sensor to steer</div>
      <div class="oct-overlay-error" data-oc="perm-error"></div>
    </div>
  `;let r=new AbortController,{signal:o}=r;A(t,o);let i=t.querySelector('[data-oc="gauge"]'),s=t.querySelector(".oct-needle"),a=t.querySelector('[data-oc="status"]'),c=t.querySelector(".oct-hint"),l=null,p=0,d=0,f=!1,m,h=b=>{Math.abs(b-d)<br&&!(b===0&&d!==0)||(d=b,e.emit("tilt",{value:b}))},y=b=>{let _=xr(b);if(_===null)return;f||(f=!0,clearTimeout(m),a.textContent="TILT ON"),p=_,l===null&&(l=_);let C=(_-l)/yr;C=Math.max(-1,Math.min(1,C)),Math.abs(C)<vr&&(C=0),C=Math.round(C*100)/100;let M=i.clientWidth/2-s.offsetWidth/2-4;s.style.transform=`translate(-50%, -50%) translateX(${C*M}px)`,h(C)},v=()=>{addEventListener("deviceorientation",y,{signal:o}),m=setTimeout(()=>{f||(a.textContent="TILT N/A",a.classList.add("oct-chip-warn"),c.textContent="NO MOTION SENSOR \u2014 NEEDS A PHONE OVER HTTPS")},Cr)};i.addEventListener("pointerdown",()=>{f&&(l=p,rt(8))},{signal:o});let R=t.querySelector('[data-oc="overlay"]'),j=t.querySelector('[data-oc="perm-error"]'),on=typeof DeviceOrientationEvent<"u"?DeviceOrientationEvent.requestPermission:void 0,sn=typeof on=="function"?on.bind(DeviceOrientationEvent):void 0;if(typeof sn=="function"){R.hidden=!1;let b=t.querySelector('[data-oc="enable"]');for(let _ of["touchstart","touchend"])b.addEventListener(_,C=>C.stopPropagation(),{signal:o});b.addEventListener("click",()=>{sn().then(_=>{_==="granted"?(R.hidden=!0,v()):j.textContent="Motion access denied \u2014 enable it in Settings \u203A Apps \u203A Safari \u203A Motion & Orientation Access."}).catch(_=>{let C=_ instanceof Error?`${_.name}: ${_.message}`:String(_);j.textContent=`Could not request motion access \u2014 ${C}`})},{signal:o})}else v();for(let b of t.querySelectorAll("[data-btn]")){let _=b.dataset.btn,C=null;b.addEventListener("pointerdown",M=>{C===null&&(C=M.pointerId,b.setPointerCapture(M.pointerId),b.classList.add("oct-active"),rt(),e.emit("buttonDown",{button:_}))},{signal:o});for(let M of["pointerup","pointercancel"])b.addEventListener(M,et=>{et.pointerId===C&&(C=null,b.classList.remove("oct-active"),e.emit("buttonUp",{button:_}))},{signal:o})}for(let b of t.querySelectorAll("[data-trigger]")){let _=b.dataset.trigger,C=null;b.addEventListener("pointerdown",M=>{C===null&&(C=M.pointerId,b.setPointerCapture(M.pointerId),b.classList.add("oct-active"),rt(),e.emit("trigger",{side:_,value:1}))},{signal:o});for(let M of["pointerup","pointercancel"])b.addEventListener(M,et=>{et.pointerId===C&&(C=null,b.classList.remove("oct-active"),e.emit("trigger",{side:_,value:0}))},{signal:o})}return()=>{r.abort(),clearTimeout(m),t.innerHTML="",t.classList.remove("oct-tilt")}}var S=class extends Error{constructor(e){super(e),this.name="OpenControlError"}},L=class extends S{constructor(n){super(`Room code "${n}" is already in use`);this.room=n;this.name="RoomUnavailableError"}},w=class extends S{constructor(n){super(`No session found for room "${n}"`);this.room=n;this.name="RoomNotFoundError"}},H=class extends S{constructor(n){super(`Join rejected by host: ${n}`);this.reason=n;this.name="JoinRejectedError"}},I=class extends S{constructor(e="Connection timed out"){super(e),this.name="ConnectionTimeoutError"}};var ot=new Map;function z(t){ot.set(t.id,t)}function Re(t){let e=ot.get(t);if(!e){let n=[...ot.keys()].join(", ")||"(none)";throw new S(`Unknown controller profile "${t}". Registered profiles: ${n}`)}return e}var it=class{constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}append_buffer(e){this.flush(),this._parts.push(e)}append(e){this._pieces.push(e)}flush(){if(this._pieces.length>0){let e=new Uint8Array(this._pieces);this._parts.push(e),this._pieces=[]}}toArrayBuffer(){let e=[];for(let n of this._parts)e.push(n);return Sr(e).buffer}};function Sr(t){let e=0;for(let o of t)e+=o.byteLength;let n=new Uint8Array(e),r=0;for(let o of t){let i=new Uint8Array(o.buffer,o.byteOffset,o.byteLength);n.set(i,r),r+=o.byteLength}return n}function ct(t){return new st(t).unpack()}function lt(t){let e=new at,n=e.pack(t);return n instanceof Promise?n.then(()=>e.getBuffer()):e.getBuffer()}var st=class{constructor(e){this.index=0,this.dataBuffer=e,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}unpack(){let e=this.unpack_uint8();if(e<128)return e;if((e^224)<32)return(e^224)-32;let n;if((n=e^160)<=15)return this.unpack_raw(n);if((n=e^176)<=15)return this.unpack_string(n);if((n=e^144)<=15)return this.unpack_array(n);if((n=e^128)<=15)return this.unpack_map(n);switch(e){case 192:return null;case 193:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 212:return;case 213:return;case 214:return;case 215:return;case 216:return n=this.unpack_uint16(),this.unpack_string(n);case 217:return n=this.unpack_uint32(),this.unpack_string(n);case 218:return n=this.unpack_uint16(),this.unpack_raw(n);case 219:return n=this.unpack_uint32(),this.unpack_raw(n);case 220:return n=this.unpack_uint16(),this.unpack_array(n);case 221:return n=this.unpack_uint32(),this.unpack_array(n);case 222:return n=this.unpack_uint16(),this.unpack_map(n);case 223:return n=this.unpack_uint32(),this.unpack_map(n)}}unpack_uint8(){let e=this.dataView[this.index]&255;return this.index++,e}unpack_uint16(){let e=this.read(2),n=(e[0]&255)*256+(e[1]&255);return this.index+=2,n}unpack_uint32(){let e=this.read(4),n=((e[0]*256+e[1])*256+e[2])*256+e[3];return this.index+=4,n}unpack_uint64(){let e=this.read(8),n=((((((e[0]*256+e[1])*256+e[2])*256+e[3])*256+e[4])*256+e[5])*256+e[6])*256+e[7];return this.index+=8,n}unpack_int8(){let e=this.unpack_uint8();return e<128?e:e-256}unpack_int16(){let e=this.unpack_uint16();return e<32768?e:e-65536}unpack_int32(){let e=this.unpack_uint32();return e<2**31?e:e-2**32}unpack_int64(){let e=this.unpack_uint64();return e<2**63?e:e-2**64}unpack_raw(e){if(this.length<this.index+e)throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${e} ${this.length}`);let n=this.dataBuffer.slice(this.index,this.index+e);return this.index+=e,n}unpack_string(e){let n=this.read(e),r=0,o="",i,s;for(;r<e;)i=n[r],i<160?(s=i,r++):(i^192)<32?(s=(i&31)<<6|n[r+1]&63,r+=2):(i^224)<16?(s=(i&15)<<12|(n[r+1]&63)<<6|n[r+2]&63,r+=3):(s=(i&7)<<18|(n[r+1]&63)<<12|(n[r+2]&63)<<6|n[r+3]&63,r+=4),o+=String.fromCodePoint(s);return this.index+=e,o}unpack_array(e){let n=new Array(e);for(let r=0;r<e;r++)n[r]=this.unpack();return n}unpack_map(e){let n={};for(let r=0;r<e;r++){let o=this.unpack();n[o]=this.unpack()}return n}unpack_float(){let e=this.unpack_uint32(),n=e>>31,r=(e>>23&255)-127,o=e&8388607|8388608;return(n===0?1:-1)*o*2**(r-23)}unpack_double(){let e=this.unpack_uint32(),n=this.unpack_uint32(),r=e>>31,o=(e>>20&2047)-1023,s=(e&1048575|1048576)*2**(o-20)+n*2**(o-52);return(r===0?1:-1)*s}read(e){let n=this.index;if(n+e<=this.length)return this.dataView.subarray(n,n+e);throw new Error("BinaryPackFailure: read index out of range")}},at=class{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(e){if(typeof e=="string")this.pack_string(e);else if(typeof e=="number")Math.floor(e)===e?this.pack_integer(e):this.pack_double(e);else if(typeof e=="boolean")e===!0?this._bufferBuilder.append(195):e===!1&&this._bufferBuilder.append(194);else if(e===void 0)this._bufferBuilder.append(192);else if(typeof e=="object")if(e===null)this._bufferBuilder.append(192);else{let n=e.constructor;if(e instanceof Array){let r=this.pack_array(e);if(r instanceof Promise)return r.then(()=>this._bufferBuilder.flush())}else if(e instanceof ArrayBuffer)this.pack_bin(new Uint8Array(e));else if("BYTES_PER_ELEMENT"in e){let r=e;this.pack_bin(new Uint8Array(r.buffer,r.byteOffset,r.byteLength))}else if(e instanceof Date)this.pack_string(e.toString());else{if(e instanceof Blob)return e.arrayBuffer().then(r=>{this.pack_bin(new Uint8Array(r)),this._bufferBuilder.flush()});if(n==Object||n.toString().startsWith("class")){let r=this.pack_object(e);if(r instanceof Promise)return r.then(()=>this._bufferBuilder.flush())}else throw new Error(`Type "${n.toString()}" not yet supported`)}}else throw new Error(`Type "${typeof e}" not yet supported`);this._bufferBuilder.flush()}pack_bin(e){let n=e.length;if(n<=15)this.pack_uint8(160+n);else if(n<=65535)this._bufferBuilder.append(218),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(219),this.pack_uint32(n);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_string(e){let n=this._textEncoder.encode(e),r=n.length;if(r<=15)this.pack_uint8(176+r);else if(r<=65535)this._bufferBuilder.append(216),this.pack_uint16(r);else if(r<=4294967295)this._bufferBuilder.append(217),this.pack_uint32(r);else throw new Error("Invalid length");this._bufferBuilder.append_buffer(n)}pack_array(e){let n=e.length;if(n<=15)this.pack_uint8(144+n);else if(n<=65535)this._bufferBuilder.append(220),this.pack_uint16(n);else if(n<=4294967295)this._bufferBuilder.append(221),this.pack_uint32(n);else throw new Error("Invalid length");let r=o=>{if(o<n){let i=this.pack(e[o]);return i instanceof Promise?i.then(()=>r(o+1)):r(o+1)}};return r(0)}pack_integer(e){if(e>=-32&&e<=127)this._bufferBuilder.append(e&255);else if(e>=0&&e<=255)this._bufferBuilder.append(204),this.pack_uint8(e);else if(e>=-128&&e<=127)this._bufferBuilder.append(208),this.pack_int8(e);else if(e>=0&&e<=65535)this._bufferBuilder.append(205),this.pack_uint16(e);else if(e>=-32768&&e<=32767)this._bufferBuilder.append(209),this.pack_int16(e);else if(e>=0&&e<=4294967295)this._bufferBuilder.append(206),this.pack_uint32(e);else if(e>=-2147483648&&e<=2147483647)this._bufferBuilder.append(210),this.pack_int32(e);else if(e>=-9223372036854776e3&&e<=9223372036854776e3)this._bufferBuilder.append(211),this.pack_int64(e);else if(e>=0&&e<=18446744073709552e3)this._bufferBuilder.append(207),this.pack_uint64(e);else throw new Error("Invalid integer")}pack_double(e){let n=0;e<0&&(n=1,e=-e);let r=Math.floor(Math.log(e)/Math.LN2),o=e/2**r-1,i=Math.floor(o*2**52),s=2**32,a=n<<31|r+1023<<20|i/s&1048575,c=i%s;this._bufferBuilder.append(203),this.pack_int32(a),this.pack_int32(c)}pack_object(e){let n=Object.keys(e),r=n.length;if(r<=15)this.pack_uint8(128+r);else if(r<=65535)this._bufferBuilder.append(222),this.pack_uint16(r);else if(r<=4294967295)this._bufferBuilder.append(223),this.pack_uint32(r);else throw new Error("Invalid length");let o=i=>{if(i<n.length){let s=n[i];if(e.hasOwnProperty(s)){this.pack(s);let a=this.pack(e[s]);if(a instanceof Promise)return a.then(()=>o(i+1))}return o(i+1)}};return o(0)}pack_uint8(e){this._bufferBuilder.append(e)}pack_uint16(e){this._bufferBuilder.append(e>>8),this._bufferBuilder.append(e&255)}pack_uint32(e){let n=e&4294967295;this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255)}pack_uint64(e){let n=e/4294967296,r=e%2**32;this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255),this._bufferBuilder.append((r&4278190080)>>>24),this._bufferBuilder.append((r&16711680)>>>16),this._bufferBuilder.append((r&65280)>>>8),this._bufferBuilder.append(r&255)}pack_int8(e){this._bufferBuilder.append(e&255)}pack_int16(e){this._bufferBuilder.append((e&65280)>>8),this._bufferBuilder.append(e&255)}pack_int32(e){this._bufferBuilder.append(e>>>24&255),this._bufferBuilder.append((e&16711680)>>>16),this._bufferBuilder.append((e&65280)>>>8),this._bufferBuilder.append(e&255)}pack_int64(e){let n=Math.floor(e/4294967296),r=e%2**32;this._bufferBuilder.append((n&4278190080)>>>24),this._bufferBuilder.append((n&16711680)>>>16),this._bufferBuilder.append((n&65280)>>>8),this._bufferBuilder.append(n&255),this._bufferBuilder.append((r&4278190080)>>>24),this._bufferBuilder.append((r&16711680)>>>16),this._bufferBuilder.append((r&65280)>>>8),this._bufferBuilder.append(r&255)}constructor(){this._bufferBuilder=new it,this._textEncoder=new TextEncoder}};var vn=!0,bn=!0;function Y(t,e,n){let r=t.match(e);return r&&r.length>=n&&parseFloat(r[n],10)}function D(t,e,n){if(!t.RTCPeerConnection)return;if(!Object.getOwnPropertyDescriptor(EventTarget.prototype,"addEventListener").writable){ie("Unable to polyfill events");return}let o=t.RTCPeerConnection.prototype,i=o.addEventListener;o.addEventListener=function(a,c){if(a!==e)return i.apply(this,arguments);let l=p=>{let d=n(p);d&&(c.handleEvent?c.handleEvent(d):c(d))};return this._eventMap=this._eventMap||{},this._eventMap[e]||(this._eventMap[e]=new Map),this._eventMap[e].set(c,l),i.apply(this,[a,l])};let s=o.removeEventListener;o.removeEventListener=function(a,c){if(a!==e||!this._eventMap||!this._eventMap[e])return s.apply(this,arguments);if(!this._eventMap[e].has(c))return s.apply(this,arguments);let l=this._eventMap[e].get(c);return this._eventMap[e].delete(c),this._eventMap[e].size===0&&delete this._eventMap[e],Object.keys(this._eventMap).length===0&&delete this._eventMap,s.apply(this,[a,l])},Object.defineProperty(o,"on"+e,{get(){return this["_on"+e]},set(a){this["_on"+e]&&(this.removeEventListener(e,this["_on"+e]),delete this["_on"+e]),a&&this.addEventListener(e,this["_on"+e]=a)},enumerable:!0,configurable:!0})}function Cn(t){return typeof t!="boolean"?new Error("Argument type: "+typeof t+". Please use a boolean."):(vn=t,t?"adapter.js logging disabled":"adapter.js logging enabled")}function xn(t){return typeof t!="boolean"?new Error("Argument type: "+typeof t+". Please use a boolean."):(bn=!t,"adapter.js deprecation warnings "+(t?"disabled":"enabled"))}function ie(){if(typeof window=="object"){if(vn)return;typeof console<"u"&&typeof console.log=="function"&&console.log.apply(console,arguments)}}function W(t,e){bn&&console.warn(t+" is deprecated, please use "+e+" instead.")}function _n(t){let e={browser:null,version:null};if(typeof t>"u"||!t.navigator||!t.navigator.userAgent)return e.browser="Not a browser.",e;let{navigator:n}=t;if(n.userAgentData&&n.userAgentData.brands){let r=n.userAgentData.brands.find(o=>o.brand==="Chromium");if(r){let o=parseInt(r.version,10);if(o>=90)return{browser:"chrome",version:o}}}if(n.mozGetUserMedia)e.browser="firefox",e.version=parseInt(Y(n.userAgent,/Firefox\/(\d+)\./,1));else if(n.webkitGetUserMedia||t.isSecureContext===!1&&t.webkitRTCPeerConnection)e.browser="chrome",e.version=parseInt(Y(n.userAgent,/Chrom(e|ium)\/(\d+)\./,2))||null;else if(t.RTCPeerConnection&&n.userAgent.match(/AppleWebKit\/(\d+)\./))e.browser="safari",e.version=parseInt(Y(n.userAgent,/AppleWebKit\/(\d+)\./,1)),e.supportsUnifiedPlan=t.RTCRtpTransceiver&&"currentDirection"in t.RTCRtpTransceiver.prototype,e._safariVersion=Y(n.userAgent,/Version\/(\d+(\.?\d+))/,1);else return e.browser="Not a supported browser.",e;return e}function yn(t){return Object.prototype.toString.call(t)==="[object Object]"}function dt(t){return yn(t)?Object.keys(t).reduce(function(e,n){let r=yn(t[n]),o=r?dt(t[n]):t[n],i=r&&!Object.keys(o).length;return o===void 0||i?e:Object.assign(e,{[n]:o})},{}):t}function pt(t,e,n){!e||n.has(e.id)||(n.set(e.id,e),Object.keys(e).forEach(r=>{r.endsWith("Id")?pt(t,t.get(e[r]),n):r.endsWith("Ids")&&e[r].forEach(o=>{pt(t,t.get(o),n)})}))}function ft(t,e,n){let r=n?"outbound-rtp":"inbound-rtp",o=new Map;if(e===null)return o;let i=[];return t.forEach(s=>{s.type==="track"&&s.trackIdentifier===e.id&&i.push(s)}),i.forEach(s=>{t.forEach(a=>{a.type===r&&a.trackId===s.id&&pt(t,a,o)})}),o}var Ie={};ne(Ie,{fixNegotiationNeeded:()=>vt,shimAddTrackRemoveTrack:()=>yt,shimAddTrackRemoveTrackWithNative:()=>Tn,shimGetSendersWithDtmf:()=>mt,shimGetUserMedia:()=>Pe,shimMediaStream:()=>ut,shimOnTrack:()=>ht,shimPeerConnection:()=>Me,shimSenderReceiverGetStats:()=>gt});var Sn=ie;function Pe(t,e){if(e.version>=64)return;let n=t&&t.navigator;if(!n.mediaDevices)return;let r=function(a){if(typeof a!="object"||a.mandatory||a.optional)return a;let c={};return Object.keys(a).forEach(l=>{if(l==="require"||l==="advanced"||l==="mediaSource")return;let p=typeof a[l]=="object"?a[l]:{ideal:a[l]};p.exact!==void 0&&typeof p.exact=="number"&&(p.min=p.max=p.exact);let d=function(f,m){return f?f+m.charAt(0).toUpperCase()+m.slice(1):m==="deviceId"?"sourceId":m};if(p.ideal!==void 0){c.optional=c.optional||[];let f={};typeof p.ideal=="number"?(f[d("min",l)]=p.ideal,c.optional.push(f),f={},f[d("max",l)]=p.ideal,c.optional.push(f)):(f[d("",l)]=p.ideal,c.optional.push(f))}p.exact!==void 0&&typeof p.exact!="number"?(c.mandatory=c.mandatory||{},c.mandatory[d("",l)]=p.exact):["min","max"].forEach(f=>{p[f]!==void 0&&(c.mandatory=c.mandatory||{},c.mandatory[d(f,l)]=p[f])})}),a.advanced&&(c.optional=(c.optional||[]).concat(a.advanced)),c},o=function(a,c){if(e.version>=61)return c(a);if(a=JSON.parse(JSON.stringify(a)),a&&typeof a.audio=="object"){let l=function(p,d,f){d in p&&!(f in p)&&(p[f]=p[d],delete p[d])};a=JSON.parse(JSON.stringify(a)),l(a.audio,"autoGainControl","googAutoGainControl"),l(a.audio,"noiseSuppression","googNoiseSuppression"),a.audio=r(a.audio)}if(a&&typeof a.video=="object"){let l=a.video.facingMode;l=l&&(typeof l=="object"?l:{ideal:l});let p=e.version<66;if(l&&(l.exact==="user"||l.exact==="environment"||l.ideal==="user"||l.ideal==="environment")&&!(n.mediaDevices.getSupportedConstraints&&n.mediaDevices.getSupportedConstraints().facingMode&&!p)){delete a.video.facingMode;let d;if(l.exact==="environment"||l.ideal==="environment"?d=["back","rear"]:(l.exact==="user"||l.ideal==="user")&&(d=["front"]),d)return n.mediaDevices.enumerateDevices().then(f=>{f=f.filter(h=>h.kind==="videoinput");let m=f.find(h=>d.some(y=>h.label.toLowerCase().includes(y)));return!m&&f.length&&d.includes("back")&&(m=f[f.length-1]),m&&(a.video.deviceId=l.exact?{exact:m.deviceId}:{ideal:m.deviceId}),a.video=r(a.video),Sn("chrome: "+JSON.stringify(a)),c(a)})}a.video=r(a.video)}return Sn("chrome: "+JSON.stringify(a)),c(a)},i=function(a){return e.version>=64?a:{name:{PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"}[a.name]||a.name,message:a.message,constraint:a.constraint||a.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}},s=function(a,c,l){o(a,p=>{n.webkitGetUserMedia(p,c,d=>{l&&l(i(d))})})};if(n.getUserMedia=s.bind(n),n.mediaDevices.getUserMedia){let a=n.mediaDevices.getUserMedia.bind(n.mediaDevices);n.mediaDevices.getUserMedia=function(c){return o(c,l=>a(l).then(p=>{if(l.audio&&!p.getAudioTracks().length||l.video&&!p.getVideoTracks().length)throw p.getTracks().forEach(d=>{d.stop()}),new DOMException("","NotFoundError");return p},p=>Promise.reject(i(p))))}}}function ut(t){t.MediaStream=t.MediaStream||t.webkitMediaStream}function ht(t,e){if(!(e.version>102))if(typeof t=="object"&&t.RTCPeerConnection&&!("ontrack"in t.RTCPeerConnection.prototype)){Object.defineProperty(t.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(r){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=r)},enumerable:!0,configurable:!0});let n=t.RTCPeerConnection.prototype.setRemoteDescription;t.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=o=>{o.stream.addEventListener("addtrack",i=>{let s;t.RTCPeerConnection.prototype.getReceivers?s=this.getReceivers().find(c=>c.track&&c.track.id===i.track.id):s={track:i.track};let a=new Event("track");a.track=i.track,a.receiver=s,a.transceiver={receiver:s},a.streams=[o.stream],this.dispatchEvent(a)}),o.stream.getTracks().forEach(i=>{let s;t.RTCPeerConnection.prototype.getReceivers?s=this.getReceivers().find(c=>c.track&&c.track.id===i.id):s={track:i};let a=new Event("track");a.track=i,a.receiver=s,a.transceiver={receiver:s},a.streams=[o.stream],this.dispatchEvent(a)})},this.addEventListener("addstream",this._ontrackpoly)),n.apply(this,arguments)}}else D(t,"track",n=>(n.transceiver||Object.defineProperty(n,"transceiver",{value:{receiver:n.receiver}}),n))}function mt(t){if(typeof t=="object"&&t.RTCPeerConnection&&!("getSenders"in t.RTCPeerConnection.prototype)&&"createDTMFSender"in t.RTCPeerConnection.prototype){let e=function(o,i){return{track:i,get dtmf(){return this._dtmf===void 0&&(i.kind==="audio"?this._dtmf=o.createDTMFSender(i):this._dtmf=null),this._dtmf},_pc:o}};if(!t.RTCPeerConnection.prototype.getSenders){t.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let o=t.RTCPeerConnection.prototype.addTrack;t.RTCPeerConnection.prototype.addTrack=function(a,c){let l=o.apply(this,arguments);return l||(l=e(this,a),this._senders.push(l)),l};let i=t.RTCPeerConnection.prototype.removeTrack;t.RTCPeerConnection.prototype.removeTrack=function(a){i.apply(this,arguments);let c=this._senders.indexOf(a);c!==-1&&this._senders.splice(c,1)}}let n=t.RTCPeerConnection.prototype.addStream;t.RTCPeerConnection.prototype.addStream=function(i){this._senders=this._senders||[],n.apply(this,[i]),i.getTracks().forEach(s=>{this._senders.push(e(this,s))})};let r=t.RTCPeerConnection.prototype.removeStream;t.RTCPeerConnection.prototype.removeStream=function(i){this._senders=this._senders||[],r.apply(this,[i]),i.getTracks().forEach(s=>{let a=this._senders.find(c=>c.track===s);a&&this._senders.splice(this._senders.indexOf(a),1)})}}else if(typeof t=="object"&&t.RTCPeerConnection&&"getSenders"in t.RTCPeerConnection.prototype&&"createDTMFSender"in t.RTCPeerConnection.prototype&&t.RTCRtpSender&&!("dtmf"in t.RTCRtpSender.prototype)){let e=t.RTCPeerConnection.prototype.getSenders;t.RTCPeerConnection.prototype.getSenders=function(){let r=e.apply(this,[]);return r.forEach(o=>o._pc=this),r},Object.defineProperty(t.RTCRtpSender.prototype,"dtmf",{get(){return this._dtmf===void 0&&(this.track.kind==="audio"?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function gt(t,e){if(e.version>=67||!(typeof t=="object"&&t.RTCPeerConnection&&t.RTCRtpSender&&t.RTCRtpReceiver))return;if(!("getStats"in t.RTCRtpSender.prototype)){let r=t.RTCPeerConnection.prototype.getSenders;r&&(t.RTCPeerConnection.prototype.getSenders=function(){let s=r.apply(this,[]);return s.forEach(a=>a._pc=this),s});let o=t.RTCPeerConnection.prototype.addTrack;o&&(t.RTCPeerConnection.prototype.addTrack=function(){let s=o.apply(this,arguments);return s._pc=this,s}),t.RTCRtpSender.prototype.getStats=function(){let s=this;return this._pc.getStats().then(a=>ft(a,s.track,!0))}}if(!("getStats"in t.RTCRtpReceiver.prototype)){let r=t.RTCPeerConnection.prototype.getReceivers;r&&(t.RTCPeerConnection.prototype.getReceivers=function(){let i=r.apply(this,[]);return i.forEach(s=>s._pc=this),i}),D(t,"track",o=>(o.receiver._pc=o.srcElement,o)),t.RTCRtpReceiver.prototype.getStats=function(){let i=this;return this._pc.getStats().then(s=>ft(s,i.track,!1))}}if(!("getStats"in t.RTCRtpSender.prototype&&"getStats"in t.RTCRtpReceiver.prototype))return;let n=t.RTCPeerConnection.prototype.getStats;t.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof t.MediaStreamTrack){let o=arguments[0],i,s,a;return this.getSenders().forEach(c=>{c.track===o&&(i?a=!0:i=c)}),this.getReceivers().forEach(c=>(c.track===o&&(s?a=!0:s=c),c.track===o)),a||i&&s?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):i?i.getStats():s?s.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return n.apply(this,arguments)}}function Tn(t){t.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(s=>this._shimmedLocalStreams[s][0])};let e=t.RTCPeerConnection.prototype.addTrack;t.RTCPeerConnection.prototype.addTrack=function(s,a){if(!a)return e.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let c=e.apply(this,arguments);return this._shimmedLocalStreams[a.id]?this._shimmedLocalStreams[a.id].indexOf(c)===-1&&this._shimmedLocalStreams[a.id].push(c):this._shimmedLocalStreams[a.id]=[a,c],c};let n=t.RTCPeerConnection.prototype.addStream;t.RTCPeerConnection.prototype.addStream=function(s){this._shimmedLocalStreams=this._shimmedLocalStreams||{},s.getTracks().forEach(l=>{if(this.getSenders().find(d=>d.track===l))throw new DOMException("Track already exists.","InvalidAccessError")});let a=this.getSenders();n.apply(this,arguments);let c=this.getSenders().filter(l=>a.indexOf(l)===-1);this._shimmedLocalStreams[s.id]=[s].concat(c)};let r=t.RTCPeerConnection.prototype.removeStream;t.RTCPeerConnection.prototype.removeStream=function(s){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[s.id],r.apply(this,arguments)};let o=t.RTCPeerConnection.prototype.removeTrack;t.RTCPeerConnection.prototype.removeTrack=function(s){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},s&&Object.keys(this._shimmedLocalStreams).forEach(a=>{let c=this._shimmedLocalStreams[a].indexOf(s);c!==-1&&this._shimmedLocalStreams[a].splice(c,1),this._shimmedLocalStreams[a].length===1&&delete this._shimmedLocalStreams[a]}),o.apply(this,arguments)}}function yt(t,e){if(!t.RTCPeerConnection)return;if(t.RTCPeerConnection.prototype.addTrack&&e.version>=65)return Tn(t);let n=t.RTCPeerConnection.prototype.getLocalStreams;t.RTCPeerConnection.prototype.getLocalStreams=function(){let p=n.apply(this);return this._reverseStreams=this._reverseStreams||{},p.map(d=>this._reverseStreams[d.id])};let r=t.RTCPeerConnection.prototype.addStream;t.RTCPeerConnection.prototype.addStream=function(p){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},p.getTracks().forEach(d=>{if(this.getSenders().find(m=>m.track===d))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[p.id]){let d=new t.MediaStream(p.getTracks());this._streams[p.id]=d,this._reverseStreams[d.id]=p,p=d}r.apply(this,[p])};let o=t.RTCPeerConnection.prototype.removeStream;t.RTCPeerConnection.prototype.removeStream=function(p){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},o.apply(this,[this._streams[p.id]||p]),delete this._reverseStreams[this._streams[p.id]?this._streams[p.id].id:p.id],delete this._streams[p.id]},t.RTCPeerConnection.prototype.addTrack=function(p,d){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let f=[].slice.call(arguments,1);if(f.length!==1||!f[0].getTracks().find(y=>y===p))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(y=>y.track===p))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let h=this._streams[d.id];if(h)h.addTrack(p),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let y=new t.MediaStream([p]);this._streams[d.id]=y,this._reverseStreams[y.id]=d,this.addStream(y)}return this.getSenders().find(y=>y.track===p)};function i(l,p){let d=p.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let m=l._reverseStreams[f],h=l._streams[m.id];d=d.replace(new RegExp(h.id,"g"),m.id)}),new RTCSessionDescription({type:p.type,sdp:d})}function s(l,p){let d=p.sdp;return Object.keys(l._reverseStreams||[]).forEach(f=>{let m=l._reverseStreams[f],h=l._streams[m.id];d=d.replace(new RegExp(m.id,"g"),h.id)}),new RTCSessionDescription({type:p.type,sdp:d})}["createOffer","createAnswer"].forEach(function(l){let p=t.RTCPeerConnection.prototype[l],d={[l](){let f=arguments;return arguments.length&&typeof arguments[0]=="function"?p.apply(this,[h=>{let y=i(this,h);f[0].apply(null,[y])},h=>{f[1]&&f[1].apply(null,h)},arguments[2]]):p.apply(this,arguments).then(h=>i(this,h))}};t.RTCPeerConnection.prototype[l]=d[l]});let a=t.RTCPeerConnection.prototype.setLocalDescription;t.RTCPeerConnection.prototype.setLocalDescription=function(){return!arguments.length||!arguments[0].type?a.apply(this,arguments):(arguments[0]=s(this,arguments[0]),a.apply(this,arguments))};let c=Object.getOwnPropertyDescriptor(t.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(t.RTCPeerConnection.prototype,"localDescription",{get(){let l=c.get.apply(this);return l.type===""?l:i(this,l)}}),t.RTCPeerConnection.prototype.removeTrack=function(p){if(this.signalingState==="closed")throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!p._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(!(p._pc===this))throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{};let f;Object.keys(this._streams).forEach(m=>{this._streams[m].getTracks().find(y=>p.track===y)&&(f=this._streams[m])}),f&&(f.getTracks().length===1?this.removeStream(this._reverseStreams[f.id]):f.removeTrack(p.track),this.dispatchEvent(new Event("negotiationneeded")))}}function Me(t,e){!t.RTCPeerConnection&&t.webkitRTCPeerConnection&&(t.RTCPeerConnection=t.webkitRTCPeerConnection),t.RTCPeerConnection&&e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(n){let r=t.RTCPeerConnection.prototype[n],o={[n](){return arguments[0]=new(n==="addIceCandidate"?t.RTCIceCandidate:t.RTCSessionDescription)(arguments[0]),r.apply(this,arguments)}};t.RTCPeerConnection.prototype[n]=o[n]})}function vt(t,e){e.version>102||D(t,"negotiationneeded",n=>{let r=n.target;if(!((e.version<72||r.getConfiguration&&r.getConfiguration().sdpSemantics==="plan-b")&&r.signalingState!=="stable"))return n})}var Oe={};ne(Oe,{shimAddTransceiver:()=>kt,shimCreateAnswer:()=>Pt,shimCreateOffer:()=>Rt,shimGetDisplayMedia:()=>kn,shimGetParameters:()=>Et,shimGetStats:()=>Ct,shimGetUserMedia:()=>Le,shimOnTrack:()=>bt,shimPeerConnection:()=>De,shimRTCDataChannel:()=>Tt,shimReceiverGetStats:()=>_t,shimRemoveStream:()=>St,shimSenderGetStats:()=>xt});function Le(t,e){let n=t&&t.navigator;if(!n.mediaDevices)return;let r=t&&t.MediaStreamTrack;if(n.getUserMedia=function(o,i,s){W("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),n.mediaDevices.getUserMedia(o).then(i,s)},!(e.version>55&&"autoGainControl"in n.mediaDevices.getSupportedConstraints())){let o=function(s,a,c){a in s&&!(c in s)&&(s[c]=s[a],delete s[a])},i=n.mediaDevices.getUserMedia.bind(n.mediaDevices);if(n.mediaDevices.getUserMedia=function(s){return typeof s=="object"&&typeof s.audio=="object"&&(s=JSON.parse(JSON.stringify(s)),o(s.audio,"autoGainControl","mozAutoGainControl"),o(s.audio,"noiseSuppression","mozNoiseSuppression")),i(s)},r&&r.prototype.getSettings){let s=r.prototype.getSettings;r.prototype.getSettings=function(){let a=s.apply(this,arguments);return o(a,"mozAutoGainControl","autoGainControl"),o(a,"mozNoiseSuppression","noiseSuppression"),a}}if(r&&r.prototype.applyConstraints){let s=r.prototype.applyConstraints;r.prototype.applyConstraints=function(a){return this.kind==="audio"&&typeof a=="object"&&(a=JSON.parse(JSON.stringify(a)),o(a,"autoGainControl","mozAutoGainControl"),o(a,"noiseSuppression","mozNoiseSuppression")),s.apply(this,[a])}}}}function kn(t,e){t.navigator.mediaDevices&&(t.navigator.mediaDevices&&"getDisplayMedia"in t.navigator.mediaDevices||(t.navigator.mediaDevices.getDisplayMedia=function(r){if(!(r&&r.video)){let o=new DOMException("getDisplayMedia without video constraints is undefined");return o.name="NotFoundError",o.code=8,Promise.reject(o)}return r.video===!0?r.video={mediaSource:e}:r.video.mediaSource=e,t.navigator.mediaDevices.getUserMedia(r)}))}function bt(t){typeof t=="object"&&t.RTCTrackEvent&&"receiver"in t.RTCTrackEvent.prototype&&!("transceiver"in t.RTCTrackEvent.prototype)&&Object.defineProperty(t.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function De(t,e){typeof t!="object"||!(t.RTCPeerConnection||t.mozRTCPeerConnection)||(!t.RTCPeerConnection&&t.mozRTCPeerConnection&&(t.RTCPeerConnection=t.mozRTCPeerConnection),e.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(n){let r=t.RTCPeerConnection.prototype[n],o={[n](){return arguments[0]=new(n==="addIceCandidate"?t.RTCIceCandidate:t.RTCSessionDescription)(arguments[0]),r.apply(this,arguments)}};t.RTCPeerConnection.prototype[n]=o[n]}))}function Ct(t,e){if(typeof t!="object"||!(t.RTCPeerConnection||t.mozRTCPeerConnection)||e.version>=151)return;let n={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},r=t.RTCPeerConnection.prototype.getStats;t.RTCPeerConnection.prototype.getStats=function(){let[i,s,a]=arguments;return this.signalingState==="closed"?Promise.resolve(new Map):r.apply(this,[i||null]).then(c=>{if(e.version<53&&!s)try{c.forEach(l=>{l.type=n[l.type]||l.type})}catch(l){if(l.name!=="TypeError")throw l;c.forEach((p,d)=>{c.set(d,Object.assign({},p,{type:n[p.type]||p.type}))})}return c}).then(s,a)}}function xt(t){if(!(typeof t=="object"&&t.RTCPeerConnection&&t.RTCRtpSender)||t.RTCRtpSender&&"getStats"in t.RTCRtpSender.prototype)return;let e=t.RTCPeerConnection.prototype.getSenders;e&&(t.RTCPeerConnection.prototype.getSenders=function(){let o=e.apply(this,[]);return o.forEach(i=>i._pc=this),o});let n=t.RTCPeerConnection.prototype.addTrack;n&&(t.RTCPeerConnection.prototype.addTrack=function(){let o=n.apply(this,arguments);return o._pc=this,o}),t.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function _t(t){if(!(typeof t=="object"&&t.RTCPeerConnection&&t.RTCRtpSender)||t.RTCRtpSender&&"getStats"in t.RTCRtpReceiver.prototype)return;let e=t.RTCPeerConnection.prototype.getReceivers;e&&(t.RTCPeerConnection.prototype.getReceivers=function(){let r=e.apply(this,[]);return r.forEach(o=>o._pc=this),r}),D(t,"track",n=>(n.receiver._pc=n.srcElement,n)),t.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function St(t){!t.RTCPeerConnection||"removeStream"in t.RTCPeerConnection.prototype||(t.RTCPeerConnection.prototype.removeStream=function(n){W("removeStream","removeTrack"),this.getSenders().forEach(r=>{r.track&&n.getTracks().includes(r.track)&&this.removeTrack(r)})})}function Tt(t){t.DataChannel&&!t.RTCDataChannel&&(t.RTCDataChannel=t.DataChannel)}function kt(t,e){if(!(typeof t=="object"&&t.RTCPeerConnection)||e.version>=110)return;let n=t.RTCPeerConnection.prototype.addTransceiver;n&&(t.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let o=arguments[1]&&arguments[1].sendEncodings;o===void 0&&(o=[]),o=[...o];let i=o.length>0;i&&o.forEach(a=>{if("rid"in a&&!/^[a-z0-9]{0,16}$/i.test(a.rid))throw new TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in a&&!(parseFloat(a.scaleResolutionDownBy)>=1))throw new RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in a&&!(parseFloat(a.maxFramerate)>=0))throw new RangeError("max_framerate must be >= 0.0")});let s=n.apply(this,arguments);if(i){let{sender:a}=s,c=a.getParameters();(!("encodings"in c)||c.encodings.length===1&&Object.keys(c.encodings[0]).length===0)&&(c.encodings=o,a.sendEncodings=o,this.setParametersPromises.push(a.setParameters(c).then(()=>{delete a.sendEncodings}).catch(()=>{delete a.sendEncodings})))}return s})}function Et(t,e){if(!(typeof t=="object"&&t.RTCRtpSender)||e.version>=110)return;let n=t.RTCRtpSender.prototype.getParameters;n&&(t.RTCRtpSender.prototype.getParameters=function(){let o=n.apply(this,arguments);return"encodings"in o||(o.encodings=[].concat(this.sendEncodings||[{}])),o})}function Rt(t,e){if(!(typeof t=="object"&&t.RTCPeerConnection)||e.version>=110)return;let n=t.RTCPeerConnection.prototype.createOffer;t.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>n.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):n.apply(this,arguments)}}function Pt(t,e){if(!(typeof t=="object"&&t.RTCPeerConnection)||e.version>=110)return;let n=t.RTCPeerConnection.prototype.createAnswer;t.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>n.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):n.apply(this,arguments)}}var Ae={};ne(Ae,{shimAudioContext:()=>Bt,shimCallbacksAPI:()=>Lt,shimConstraints:()=>En,shimCreateOfferLegacy:()=>wt,shimGetUserMedia:()=>Dt,shimLocalStreamsAPI:()=>Mt,shimRTCIceServerUrls:()=>Ot,shimRemoteStreamsAPI:()=>It,shimTrackEventTransceiver:()=>At});function Mt(t){if(!(typeof t!="object"||!t.RTCPeerConnection)){if("getLocalStreams"in t.RTCPeerConnection.prototype||(t.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in t.RTCPeerConnection.prototype)){let e=t.RTCPeerConnection.prototype.addTrack;t.RTCPeerConnection.prototype.addStream=function(r){this._localStreams||(this._localStreams=[]),this._localStreams.includes(r)||this._localStreams.push(r),r.getAudioTracks().forEach(o=>e.call(this,o,r)),r.getVideoTracks().forEach(o=>e.call(this,o,r))},t.RTCPeerConnection.prototype.addTrack=function(r,...o){return o&&o.forEach(i=>{this._localStreams?this._localStreams.includes(i)||this._localStreams.push(i):this._localStreams=[i]}),e.apply(this,arguments)}}"removeStream"in t.RTCPeerConnection.prototype||(t.RTCPeerConnection.prototype.removeStream=function(n){this._localStreams||(this._localStreams=[]);let r=this._localStreams.indexOf(n);if(r===-1)return;this._localStreams.splice(r,1);let o=n.getTracks();this.getSenders().forEach(i=>{o.includes(i.track)&&this.removeTrack(i)})})}}function It(t){if(!(typeof t!="object"||!t.RTCPeerConnection)&&("getRemoteStreams"in t.RTCPeerConnection.prototype||(t.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in t.RTCPeerConnection.prototype))){Object.defineProperty(t.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(n){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=n),this.addEventListener("track",this._onaddstreampoly=r=>{r.streams.forEach(o=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(o))return;this._remoteStreams.push(o);let i=new Event("addstream");i.stream=o,this.dispatchEvent(i)})})}});let e=t.RTCPeerConnection.prototype.setRemoteDescription;t.RTCPeerConnection.prototype.setRemoteDescription=function(){let r=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(o){o.streams.forEach(i=>{if(r._remoteStreams||(r._remoteStreams=[]),r._remoteStreams.indexOf(i)>=0)return;r._remoteStreams.push(i);let s=new Event("addstream");s.stream=i,r.dispatchEvent(s)})}),e.apply(r,arguments)}}}function Lt(t){if(typeof t!="object"||!t.RTCPeerConnection)return;let e=t.RTCPeerConnection.prototype,n=e.createOffer,r=e.createAnswer,o=e.setLocalDescription,i=e.setRemoteDescription,s=e.addIceCandidate;e.createOffer=function(l,p){let d=arguments.length>=2?arguments[2]:arguments[0],f=n.apply(this,[d]);return p?(f.then(l,p),Promise.resolve()):f},e.createAnswer=function(l,p){let d=arguments.length>=2?arguments[2]:arguments[0],f=r.apply(this,[d]);return p?(f.then(l,p),Promise.resolve()):f};let a=function(c,l,p){let d=o.apply(this,[c]);return p?(d.then(l,p),Promise.resolve()):d};e.setLocalDescription=a,a=function(c,l,p){let d=i.apply(this,[c]);return p?(d.then(l,p),Promise.resolve()):d},e.setRemoteDescription=a,a=function(c,l,p){let d=s.apply(this,[c]);return p?(d.then(l,p),Promise.resolve()):d},e.addIceCandidate=a}function Dt(t){let e=t&&t.navigator;if(e.mediaDevices&&e.mediaDevices.getUserMedia){let n=e.mediaDevices,r=n.getUserMedia.bind(n);e.mediaDevices.getUserMedia=o=>r(En(o))}!e.getUserMedia&&e.mediaDevices&&e.mediaDevices.getUserMedia&&(e.getUserMedia=function(r,o,i){e.mediaDevices.getUserMedia(r).then(o,i)}.bind(e))}function En(t){return t&&t.video!==void 0?Object.assign({},t,{video:dt(t.video)}):t}function Ot(t){if(!t.RTCPeerConnection)return;let e=t.RTCPeerConnection;t.RTCPeerConnection=function(r,o){if(r&&r.iceServers){let i=[];for(let s=0;s<r.iceServers.length;s++){let a=r.iceServers[s];a.urls===void 0&&a.url?(W("RTCIceServer.url","RTCIceServer.urls"),a=JSON.parse(JSON.stringify(a)),a.urls=a.url,delete a.url,i.push(a)):i.push(r.iceServers[s])}r.iceServers=i}return new e(r,o)},t.RTCPeerConnection.prototype=e.prototype,"generateCertificate"in e&&Object.defineProperty(t.RTCPeerConnection,"generateCertificate",{get(){return e.generateCertificate}})}function At(t){typeof t=="object"&&t.RTCTrackEvent&&"receiver"in t.RTCTrackEvent.prototype&&!("transceiver"in t.RTCTrackEvent.prototype)&&Object.defineProperty(t.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function wt(t){let e=t.RTCPeerConnection.prototype.createOffer;t.RTCPeerConnection.prototype.createOffer=function(r){if(r){typeof r.offerToReceiveAudio<"u"&&(r.offerToReceiveAudio=!!r.offerToReceiveAudio);let o=this.getTransceivers().find(s=>s.receiver.track.kind==="audio");r.offerToReceiveAudio===!1&&o?o.direction==="sendrecv"?o.setDirection?o.setDirection("sendonly"):o.direction="sendonly":o.direction==="recvonly"&&(o.setDirection?o.setDirection("inactive"):o.direction="inactive"):r.offerToReceiveAudio===!0&&!o&&this.addTransceiver("audio",{direction:"recvonly"}),typeof r.offerToReceiveVideo<"u"&&(r.offerToReceiveVideo=!!r.offerToReceiveVideo);let i=this.getTransceivers().find(s=>s.receiver.track.kind==="video");r.offerToReceiveVideo===!1&&i?i.direction==="sendrecv"?i.setDirection?i.setDirection("sendonly"):i.direction="sendonly":i.direction==="recvonly"&&(i.setDirection?i.setDirection("inactive"):i.direction="inactive"):r.offerToReceiveVideo===!0&&!i&&this.addTransceiver("video",{direction:"recvonly"})}return e.apply(this,arguments)}}function Bt(t){typeof t!="object"||t.AudioContext||(t.AudioContext=t.webkitAudioContext)}var jt={};ne(jt,{removeExtmapAllowMixed:()=>Ne,shimAddIceCandidateNullOrEmpty:()=>le,shimConnectionState:()=>Be,shimMaxMessageSize:()=>ae,shimParameterlessSetLocalDescription:()=>pe,shimRTCIceCandidate:()=>se,shimRTCIceCandidateRelayProtocol:()=>we,shimSendThrowTypeError:()=>ce});var q=cn(Ut());function se(t){if(!t.RTCIceCandidate||t.RTCIceCandidate&&"foundation"in t.RTCIceCandidate.prototype)return;let e=t.RTCIceCandidate;t.RTCIceCandidate=function(r){if(typeof r=="object"&&r.candidate&&r.candidate.indexOf("a=")===0&&(r=JSON.parse(JSON.stringify(r)),r.candidate=r.candidate.substring(2)),r.candidate&&r.candidate.length){let o=new e(r),i=q.default.parseCandidate(r.candidate);for(let s in i)s in o||Object.defineProperty(o,s,{value:i[s]});return o.toJSON=function(){return{candidate:o.candidate,sdpMid:o.sdpMid,sdpMLineIndex:o.sdpMLineIndex,usernameFragment:o.usernameFragment}},o}return new e(r)},t.RTCIceCandidate.prototype=e.prototype,D(t,"icecandidate",n=>(n.candidate&&Object.defineProperty(n,"candidate",{value:new t.RTCIceCandidate(n.candidate),writable:"false"}),n))}function we(t){!t.RTCIceCandidate||t.RTCIceCandidate&&"relayProtocol"in t.RTCIceCandidate.prototype||D(t,"icecandidate",e=>{if(e.candidate){let n=q.default.parseCandidate(e.candidate.candidate);n.type==="relay"&&(e.candidate.relayProtocol={0:"tls",1:"tcp",2:"udp"}[n.priority>>24])}return e})}function ae(t,e){if(!t.RTCPeerConnection||e.browser==="chrome"&&e.version>102||e.browser==="firefox"&&e.version>=113)return;"sctp"in t.RTCPeerConnection.prototype||Object.defineProperty(t.RTCPeerConnection.prototype,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp}});let n=function(a){if(!a||!a.sdp)return!1;let c=q.default.splitSections(a.sdp);return c.shift(),c.some(l=>{let p=q.default.parseMLine(l);return p&&p.kind==="application"&&p.protocol.indexOf("SCTP")!==-1})},r=function(a){let c=a.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(c===null||c.length<2)return-1;let l=parseInt(c[1],10);return l!==l?-1:l},o=function(a){let c=65536;return e.browser==="firefox"&&(e.version<57?a===-1?c=16384:c=2147483637:e.version<60?c=e.version===57?65535:65536:c=2147483637),c},i=function(a,c){let l=65536;e.browser==="firefox"&&e.version===57&&(l=65535);let p=q.default.matchPrefix(a.sdp,"a=max-message-size:");return p.length>0?l=parseInt(p[0].substring(19),10):e.browser==="firefox"&&c!==-1&&(l=2147483637),l},s=t.RTCPeerConnection.prototype.setRemoteDescription;t.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,e.browser==="chrome"&&e.version>=76){let{sdpSemantics:c}=this.getConfiguration();c==="plan-b"&&Object.defineProperty(this,"sctp",{get(){return typeof this._sctp>"u"?null:this._sctp},enumerable:!0,configurable:!0})}if(n(arguments[0])){let c=r(arguments[0]),l=o(c),p=i(arguments[0],c),d;l===0&&p===0?d=Number.POSITIVE_INFINITY:l===0||p===0?d=Math.max(l,p):d=Math.min(l,p);let f={};Object.defineProperty(f,"maxMessageSize",{get(){return d}}),this._sctp=f}return s.apply(this,arguments)}}function ce(t,e){if(!(t.RTCPeerConnection&&"createDataChannel"in t.RTCPeerConnection.prototype)||e.browser==="chrome"&&e.version>=149||e.browser==="firefox"&&e.version>60)return;function n(o,i){let s=o.send;o.send=function(){let c=arguments[0],l=c.length||c.size||c.byteLength;if(o.readyState==="open"&&i.sctp&&l>i.sctp.maxMessageSize)throw new TypeError("Message too large (can send a maximum of "+i.sctp.maxMessageSize+" bytes)");return s.apply(o,arguments)}}let r=t.RTCPeerConnection.prototype.createDataChannel;t.RTCPeerConnection.prototype.createDataChannel=function(){let i=r.apply(this,arguments);return n(i,this),i},D(t,"datachannel",o=>(n(o.channel,o.target),o))}function Be(t){if(!t.RTCPeerConnection||"connectionState"in t.RTCPeerConnection.prototype)return;let e=t.RTCPeerConnection.prototype;Object.defineProperty(e,"connectionState",{get(){return{completed:"connected",checking:"connecting"}[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(e,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(n){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),n&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=n)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(n=>{let r=e[n];e[n]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=o=>{let i=o.target;if(i._lastConnectionState!==i.connectionState){i._lastConnectionState=i.connectionState;let s=new Event("connectionstatechange",o);i.dispatchEvent(s)}return o},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),r.apply(this,arguments)}})}function Ne(t,e){if(!t.RTCPeerConnection||e.browser==="chrome"&&e.version>=71||e.browser==="safari"&&e._safariVersion>=13.1)return;let n=t.RTCPeerConnection.prototype.setRemoteDescription;t.RTCPeerConnection.prototype.setRemoteDescription=function(o){if(o&&o.sdp&&o.sdp.indexOf(`
a=extmap-allow-mixed`)!==-1){let i=o.sdp.split(`
`).filter(s=>s.trim()!=="a=extmap-allow-mixed").join(`
`);t.RTCSessionDescription&&o instanceof t.RTCSessionDescription?arguments[0]=new t.RTCSessionDescription({type:o.type,sdp:i}):o.sdp=i}return n.apply(this,arguments)}}function le(t,e){if(!(t.RTCPeerConnection&&t.RTCPeerConnection.prototype))return;let n=t.RTCPeerConnection.prototype.addIceCandidate;!n||n.length===0||(t.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?(e.browser==="chrome"&&e.version<78||e.browser==="firefox"&&e.version<68||e.browser==="safari")&&arguments[0]&&arguments[0].candidate===""?Promise.resolve():n.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function pe(t,e){if(!(t.RTCPeerConnection&&t.RTCPeerConnection.prototype))return;let n=t.RTCPeerConnection.prototype.setLocalDescription;!n||n.length===0||(t.RTCPeerConnection.prototype.setLocalDescription=function(){let o=arguments[0]||{};if(typeof o!="object"||o.type&&o.sdp)return n.apply(this,arguments);if(o={type:o.type,sdp:o.sdp},!o.type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":o.type="offer";break;default:o.type="answer";break}return o.sdp||o.type!=="offer"&&o.type!=="answer"?n.apply(this,[o]):(o.type==="offer"?this.createOffer:this.createAnswer).apply(this).then(s=>n.apply(this,[s]))})}var Tr=cn(Ut());function Rn({window:t}={},e={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let n=ie,r=_n(t),o={browserDetails:r,commonShim:jt,extractVersion:Y,disableLog:Cn,disableWarnings:xn,sdp:Tr};switch(r.browser){case"chrome":if(!Ie||!Me||!e.shimChrome)return n("Chrome shim is not included in this adapter release."),o;if(r.version===null)return n("Chrome shim can not determine version, not shimming."),o;n("adapter.js shimming chrome."),o.browserShim=Ie,le(t,r),pe(t,r),Pe(t,r),ut(t,r),Me(t,r),ht(t,r),yt(t,r),mt(t,r),gt(t,r),vt(t,r),se(t,r),we(t,r),Be(t,r),ae(t,r),ce(t,r),Ne(t,r);break;case"firefox":if(!Oe||!De||!e.shimFirefox)return n("Firefox shim is not included in this adapter release."),o;n("adapter.js shimming firefox."),o.browserShim=Oe,le(t,r),pe(t,r),Le(t,r),De(t,r),Ct(t,r),bt(t,r),St(t,r),xt(t,r),_t(t,r),Tt(t,r),kt(t,r),Et(t,r),Rt(t,r),Pt(t,r),se(t,r),Be(t,r),ae(t,r),ce(t,r);break;case"safari":if(!Ae||!e.shimSafari)return n("Safari shim is not included in this adapter release."),o;n("adapter.js shimming safari."),o.browserShim=Ae,le(t,r),pe(t,r),Ot(t,r),wt(t,r),Lt(t,r),Mt(t,r),It(t,r),At(t,r),Dt(t,r),Bt(t,r),se(t,r),we(t,r),ae(t,r),ce(t,r),Ne(t,r);break;default:n("Unsupported browser!");break}return o}var kr=Rn({window:typeof window>"u"?void 0:window}),Ht=kr;function G(t,e,n,r){Object.defineProperty(t,e,{get:n,set:r,enumerable:!0,configurable:!0})}var je=class{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=e=>{let n=[],r=e.byteLength,o=Math.ceil(r/this.chunkedMTU),i=0,s=0;for(;s<r;){let a=Math.min(r,s+this.chunkedMTU),c=e.slice(s,a),l={__peerData:this._dataCount,n:i,data:c,total:o};n.push(l),s=a,i++}return this._dataCount++,n}}};function Er(t){let e=0;for(let o of t)e+=o.byteLength;let n=new Uint8Array(e),r=0;for(let o of t)n.set(o,r),r+=o.byteLength;return n}var zt=Ht.default||Ht,de=new class{isWebRTCSupported(){return typeof RTCPeerConnection<"u"}isBrowserSupported(){let t=this.getBrowser(),e=this.getVersion();return this.supportedBrowsers.includes(t)?t==="chrome"?e>=this.minChromeVersion:t==="firefox"?e>=this.minFirefoxVersion:t==="safari"?!this.isIOS&&e>=this.minSafariVersion:!1:!1}getBrowser(){return zt.browserDetails.browser}getVersion(){return zt.browserDetails.version||0}isUnifiedPlanSupported(){let t=this.getBrowser(),e=zt.browserDetails.version||0;if(t==="chrome"&&e<this.minChromeVersion)return!1;if(t==="firefox"&&e>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let n,r=!1;try{n=new RTCPeerConnection,n.addTransceiver("audio"),r=!0}catch{}finally{n&&n.close()}return r}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS=typeof navigator<"u"?["iPad","iPhone","iPod"].includes(navigator.platform):!1,this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},Rr=t=>!t||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(t),Mn=()=>Math.random().toString(36).slice(2),Pn={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},$t=class extends je{noop(){}blobToArrayBuffer(e,n){let r=new FileReader;return r.onload=function(o){o.target&&n(o.target.result)},r.readAsArrayBuffer(e),r}binaryStringToArrayBuffer(e){let n=new Uint8Array(e.length);for(let r=0;r<e.length;r++)n[r]=e.charCodeAt(r)&255;return n.buffer}isSecure(){return location.protocol==="https:"}constructor(...e){super(...e),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=Pn,this.browser=de.getBrowser(),this.browserVersion=de.getVersion(),this.pack=lt,this.unpack=ct,this.supports=(function(){let n={browser:de.isBrowserSupported(),webRTC:de.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!n.webRTC)return n;let r;try{r=new RTCPeerConnection(Pn),n.audioVideo=!0;let o;try{o=r.createDataChannel("_PEERJSTEST",{ordered:!0}),n.data=!0,n.reliable=!!o.ordered;try{o.binaryType="blob",n.binaryBlob=!de.isIOS}catch{}}catch{}finally{o&&o.close()}}catch{}finally{r&&r.close()}return n})(),this.validateId=Rr,this.randomToken=Mn}},P=new $t,Pr="PeerJS: ";var Ft=class{get logLevel(){return this._logLevel}set logLevel(e){this._logLevel=e}log(...e){this._logLevel>=3&&this._print(3,...e)}warn(...e){this._logLevel>=2&&this._print(2,...e)}error(...e){this._logLevel>=1&&this._print(1,...e)}setLogFunction(e){this._print=e}_print(e,...n){let r=[Pr,...n];for(let o in r)r[o]instanceof Error&&(r[o]="("+r[o].name+") "+r[o].message);e>=3?console.log(...r):e>=2?console.warn("WARNING",...r):e>=1&&console.error("ERROR",...r)}constructor(){this._logLevel=0}},g=new Ft,en={},Mr=Object.prototype.hasOwnProperty,E="~";function me(){}Object.create&&(me.prototype=Object.create(null),new me().__proto__||(E=!1));function Ir(t,e,n){this.fn=t,this.context=e,this.once=n||!1}function In(t,e,n,r,o){if(typeof n!="function")throw new TypeError("The listener must be a function");var i=new Ir(n,r||t,o),s=E?E+e:e;return t._events[s]?t._events[s].fn?t._events[s]=[t._events[s],i]:t._events[s].push(i):(t._events[s]=i,t._eventsCount++),t}function Ue(t,e){--t._eventsCount===0?t._events=new me:delete t._events[e]}function k(){this._events=new me,this._eventsCount=0}k.prototype.eventNames=function(){var e=[],n,r;if(this._eventsCount===0)return e;for(r in n=this._events)Mr.call(n,r)&&e.push(E?r.slice(1):r);return Object.getOwnPropertySymbols?e.concat(Object.getOwnPropertySymbols(n)):e};k.prototype.listeners=function(e){var n=E?E+e:e,r=this._events[n];if(!r)return[];if(r.fn)return[r.fn];for(var o=0,i=r.length,s=new Array(i);o<i;o++)s[o]=r[o].fn;return s};k.prototype.listenerCount=function(e){var n=E?E+e:e,r=this._events[n];return r?r.fn?1:r.length:0};k.prototype.emit=function(e,n,r,o,i,s){var a=E?E+e:e;if(!this._events[a])return!1;var c=this._events[a],l=arguments.length,p,d;if(c.fn){switch(c.once&&this.removeListener(e,c.fn,void 0,!0),l){case 1:return c.fn.call(c.context),!0;case 2:return c.fn.call(c.context,n),!0;case 3:return c.fn.call(c.context,n,r),!0;case 4:return c.fn.call(c.context,n,r,o),!0;case 5:return c.fn.call(c.context,n,r,o,i),!0;case 6:return c.fn.call(c.context,n,r,o,i,s),!0}for(d=1,p=new Array(l-1);d<l;d++)p[d-1]=arguments[d];c.fn.apply(c.context,p)}else{var f=c.length,m;for(d=0;d<f;d++)switch(c[d].once&&this.removeListener(e,c[d].fn,void 0,!0),l){case 1:c[d].fn.call(c[d].context);break;case 2:c[d].fn.call(c[d].context,n);break;case 3:c[d].fn.call(c[d].context,n,r);break;case 4:c[d].fn.call(c[d].context,n,r,o);break;default:if(!p)for(m=1,p=new Array(l-1);m<l;m++)p[m-1]=arguments[m];c[d].fn.apply(c[d].context,p)}}return!0};k.prototype.on=function(e,n,r){return In(this,e,n,r,!1)};k.prototype.once=function(e,n,r){return In(this,e,n,r,!0)};k.prototype.removeListener=function(e,n,r,o){var i=E?E+e:e;if(!this._events[i])return this;if(!n)return Ue(this,i),this;var s=this._events[i];if(s.fn)s.fn===n&&(!o||s.once)&&(!r||s.context===r)&&Ue(this,i);else{for(var a=0,c=[],l=s.length;a<l;a++)(s[a].fn!==n||o&&!s[a].once||r&&s[a].context!==r)&&c.push(s[a]);c.length?this._events[i]=c.length===1?c[0]:c:Ue(this,i)}return this};k.prototype.removeAllListeners=function(e){var n;return e?(n=E?E+e:e,this._events[n]&&Ue(this,n)):(this._events=new me,this._eventsCount=0),this};k.prototype.off=k.prototype.removeListener;k.prototype.addListener=k.prototype.on;k.prefixed=E;k.EventEmitter=k;en=k;var K={};G(K,"ConnectionType",()=>N);G(K,"PeerErrorType",()=>x);G(K,"BaseConnectionErrorType",()=>Gt);G(K,"DataConnectionErrorType",()=>tn);G(K,"SerializationType",()=>Ke);G(K,"SocketEventType",()=>B);G(K,"ServerMessageType",()=>T);var N=(function(t){return t.Data="data",t.Media="media",t})({}),x=(function(t){return t.BrowserIncompatible="browser-incompatible",t.Disconnected="disconnected",t.InvalidID="invalid-id",t.InvalidKey="invalid-key",t.Network="network",t.PeerUnavailable="peer-unavailable",t.SslUnavailable="ssl-unavailable",t.ServerError="server-error",t.SocketError="socket-error",t.SocketClosed="socket-closed",t.UnavailableID="unavailable-id",t.WebRTC="webrtc",t})({}),Gt=(function(t){return t.NegotiationFailed="negotiation-failed",t.ConnectionClosed="connection-closed",t})({}),tn=(function(t){return t.NotOpenYet="not-open-yet",t.MessageToBig="message-too-big",t})({}),Ke=(function(t){return t.Binary="binary",t.BinaryUTF8="binary-utf8",t.JSON="json",t.None="raw",t})({}),B=(function(t){return t.Message="message",t.Disconnected="disconnected",t.Error="error",t.Close="close",t})({}),T=(function(t){return t.Heartbeat="HEARTBEAT",t.Candidate="CANDIDATE",t.Offer="OFFER",t.Answer="ANSWER",t.Open="OPEN",t.Error="ERROR",t.IdTaken="ID-TAKEN",t.InvalidKey="INVALID-KEY",t.Leave="LEAVE",t.Expire="EXPIRE",t})({}),Ln="1.5.5",Kt=class extends en.EventEmitter{constructor(e,n,r,o,i,s=5e3){super(),this.pingInterval=s,this._disconnected=!0,this._messagesQueue=[];let a=e?"wss://":"ws://";this._baseUrl=a+n+":"+r+o+"peerjs?key="+i}start(e,n){this._id=e;let r=`${this._baseUrl}&id=${e}&token=${n}`;this._socket||!this._disconnected||(this._socket=new WebSocket(r+"&version="+Ln),this._disconnected=!1,this._socket.onmessage=o=>{let i;try{i=JSON.parse(o.data),g.log("Server message received:",i)}catch{g.log("Invalid server message",o.data);return}this.emit(B.Message,i)},this._socket.onclose=o=>{this._disconnected||(g.log("Socket closed.",o),this._cleanup(),this._disconnected=!0,this.emit(B.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),g.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen()){g.log("Cannot send heartbeat, because socket closed");return}let e=JSON.stringify({type:T.Heartbeat});this._socket.send(e),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&this._socket.readyState===1}_sendQueuedMessages(){let e=[...this._messagesQueue];this._messagesQueue=[];for(let n of e)this.send(n)}send(e){if(this._disconnected)return;if(!this._id){this._messagesQueue.push(e);return}if(!e.type){this.emit(B.Error,"Invalid message");return}if(!this._wsOpen())return;let n=JSON.stringify(e);this._socket.send(n)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}},He=class{constructor(e){this.connection=e}startConnection(e){let n=this._startPeerConnection();if(this.connection.peerConnection=n,this.connection.type===N.Media&&e._stream&&this._addTracksToConnection(e._stream,n),e.originator){let r=this.connection,o={ordered:!!e.reliable},i=n.createDataChannel(r.label,o);r._initializeDataChannel(i),this._makeOffer()}else this.handleSDP("OFFER",e.sdp)}_startPeerConnection(){g.log("Creating RTCPeerConnection.");let e=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(e),e}_setupListeners(e){let n=this.connection.peer,r=this.connection.connectionId,o=this.connection.type,i=this.connection.provider;g.log("Listening for ICE candidates."),e.onicecandidate=s=>{!s.candidate||!s.candidate.candidate||(g.log(`Received ICE candidates for ${n}:`,s.candidate),i.socket.send({type:T.Candidate,payload:{candidate:s.candidate,type:o,connectionId:r},dst:n}))},e.oniceconnectionstatechange=()=>{switch(e.iceConnectionState){case"failed":g.log("iceConnectionState is failed, closing connections to "+n),this.connection.emitError(Gt.NegotiationFailed,"Negotiation of connection to "+n+" failed."),this.connection.close();break;case"closed":g.log("iceConnectionState is closed, closing connections to "+n),this.connection.emitError(Gt.ConnectionClosed,"Connection to "+n+" closed."),this.connection.close();break;case"disconnected":g.log("iceConnectionState changed to disconnected on the connection with "+n);break;case"completed":e.onicecandidate=()=>{};break}this.connection.emit("iceStateChanged",e.iceConnectionState)},g.log("Listening for data channel"),e.ondatachannel=s=>{g.log("Received data channel");let a=s.channel;i.getConnection(n,r)._initializeDataChannel(a)},g.log("Listening for remote stream"),e.ontrack=s=>{g.log("Received remote stream");let a=s.streams[0],c=i.getConnection(n,r);if(c.type===N.Media){let l=c;this._addStreamToMediaConnection(a,l)}}}cleanup(){g.log("Cleaning up PeerConnection to "+this.connection.peer);let e=this.connection.peerConnection;if(!e)return;this.connection.peerConnection=null,e.onicecandidate=e.oniceconnectionstatechange=e.ondatachannel=e.ontrack=()=>{};let n=e.signalingState!=="closed",r=!1,o=this.connection.dataChannel;o&&(r=!!o.readyState&&o.readyState!=="closed"),(n||r)&&e.close()}async _makeOffer(){let e=this.connection.peerConnection,n=this.connection.provider;try{let r=await e.createOffer(this.connection.options.constraints);g.log("Created offer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(r.sdp=this.connection.options.sdpTransform(r.sdp)||r.sdp);try{await e.setLocalDescription(r),g.log("Set localDescription:",r,`for:${this.connection.peer}`);let o={sdp:r,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===N.Data){let i=this.connection;o={...o,label:i.label,reliable:i.reliable,serialization:i.serialization}}n.socket.send({type:T.Offer,payload:o,dst:this.connection.peer})}catch(o){o!="OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"&&(n.emitError(x.WebRTC,o),g.log("Failed to setLocalDescription, ",o))}}catch(r){n.emitError(x.WebRTC,r),g.log("Failed to createOffer, ",r)}}async _makeAnswer(){let e=this.connection.peerConnection,n=this.connection.provider;try{let r=await e.createAnswer();g.log("Created answer."),this.connection.options.sdpTransform&&typeof this.connection.options.sdpTransform=="function"&&(r.sdp=this.connection.options.sdpTransform(r.sdp)||r.sdp);try{await e.setLocalDescription(r),g.log("Set localDescription:",r,`for:${this.connection.peer}`),n.socket.send({type:T.Answer,payload:{sdp:r,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(o){n.emitError(x.WebRTC,o),g.log("Failed to setLocalDescription, ",o)}}catch(r){n.emitError(x.WebRTC,r),g.log("Failed to create answer, ",r)}}async handleSDP(e,n){n=new RTCSessionDescription(n);let r=this.connection.peerConnection,o=this.connection.provider;g.log("Setting remote description",n);let i=this;try{await r.setRemoteDescription(n),g.log(`Set remoteDescription:${e} for:${this.connection.peer}`),e==="OFFER"&&await i._makeAnswer()}catch(s){o.emitError(x.WebRTC,s),g.log("Failed to setRemoteDescription, ",s)}}async handleCandidate(e){g.log("handleCandidate:",e);try{await this.connection.peerConnection.addIceCandidate(e),g.log(`Added ICE candidate for:${this.connection.peer}`)}catch(n){this.connection.provider.emitError(x.WebRTC,n),g.log("Failed to handleCandidate, ",n)}}_addTracksToConnection(e,n){if(g.log(`add tracks from stream ${e.id} to peer connection`),!n.addTrack)return g.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");e.getTracks().forEach(r=>{n.addTrack(r,e)})}_addStreamToMediaConnection(e,n){g.log(`add stream ${e.id} to media connection ${n.connectionId}`),n.addStream(e)}},ze=class extends en.EventEmitter{emitError(e,n){g.error("Error:",n),this.emit("error",new Jt(`${e}`,n))}},Jt=class extends Error{constructor(e,n){typeof n=="string"?super(n):(super(),Object.assign(this,n)),this.type=e}},$e=class extends ze{get open(){return this._open}constructor(e,n,r){super(),this.peer=e,this.provider=n,this.options=r,this._open=!1,this.metadata=r.metadata}},qt,ue=class ue extends $e{get type(){return N.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}constructor(e,n,r){super(e,n,r),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||ue.ID_PREFIX+P.randomToken(),this._negotiator=new He(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{g.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{g.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(e){g.log("Receiving stream",e),this._remoteStream=e,super.emit("stream",e)}handleMessage(e){let n=e.type,r=e.payload;switch(e.type){case T.Answer:this._negotiator.handleSDP(n,r.sdp),this._open=!0;break;case T.Candidate:this._negotiator.handleCandidate(r.candidate);break;default:g.warn(`Unrecognized message type:${n} from peer:${this.peer}`);break}}answer(e,n={}){if(this._localStream){g.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");return}this._localStream=e,n&&n.sdpTransform&&(this.options.sdpTransform=n.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:e});let r=this.provider._getMessages(this.connectionId);for(let o of r)this.handleMessage(o);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}};qt=new WeakMap,re(ue,qt,ue.ID_PREFIX="mc_");var Fe=ue,Vt=class{constructor(e){this._options=e}_buildRequest(e){let n=this._options.secure?"https":"http",{host:r,port:o,path:i,key:s}=this._options,a=new URL(`${n}://${r}:${o}${i}${s}/${e}`);return a.searchParams.set("ts",`${Date.now()}${Math.random()}`),a.searchParams.set("version",Ln),fetch(a.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let e=await this._buildRequest("id");if(e.status!==200)throw new Error(`Error. Status:${e.status}`);return e.text()}catch(e){g.error("Error retrieving ID",e);let n="";throw this._options.path==="/"&&this._options.host!==P.CLOUD_HOST&&(n=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),new Error("Could not get an ID from the server."+n)}}async listAllPeers(){try{let e=await this._buildRequest("peers");if(e.status!==200){if(e.status===401){let n="";throw this._options.host===P.CLOUD_HOST?n="It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":n="You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",new Error("It doesn't look like you have permission to list peers IDs. "+n)}throw new Error(`Error. Status:${e.status}`)}return e.json()}catch(e){throw g.error("Error retrieving list peers",e),new Error("Could not get list peers from the server."+e)}}},Xt,Zt,F=class F extends $e{get type(){return N.Data}constructor(e,n,r){super(e,n,r),this.connectionId=this.options.connectionId||F.ID_PREFIX+Mn(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new He(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{g.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=n=>{g.log(`DC#${this.connectionId} dc onmessage:`,n.data)},this.dataChannel.onclose=()=>{g.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(e){if(e?.flush){this.send({__peerData:{type:"close"}});return}this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(e,n=!1){if(!this.open){this.emitError(tn.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.");return}return this._send(e,n)}async handleMessage(e){let n=e.payload;switch(e.type){case T.Answer:await this._negotiator.handleSDP(e.type,n.sdp);break;case T.Candidate:await this._negotiator.handleCandidate(n.candidate);break;default:g.warn("Unrecognized message type:",e.type,"from peer:",this.peer);break}}};Xt=new WeakMap,Zt=new WeakMap,re(F,Xt,F.ID_PREFIX="dc_"),re(F,Zt,F.MAX_BUFFERED_AMOUNT=8388608);var Ge=F,ge=class extends Ge{get bufferSize(){return this._bufferSize}_initializeDataChannel(e){super._initializeDataChannel(e),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",n=>this._handleDataMessage(n))}_bufferedSend(e){(this._buffering||!this._trySend(e))&&(this._buffer.push(e),this._bufferSize=this._buffer.length)}_trySend(e){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>Ge.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(e)}catch(n){return g.error(`DC#:${this.connectionId} Error when sending:`,n),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||this._buffer.length===0)return;let e=this._buffer[0];this._trySend(e)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(e){if(e?.flush){this.send({__peerData:{type:"close"}});return}this._buffer=[],this._bufferSize=0,super.close()}constructor(...e){super(...e),this._buffer=[],this._bufferSize=0,this._buffering=!1}},fe=class extends ge{close(e){super.close(e),this._chunkedData={}}constructor(e,n,r){super(e,n,r),this.chunker=new je,this.serialization=Ke.Binary,this._chunkedData={}}_handleDataMessage({data:e}){let n=ct(e),r=n.__peerData;if(r){if(r.type==="close"){this.close();return}this._handleChunk(n);return}this.emit("data",n)}_handleChunk(e){let n=e.__peerData,r=this._chunkedData[n]||{data:[],count:0,total:e.total};if(r.data[e.n]=new Uint8Array(e.data),r.count++,this._chunkedData[n]=r,r.total===r.count){delete this._chunkedData[n];let o=Er(r.data);this._handleDataMessage({data:o})}}_send(e,n){let r=lt(e);if(r instanceof Promise)return this._send_blob(r);if(!n&&r.byteLength>this.chunker.chunkedMTU){this._sendChunks(r);return}this._bufferedSend(r)}async _send_blob(e){let n=await e;if(n.byteLength>this.chunker.chunkedMTU){this._sendChunks(n);return}this._bufferedSend(n)}_sendChunks(e){let n=this.chunker.chunk(e);g.log(`DC#${this.connectionId} Try to send ${n.length} chunks...`);for(let r of n)this.send(r,!0)}},Yt=class extends ge{_handleDataMessage({data:e}){super.emit("data",e)}_send(e,n){this._bufferedSend(e)}constructor(...e){super(...e),this.serialization=Ke.None}},Wt=class extends ge{_handleDataMessage({data:e}){let n=this.parse(this.decoder.decode(e)),r=n.__peerData;if(r&&r.type==="close"){this.close();return}this.emit("data",n)}_send(e,n){let r=this.encoder.encode(this.stringify(e));if(r.byteLength>=P.chunkedMTU){this.emitError(tn.MessageToBig,"Message too big for JSON channel");return}this._bufferedSend(r)}constructor(...e){super(...e),this.serialization=Ke.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}};var Qt,he=class he extends ze{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let e=Object.create(null);for(let[n,r]of this._connections)e[n]=r;return e}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}constructor(e,n){super(),this._serializers={raw:Yt,json:Wt,binary:fe,"binary-utf8":fe,default:fe},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map;let r;if(e&&e.constructor==Object?n=e:e&&(r=e.toString()),n={debug:0,host:P.CLOUD_HOST,port:P.CLOUD_PORT,path:"/",key:he.DEFAULT_KEY,token:P.randomToken(),config:P.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...n},this._options=n,this._serializers={...this._serializers,...this.options.serializers},this._options.host==="/"&&(this._options.host=window.location.hostname),this._options.path&&(this._options.path[0]!=="/"&&(this._options.path="/"+this._options.path),this._options.path[this._options.path.length-1]!=="/"&&(this._options.path+="/")),this._options.secure===void 0&&this._options.host!==P.CLOUD_HOST?this._options.secure=P.isSecure():this._options.host==P.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&g.setLogFunction(this._options.logFunction),g.logLevel=this._options.debug||0,this._api=new Vt(n),this._socket=this._createServerConnection(),!P.supports.audioVideo&&!P.supports.data){this._delayedAbort(x.BrowserIncompatible,"The current browser does not support WebRTC");return}if(r&&!P.validateId(r)){this._delayedAbort(x.InvalidID,`ID "${r}" is invalid`);return}r?this._initialize(r):this._api.retrieveId().then(o=>this._initialize(o)).catch(o=>this._abort(x.ServerError,o))}_createServerConnection(){let e=new Kt(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return e.on(B.Message,n=>{this._handleMessage(n)}),e.on(B.Error,n=>{this._abort(x.SocketError,n)}),e.on(B.Disconnected,()=>{this.disconnected||(this.emitError(x.Network,"Lost connection to server."),this.disconnect())}),e.on(B.Close,()=>{this.disconnected||this._abort(x.SocketClosed,"Underlying socket is already closed.")}),e}_initialize(e){this._id=e,this.socket.start(e,this._options.token)}_handleMessage(e){let n=e.type,r=e.payload,o=e.src;switch(n){case T.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case T.Error:this._abort(x.ServerError,r.msg);break;case T.IdTaken:this._abort(x.UnavailableID,`ID "${this.id}" is taken`);break;case T.InvalidKey:this._abort(x.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case T.Leave:g.log(`Received leave message from ${o}`),this._cleanupPeer(o),this._connections.delete(o);break;case T.Expire:this.emitError(x.PeerUnavailable,`Could not connect to peer ${o}`);break;case T.Offer:{let i=r.connectionId,s=this.getConnection(o,i);if(s&&(s.close(),g.warn(`Offer received for existing Connection ID:${i}`)),r.type===N.Media){let c=new Fe(o,this,{connectionId:i,_payload:r,metadata:r.metadata});s=c,this._addConnection(o,s),this.emit("call",c)}else if(r.type===N.Data){let c=new this._serializers[r.serialization](o,this,{connectionId:i,_payload:r,metadata:r.metadata,label:r.label,serialization:r.serialization,reliable:r.reliable});s=c,this._addConnection(o,s),this.emit("connection",c)}else{g.warn(`Received malformed connection type:${r.type}`);return}let a=this._getMessages(i);for(let c of a)s.handleMessage(c);break}default:{if(!r){g.warn(`You received a malformed message from ${o} of type ${n}`);return}let i=r.connectionId,s=this.getConnection(o,i);s&&s.peerConnection?s.handleMessage(e):i?this._storeMessage(i,e):g.warn("You received an unrecognized message:",e);break}}}_storeMessage(e,n){this._lostMessages.has(e)||this._lostMessages.set(e,[]),this._lostMessages.get(e).push(n)}_getMessages(e){let n=this._lostMessages.get(e);return n?(this._lostMessages.delete(e),n):[]}connect(e,n={}){if(n={serialization:"default",...n},this.disconnected){g.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(x.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let r=new this._serializers[n.serialization](e,this,n);return this._addConnection(e,r),r}call(e,n,r={}){if(this.disconnected){g.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(x.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!n){g.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");return}let o=new Fe(e,this,{...r,_stream:n});return this._addConnection(e,o),o}_addConnection(e,n){g.log(`add connection ${n.type}:${n.connectionId} to peerId:${e}`),this._connections.has(e)||this._connections.set(e,[]),this._connections.get(e).push(n)}_removeConnection(e){let n=this._connections.get(e.peer);if(n){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}this._lostMessages.delete(e.connectionId)}getConnection(e,n){let r=this._connections.get(e);if(!r)return null;for(let o of r)if(o.connectionId===n)return o;return null}_delayedAbort(e,n){setTimeout(()=>{this._abort(e,n)},0)}_abort(e,n){g.error("Aborting!"),this.emitError(e,n),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(g.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let e of this._connections.keys())this._cleanupPeer(e),this._connections.delete(e);this.socket.removeAllListeners()}_cleanupPeer(e){let n=this._connections.get(e);if(n)for(let r of n)r.close()}disconnect(){if(this.disconnected)return;let e=this.id;g.log(`Disconnect peer with ID:${e}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=e,this._id=null,this.emit("disconnected",e)}reconnect(){if(this.disconnected&&!this.destroyed)g.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else{if(this.destroyed)throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");if(!this.disconnected&&!this.open)g.error("In a hurry? We're still trying to make the initial connection!");else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`)}}listAllPeers(e=n=>{}){this._api.listAllPeers().then(n=>e(n)).catch(n=>this._abort(x.ServerError,n))}};Qt=new WeakMap,re(he,Qt,he.DEFAULT_KEY="peerjs");var X=he;var Lr="opencontrol-v1-",Dr=15e3;function Dn(t){return Lr+t.toLowerCase()}var Je=class{constructor(e){this.conn=e}send(e){this.conn.send(e)}onMessage(e){let n=r=>e(String(r));return this.conn.on("data",n),()=>this.conn.off("data",n)}onClose(e){return this.conn.on("close",e),()=>this.conn.off("close",e)}close(){this.conn.close()}},J=class{constructor(e={}){this.options=e}host(e){return new Promise((n,r)=>{let o=new X(Dn(e),this.options.peerOptions),i=!1;o.on("open",()=>{if(i)return;i=!0;let s=new Set;o.on("connection",a=>{a.on("open",()=>{let c=new Je(a);for(let l of[...s])l(c)})}),n({onConnection(a){return s.add(a),()=>s.delete(a)},close(){o.destroy()}})}),o.on("error",s=>{i||(i=!0,o.destroy(),r(s.type==="unavailable-id"?new L(e):s))})})}join(e){return new Promise((n,r)=>{let o=this.options.peerOptions?new X(this.options.peerOptions):new X,i=!1,s=setTimeout(()=>{i||(i=!0,o.destroy(),r(new I(`Could not reach room "${e}" in time`)))},Dr);o.on("open",()=>{let a=o.connect(Dn(e),{reliable:!0});a.on("open",()=>{i||(i=!0,clearTimeout(s),a.on("close",()=>o.destroy()),n(new Je(a)))})}),o.on("error",a=>{i||(i=!0,clearTimeout(s),o.destroy(),r(a.type==="peer-unavailable"?new w(e):a))})})}};function ye(){return typeof crypto<"u"&&crypto.randomUUID?crypto.randomUUID():`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`}var U=1,On="oc",An="console",Or=500,wn=15e3;function Bn(t){return typeof t=="object"&&t!==null&&t.oc==="bridge"&&typeof t.t=="string"}function Ye(){return typeof window<"u"&&window.parent!==window&&new URLSearchParams(window.location.search).get(On)===An}function Nn(t){return t.searchParams.set(On,An),t}var Ve=class{constructor(e){this.port=e;this.messageHandlers=new Set;this.closeHandlers=new Set;this.pending=[];this.closed=!1;e.addEventListener("message",n=>{let{data:r}=n;if(typeof r=="string"){this.deliver(r);return}typeof r=="object"&&r!==null&&r.oc==="bridge-ctl"&&r.t==="close"&&this.handleRemoteClose()}),e.start()}send(e){this.closed||this.port.postMessage(e)}deliver(e){if(!this.closed){if(this.messageHandlers.size===0){this.pending.push(e);return}for(let n of[...this.messageHandlers])n(e)}}onMessage(e){if(this.messageHandlers.add(e),this.pending.length>0){let n=this.pending.splice(0);queueMicrotask(()=>{for(let r of n)this.closed||e(r)})}return()=>this.messageHandlers.delete(e)}onClose(e){return this.closeHandlers.add(e),()=>this.closeHandlers.delete(e)}close(){if(!this.closed){try{this.port.postMessage({oc:"bridge-ctl",t:"close"})}catch{}this.finish()}}handleRemoteClose(){this.closed||this.finish()}finish(){this.closed=!0,this.port.close(),queueMicrotask(()=>{for(let e of[...this.closeHandlers])e();this.closeHandlers.clear(),this.messageHandlers.clear()})}},Z=class{host(e){return new Promise((n,r)=>{let o=window.parent,i=null,s=!1,a=new Set,c=new Set,l=h=>{if(h.source!==o||!Bn(h.data)||i!==null&&h.origin!==i)return;let y=h.data;if(y.t==="host-ack"&&!s){s=!0,i=h.origin,clearInterval(f),clearTimeout(m),n(p);return}if(y.t==="connect"&&s){let v=h.ports[0];if(!v)return;let R=new Ve(v);c.add(R),R.onClose(()=>c.delete(R)),queueMicrotask(()=>{for(let j of[...a])j(R)})}};window.addEventListener("message",l);let p={onConnection(h){return a.add(h),()=>a.delete(h)},close(){window.removeEventListener("message",l),i&&o.postMessage({oc:"bridge",v:U,t:"host-closed"},i);for(let h of[...c])h.close();c.clear(),a.clear()}},d=()=>o.postMessage({oc:"bridge",v:U,t:"host-ready"},"*");d();let f=setInterval(d,Or),m=setTimeout(()=>{s||(s=!0,clearInterval(f),window.removeEventListener("message",l),r(new I("Console did not answer the bridge handshake")))},wn)})}join(e){return Promise.reject(new S("The console bridge adapter is host-only"))}};function Un(t,e){let{origin:n}=e,r=e.timeoutMs??wn;return new Promise((o,i)=>{let s=!1,a=!1,c=new Set,l=new Set,p=()=>window.removeEventListener("message",d),d=h=>{if(h.source!==t.contentWindow||h.origin!==n||!Bn(h.data))return;let y=h.data;if(y.t==="host-ready"){if(typeof y.v=="number"&&y.v!==U){s||(s=!0,clearTimeout(m),p(),i(new S(`Bridge protocol version mismatch (game v${y.v}, console v${U})`)));return}t.contentWindow?.postMessage({oc:"bridge",v:U,t:"host-ack"},n),s||(s=!0,clearTimeout(m),o(f));return}if(y.t==="host-closed"&&s&&!a)for(let v of[...c])v()};window.addEventListener("message",d);let f={openConnection(){if(a)throw new S("Bridge is closed");let h=new MessageChannel;t.contentWindow?.postMessage({oc:"bridge",v:U,t:"connect",connId:ye()},n,[h.port2]);let y=new Ve(h.port1);return l.add(y),y.onClose(()=>l.delete(y)),y},onClosed(h){return c.add(h),()=>c.delete(h)},close(){if(!a){a=!0,p();for(let h of[...l])h.close();l.clear(),c.clear()}}},m=setTimeout(()=>{s||(s=!0,p(),i(new I("Game did not announce a bridged host session")))},r)})}var O=class{constructor(){this.listeners=new Map}on(e,n){let r=this.listeners.get(e);return r||(r=new Set,this.listeners.set(e,r)),r.add(n),()=>this.off(e,n)}once(e,n){let r=this.on(e,o=>{r(),n(o)});return r}off(e,n){this.listeners.get(e)?.delete(n)}emit(e,n){let r=this.listeners.get(e);if(r)for(let o of[...r])o(n)}clear(){this.listeners.clear()}};function V(t){try{let e=JSON.parse(t);return typeof e!="object"||e===null||typeof e.t!="string"?null:e}catch{return null}}var jn="ABCDEFGHJKLMNPQRSTUVWXYZ";function We(t=4){let e="",n=new Uint32Array(t);if(typeof crypto<"u"&&crypto.getRandomValues)crypto.getRandomValues(n);else for(let r=0;r<t;r++)n[r]=Math.floor(Math.random()*4294967295);for(let r=0;r<t;r++)e+=jn[n[r]%jn.length];return e}function Q(t){return t.trim().toUpperCase()}var ee=class{constructor(e,n,r){this.status="connected";this.input=new O;this.anyInputListeners=new Set;this.connection=null;this.id=e,this.index=n,this.name=r}on(e,n){return this.input.on(e,n)}off(e,n){this.input.off(e,n)}onAnyInput(e){return this.anyInputListeners.add(e),()=>this.anyInputListeners.delete(e)}vibrate(e=100){this.sendRaw({t:"vibrate",pattern:e})}send(e,n){this.sendRaw({t:"message",type:e,data:n})}handleInput(e,n){this.input.emit(e,n);for(let r of[...this.anyInputListeners])r(e,n)}sendRaw(e){this.connection&&this.status==="connected"&&this.connection.send(JSON.stringify(e))}dispose(){this.input.clear(),this.anyInputListeners.clear(),this.connection=null}};var Ar=8,wr=6e4,Br=10,ve=class{constructor(e,n,r,o){this.closed=!1;this.emitter=new O;this.playersById=new Map;this.resumeTokens=new Map;this.removalTimers=new Map;this.code=e,this.profile=n,this.transport=r,this.maxPlayers=o.maxPlayers??Ar,this.reconnectWindowMs=o.reconnectWindowMs??wr,r.onConnection(i=>this.handleConnection(i))}get players(){return[...this.playersById.values()]}get playerCount(){return this.playersById.size}on(e,n){return this.emitter.on(e,n)}off(e,n){this.emitter.off(e,n)}getJoinUrl(e){let n=typeof location<"u"?location.href:void 0,r=new URL(e,n);return r.searchParams.set("room",this.code),r.toString()}broadcast(e,n){for(let r of this.playersById.values())r.send(e,n)}close(){if(!this.closed){this.closed=!0;for(let e of this.playersById.values())e.sendRaw({t:"closed"}),e.dispose();for(let e of this.removalTimers.values())clearTimeout(e);this.removalTimers.clear(),this.playersById.clear(),this.resumeTokens.clear(),this.transport.close(),this.emitter.emit("close",void 0),this.emitter.clear()}}handleConnection(e){let n=null;e.onMessage(r=>{let o=V(r);if(o){if(!n){if(o.t!=="hello"){e.close();return}n=this.handleHello(e,o);return}if(o.t==="input")n.status==="connected"&&n.handleInput(o.event,o.data);else if(o.t==="bye"){let i=n;n=null,this.removePlayer(i),e.close()}}}),e.onClose(()=>{n&&this.handleDisconnect(n,e)})}handleHello(e,n){if(n.profile!==this.profile)return this.reject(e,"profile-mismatch"),null;if(n.resume){let i=this.resumeTokens.get(n.resume),s=i?this.playersById.get(i):void 0;if(s){let a=s.status==="reconnecting";s.connection?.close(),s.connection=e,s.status="connected";let c=this.removalTimers.get(s.id);return c&&(clearTimeout(c),this.removalTimers.delete(s.id)),this.sendWelcome(s,n.resume),a&&this.emitter.emit("reconnect",s),s}}if(this.playersById.size>=this.maxPlayers)return this.reject(e,"full"),null;let r=new ee(ye(),this.nextPlayerIndex(),n.name??`Player ${this.nextPlayerIndex()+1}`);r.connection=e;let o=ye();return this.resumeTokens.set(o,r.id),this.playersById.set(r.id,r),this.sendWelcome(r,o),this.emitter.emit("join",r),r}sendWelcome(e,n){e.sendRaw({t:"welcome",playerId:e.id,index:e.index,resume:n,profile:this.profile})}reject(e,n){e.send(JSON.stringify({t:"reject",reason:n})),e.close()}handleDisconnect(e,n){if(e.connection!==n||!this.playersById.has(e.id))return;e.connection=null,e.status="reconnecting",this.emitter.emit("disconnect",e);let r=setTimeout(()=>this.removePlayer(e),this.reconnectWindowMs);this.removalTimers.set(e.id,r)}removePlayer(e){if(!this.playersById.delete(e.id))return;let n=this.removalTimers.get(e.id);n&&(clearTimeout(n),this.removalTimers.delete(e.id));for(let[r,o]of this.resumeTokens)o===e.id&&this.resumeTokens.delete(r);e.dispose(),this.emitter.emit("leave",e)}nextPlayerIndex(){let e=new Set([...this.playersById.values()].map(r=>r.index)),n=0;for(;e.has(n);)n++;return n}};async function qe(t){let e=0;for(;;){let n=t.roomCode?Q(t.roomCode):We();try{let r=await t.adapter.host(n);return new ve(n,t.controller,r,t)}catch(r){if(!(r instanceof L&&!t.roomCode)||++e>=Br)throw r}}}var Nr=1e4,Ur=6e4,jr=1500,be=class{constructor(e,n,r,o){this.status="connected";this.emitter=new O;this.connection=null;this.detachConnection=null;this.resumeToken=null;this.cleanupRenderer=null;this.room=e,this.profile=n,this.adapter=r,this.name=o.name,this.reconnectEnabled=o.reconnect??!0}on(e,n){return this.emitter.on(e,n)}off(e,n){this.emitter.off(e,n)}sendInput(e,n){if(this.status!=="connected"||!this.connection)return;let r={t:"input",event:e,data:n};this.connection.send(JSON.stringify(r))}leave(){if(this.status!=="closed"){if(this.connection){let e={t:"bye"};this.connection.send(JSON.stringify(e))}this.finish("left")}}attach(e,n,r){this.connection=e,this.playerId=n.playerId,this.playerIndex=n.index,this.resumeToken=n.resume,Fr(this.room,n.resume);let o=e.onMessage(s=>{let a=V(s);a&&this.handleMessage(a)}),i=e.onClose(()=>this.handleConnectionLost(e));this.detachConnection=()=>{o(),i()};for(let s of r)this.handleMessage(s)}setRenderer(e){this.cleanupRenderer=e}handleMessage(e){switch(e.t){case"vibrate":zr(e.pattern),this.emitter.emit("vibrate",{pattern:e.pattern});break;case"message":this.emitter.emit("message",{type:e.type,data:e.data});break;case"closed":this.finish("session-ended");break;case"welcome":case"reject":break}}handleConnectionLost(e){if(!(this.status!=="connected"||this.connection!==e)){if(this.detach(),!this.reconnectEnabled||!this.resumeToken){this.finish("lost");return}this.status="reconnecting",this.emitter.emit("disconnect",void 0),this.reconnectLoop()}}async reconnectLoop(){let e=Date.now()+Ur;for(;this.status==="reconnecting"&&Date.now()<e;)try{let n=await this.adapter.join(this.room),{welcome:r,takeover:o}=await Hn(n,{t:"hello",profile:this.profile,name:this.name,resume:this.resumeToken??void 0});if(this.status!=="reconnecting"){n.close();return}let i=o();this.status="connected",this.attach(n,r,i),this.emitter.emit("reconnect",void 0);return}catch(n){if(n instanceof H)break;await Hr(jr)}this.status==="reconnecting"&&this.finish("lost")}detach(){this.detachConnection?.(),this.detachConnection=null,this.connection=null}finish(e){if(this.status==="closed")return;let n=this.connection;this.detach(),this.status="closed",n?.close(),this.cleanupRenderer?.(),this.cleanupRenderer=null,e!=="lost"&&Gr(this.room),this.emitter.emit("close",{reason:e}),this.emitter.clear()}};async function Xe(t){let e=Q(t.room),n=await t.adapter.join(e),{welcome:r,takeover:o}=await Hn(n,{t:"hello",profile:t.controller,name:t.name,resume:$r(e)??void 0}),i=new be(e,t.controller,t.adapter,t);if(i.attach(n,r,o()),t.mount){let s=Re(t.controller);if(s.render){let a=t.mount,c=null;if(t.landscape??!0){let p=_e(t.mount);a=p.surface,c=p.cleanup}let l=s.render(a,{emit:(p,d)=>i.sendInput(String(p),d),playerIndex:i.playerIndex,room:e});i.setRenderer(()=>{l(),c?.()})}}return i}function Hn(t,e){return new Promise((n,r)=>{let o=[],i=!1,s=t.onMessage(p=>{let d=V(p);if(d){if(i){o.push(d);return}d.t==="welcome"?(i=!0,clearTimeout(c),a(),n({welcome:d,takeover:()=>(s(),o)})):d.t==="reject"&&(l(),t.close(),r(new H(d.reason)))}}),a=t.onClose(()=>{l(),r(new S("Connection closed during join"))}),c=setTimeout(()=>{l(),t.close(),r(new I("Host did not answer the join request in time"))},Nr);function l(){clearTimeout(c),s(),a()}t.send(JSON.stringify(e))})}function Hr(t){return new Promise(e=>setTimeout(e,t))}function zr(t){typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}function nn(t){return`opencontrol:resume:${t}`}function $r(t){try{return sessionStorage.getItem(nn(t))}catch{return null}}function Fr(t,e){try{sessionStorage.setItem(nn(t),e)}catch{}}function Gr(t){try{sessionStorage.removeItem(nn(t))}catch{}}var te=new Map;function zn(){for(let t of[...te.values()])t.close();te.clear()}var Ze=class{constructor(){this.messageHandlers=new Set;this.closeHandlers=new Set;this.pending=[];this.closed=!1}send(e){if(this.closed)return;let n=this.peer;queueMicrotask(()=>n.deliver(e))}deliver(e){if(!this.closed){if(this.messageHandlers.size===0){this.pending.push(e);return}for(let n of[...this.messageHandlers])n(e)}}onMessage(e){if(this.messageHandlers.add(e),this.pending.length>0){let n=this.pending.splice(0);queueMicrotask(()=>{for(let r of n)this.closed||e(r)})}return()=>this.messageHandlers.delete(e)}onClose(e){return this.closeHandlers.add(e),()=>this.closeHandlers.delete(e)}close(){this.closed||(this.closed=!0,queueMicrotask(()=>{for(let e of[...this.closeHandlers])e();this.peer.close()}))}},rn=class{constructor(e){this.roomId=e;this.connectionHandlers=new Set;this.connections=new Set}onConnection(e){return this.connectionHandlers.add(e),()=>this.connectionHandlers.delete(e)}accept(e){this.connections.add(e),queueMicrotask(()=>{for(let n of[...this.connectionHandlers])n(e)})}close(){te.delete(this.roomId);for(let e of[...this.connections])e.close();this.connections.clear(),this.connectionHandlers.clear()}},Qe=class{async host(e){if(te.has(e))throw new L(e);let n=new rn(e);return te.set(e,n),n}async join(e){let n=te.get(e);if(!n)throw new w(e);let r=new Ze,o=new Ze;return r.peer=o,o.peer=r,n.accept(o),r}};z(Te);z(Se);z(Ee);z(ke);function $n(t){let e=t.adapter??(Ye()?new Z:new J);return qe({...t,adapter:e})}function Fn(t){return Xe({...t,adapter:t.adapter??new J})}var Gn={host:$n,join:Fn},Kr=Gn;return Zn(Jr);})();
//# sourceMappingURL=opencontrol.js.map