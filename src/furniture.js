import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

function texture(draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  draw(canvas.getContext("2d"));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

const mat = (color, metalness = 0, roughness = 0.55) => new T.MeshStandardMaterial({color, metalness, roughness});
const steel = mat(0xdde4e9, .42, .34), aluminium = mat(0xb6c1cb, .36, .44);
const white = mat(0xf5f7f7), dark = mat(0x192936), seal = mat(0x425159);
const blue = mat(0x33789a), green = mat(0x47a198), red = mat(0xc43f2f);
const glass = new T.MeshPhysicalMaterial({
  color:0x76aec2, metalness:.12, roughness:.11, clearcoat:1,
  transparent:true, opacity:.46, depthWrite:false
});
const wood = mat(0xc8a781);
const packs = [mat(0x83c4ce), mat(0x72a1bc), mat(0xbed8e2), mat(0xe4ecee)];
const led = new T.MeshBasicMaterial({color:0xf9ffff});
const cycleScreen = new T.MeshBasicMaterial({map:texture(c => {
  c.fillStyle="#dbf5ff"; c.fillRect(0,0,512,512);
  c.fillStyle="#115075"; c.fillRect(0,0,512,95);
  c.fillStyle="white"; c.font="bold 48px Arial"; c.fillText("Cycle",30,63);
  c.fillStyle="#176186"; c.font="90px Arial"; c.fillText("00:29",40,230);
  for(let i=0;i<4;i++) {
    c.fillStyle=i===3 ? "#28b69b":"#8eb9cd";
    c.fillRect(38,275+53*i,425-i*40,30);
  }
})});
const trackingScreen = new T.MeshBasicMaterial({map:texture(c=>{
  c.fillStyle="#123653"; c.fillRect(0,0,512,512);
  c.fillStyle="#377992"; c.fillRect(18,16,476,96);
  c.fillStyle="#fff"; c.font="bold 37px Arial"; c.fillText("Tracking",42,78);
  c.font="30px Arial";
  ["Reception","Washing","Check","Packing"].forEach((title,i)=>{
    c.fillStyle="#dcf0f9"; c.fillRect(20,136+i*92,318,68);
    c.fillStyle="#143b4d"; c.fillText(title,40,180+i*92);
    c.fillStyle=i===3 ? "#e7b453":"#39a799"; c.fillRect(357,136+i*92,135,68);
  });
})});
const shadow = new T.MeshBasicMaterial({transparent:true, depthWrite:false, map:texture(c=>{
  c.filter="blur(30px)";
  c.fillStyle="rgba(17,35,48,0.34)"; c.fillRect(65,65,382,382);
})});
const rail = mat(0x7499a8);
const SIDES = [-1,1];
const cube = new T.BoxGeometry(), cylinder = new T.CylinderGeometry(.5,.5,1,24);
const soft = new RoundedBoxGeometry(1,1,1,1,.075);
const flat = new T.PlaneGeometry();
const group = (parent,x,y,z,angle=0) => {
  const g = new T.Group();
  g.position.set(x,y,z);
  g.rotation.y = angle;
  parent.add(g);
  return g;
};
function part(g,m,x,y,z,w,h,d,geo=cube,rx=0,rz=0) {
  const p = new T.Mesh(geo,m);
  p.position.set(x,y,z);
  p.rotation.set(rx,0,rz);
  p.scale.set(w,h,d);
  g.add(p);
  return p;
}

// Small parts share their geometry and are drawn together.
function batch(source, target) {
  const batches = new Map();
  source.updateMatrixWorld(true);
  source.traverse(p=>{
    if (!p.isMesh) return;
    const key = p.geometry.uuid + p.material.uuid;
    if (!batches.has(key)) batches.set(key, { geo:p.geometry, mat:p.material, poses:[] });
    batches.get(key).poses.push(p.matrixWorld);
  });
  for (const {geo, mat, poses} of batches.values()) {
    const mesh = new T.InstancedMesh(geo,mat,poses.length);
    poses.forEach((pose,i)=>mesh.setMatrixAt(i,pose));
    mesh.receiveShadow = true;
    mesh.castShadow = !mat.transparent && !mat.isMeshBasicMaterial;
    target.add(mesh);
  }
}

export function lighting(scene, renderer) {
  const studio = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio,.035).texture;
  scene.environmentIntensity = .36;
  studio.dispose();
  pmrem.dispose();
  return texture(c=>{
    c.fillStyle="#fafafa"; c.fillRect(0,0,512,512);
    for(let i=0;i<24000;i++){
      c.fillStyle=i%2?"#dbe1e6":"#ffffff";
      c.fillRect((i*167.53)%512,(i*i*17.82)%512,1.6,1.6);
    }

  });
}

function wheels(g,w,d) {
  for(const a of SIDES) for(const b of SIDES) {
    const x=a*(w/2-.09), z=b*(d/2-.08);
    part(g,aluminium,x,.129,z,.055,.085,.05);
    part(g,dark,x,.069,z,.134,.046,.134,cylinder,Math.PI/2);
    part(g,white,x,.069,z,.098,.048,.098,cylinder,Math.PI/2);
    part(g,aluminium,x,.069,z,.035,.054,.035,cylinder,Math.PI/2);
  }
}
function tray(g,x,y,z,w,d,h,finish=aluminium) {
  part(g,finish,x,y+h/2,z,w,h,d,soft);
  part(g,steel,x,y+h,z,w+.006,.012,d+.006);
  for(const s of SIDES) {
    part(g,seal,x,y+h*.55,z+s*d/2,w*.3,.04,.009);
    part(g,white,x-w*.32,y+h*.55,z+s*d/2,.065,.035,.01);
  }
}
function storage(g,w,h,d,code) {
  const mobile = code==="TR" || code==="WL";
  const n = Math.ceil(w/1.18), levels = mobile?2:5;
  if(mobile) wheels(g,w,d);
  for(let i=0;i<=n;i++) for(const s of SIDES) {
    const x=(i/n-.5)*(w-.05);
    part(g,steel,x,h/2+(mobile ? .08:0),s*(d/2-.028),.035,h-(mobile ? .16:0),.035,cylinder);
  }
  for(let i=0;i<levels;i++) {
    const y=mobile ? .17+i*.47:.14+i*(h-.21)/(levels-1);
    part(g,steel,0,y,0,w,.034,d);
    for(const s of SIDES) part(g,aluminium,0,y+.04,s*(d/2-.011),w,.017,.02);
    if(i===levels-1 && !mobile) continue;
    const q = Math.max(1,Math.floor(w/.32));
    for(let j=0;j<q;j++) {
      const x=((j+.5)/q-.5)*w;
      if(mobile) {
        if(i===1) for(let k=0;k<2;k++) tray(g,x,y+.02+k*.153,0,w/q-.054,d-.13,.135);
      } else if((j*5+i*3)%9!==3) {
        const height=.135+((i+j)%3)*.035;
        const m=packs[(i*7+j*3)%4];
        part(g,m,x,y+.017+height/2,0,w/q-.048,height,d-.09,soft);
        part(g,white,x,y+.018+height/2,0,.047,height+.003,d-.084);
        for(const s of SIDES) part(g,blue,x,y+.025+height/2,s*(d/2-.04),.033,.03,.004);
      }
    }
  }
  if(mobile) for(const s of SIDES) part(g,dark,s*(w/2-.026),h-.026,0,.041,.041,d-.04);
}

function table(g,w,h,d,code) {
  const desk = ["DK","TA","BN"].includes(code);
  part(g,desk?wood:steel,0,h-.026,0,w,.052,d,soft);
  for(const s of SIDES) {
    const x=s*w*.41;
    part(g,aluminium,x,h/2,0,.084,h-.05,.085);
    part(g,steel,x,.054,0,.064,.048,d*.91);
    for(const t of SIDES) part(g,dark,x,.018,t*d*.39,.06,.036,.06,cylinder);
  }
  part(g,aluminium,0,.22,-d*.24,w*.82,.04,.04);
  if(["PK","OP","DK"].includes(code)) {
    const x=-w*.31;
    part(g,aluminium,x,h+.2,-d*.33,.038,.4,.038);
    part(g,dark,x,h+.34,-d*.28,.39,.252,.039,soft);
    part(g,trackingScreen,x,h+.34,-d*.28+.021,.361,.215,.006);
    part(g,seal,x,h+.013,.06,.36,.025,.135,soft);
    for(let i=0;i<4;i++)part(g,aluminium,x,h+.027,.018+i*.026,.34,.003,.012);
    part(g,white,w*.34,h-.115,0,.34,.135,d*.84);
    part(g,steel,w*.34,h-.1,d*.43,.13,.018,.026);
  }
  if(code==="PK") {
    for(const s of SIDES)part(g,steel,s*w*.44,h+.36,-d*.455,.029,.72,.029);
    part(g,aluminium,0,h+.69,-d*.455,w*.9,.048,.028);
    part(g,steel,0,h+.55,-d*.47,.033,1.1,.033);
    part(g,steel,0,h+1.09,-d*.32,.036,.038,d*.32);
    part(g,aluminium,.266,h+.416,-d*.365,.68,.028,.21);
    part(g,white,0,h+1.09,-.14,w*.81,.052,.22,soft);
    part(g,led,0,h+1.061,-.14,w*.77,.009,.18);
    for(let i=0;i<3;i++)tray(g,.05+i*.216,h+.43,-d*.32,.196,.18,.099,blue);
    tray(g,.26,h,.07,.45,.31,.065);
    part(g,blue,.26,h+.072,.07,.42,.008,.286);
    for(let i=-2;i<=2;i++) {
      part(g,steel,.26,h+.082,.07+i*.044,.012,.293,.012,cylinder,0,Math.PI/2);
      part(g,aluminium,.132,h+.082,.07+i*.044,.078,.017,.021,soft);
    }
  } else if(["HW","BA","SU","SK","KI","DR","EY"].includes(code)) {
    const n=code==="SK"?2:1;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*w*.43;
      part(g,aluminium,x,h+.004,0,w*.78/n,.009,d*.68,soft);
      part(g,seal,x,h+.01,0,w*.64/n,.005,d*.52,soft);
      part(g,steel,x,h+.17,-d*.39,.033,.34,.033,cylinder);
      part(g,steel,x,h+.33,-d*.26,.033,.033,d*.28);
      part(g,steel,x,h+.30,-d*.125,.033,.068,.033,cylinder);
    }
  }
}

const marking = mat(0xdf782e);

// Low-temperature sterilizer: small door, screen and reader above the chamber.
function lowTemperature(g,w,h) {
  part(g,seal,0,.89*h,.005,w,.22*h,.01);
  part(g,white,0,.89*h,.016,.978*w,.21*h,.012);
  part(g,dark,-.17*w,.88*h,.028,.61*w,.105*h,.012,soft);
  part(g,white,-.17*w,.88*h,.0365,.58*w,.094*h,.005);
  [blue,green,marking].forEach((m,j)=>
    part(g,m,(-.19+j*.058)*w,.88*h,.04,.052*w,.09*h,.002));
  part(g,dark,.33*w,.88*h,.0345,.13*w,.066*h,.025,soft);
  part(g,aluminium,.33*w,.88*h,.0495,.095*w,.013,.005);
  part(g,dark,-.11*w,.6*h,.009,.61*w,.31*h,.018,soft);
  part(g,steel,-.11*w,.6*h,.027,.56*w,.29*h,.018,soft);
  part(g,seal,.32*w,.6*h,.0125,.15*w,.115*h,.025,soft);
  part(g,white,.32*w,.6*h,.036,.135*w,.107*h,.022,soft);
  part(g,seal,0,.385*h,.003,w,.005,.006);
  part(g,seal,0,.025*h,.004,w,.05*h,.008);
}

function front(g,w,h,code) {
  if(code==="LT")return lowTemperature(g,w,h);
  const washer=["WD","EW","TW","EC"].includes(code);
  const side=code==="ST" ? -1 : 1;
  const hatch=["HC","HM","HD","HB"].includes(code);
  const x=hatch?0:-side*w*.11, y=h*(washer ? .56:.5), width=w*(hatch ? .81:.65), height=h*(["TW","EC"].includes(code) ? .73:.39);
  part(g,seal,x,y,.009,width,height,.018,soft);
  part(g,washer?dark:steel,x,y,.021,width-.036,height-.04,.019,soft);
  if(washer) part(g,glass,x,y,.041,width-.025,height-.028,.008,soft);
  if(washer)for(let i=-2;i<=2;i++) {
    part(g,aluminium,x,y+i*height*.17,.033,width*.88,.018,.006);
    for(let k=0;k<8;k++)part(g,steel,x+(k-3.5)*width*.106,y+.043+i*height*.17,.033,.006,.063,.005);
  }
  if(washer || hatch) {
    part(g,steel,x,y-height/2-.04,.073,width*.88,.029,.032);
    for(const s of SIDES)part(g,dark,x+s*width*.43,y-height/2-.04,.035,.027,.066,.07);
  }
  for(let i=0;i<5;i++)part(g,seal,0,.05+i*.016,.002,w*.92,.007,.006);
  if(hatch)return;
  const a=side*w*.361, b=h*.72;
  part(g,seal,side*w*.25,h/2,.002,.005,h,.006);
  part(g,white,a,b,.014,.205*w,.52,.024,soft);
  part(g,dark,a,b+.14,.03,.18*w,.13,.019,soft);
  part(g,cycleScreen,a,b+.14,.042,.158*w,.102,.006);
  for(const i of [-1,1]){
    part(g,seal,a,b+i*.049-.018,.038,.078,.018,.078,cylinder,Math.PI/2);
    part(g,white,a,b+i*.049-.018,.05,.064,.009,.064,cylinder,Math.PI/2);
    part(g,dark,a+.007,b+i*.049-.011,.056,.004,.027,.002,cube,0,-.6);
  }
  part(g,red,a,b-.167,.05,.054,.044,.054,cylinder,Math.PI/2);
}


// ---------------------------------------------------------------- smaller items, each drawn from its sheet in equipment.csv
const water = new T.MeshPhysicalMaterial({ color:0x9fd3e0, metalness:0, roughness:.05, transmission:0, transparent:true, opacity:.72 });
const panel = mat(0xc8cdd3, .1, .6), bag = mat(0x2d3338, 0, .8), yellow = mat(0xe3b341), cloth = [mat(0x6fa6b8), mat(0x5c8ea6), mat(0xa9cfd8), mat(0xe9eef0)];
const tilt = (g, a) => { g.rotation.x = a; return g; };

// Ultrasonic bath: stainless tank, lid opened backwards, controls on the front, drain valve on the side.
function bath(g,w,h,d) {
  for(const a of SIDES) for(const b of SIDES) part(g,dark,a*(w/2-.06),.01,b*(d/2-.06),.04,.02,.04,cylinder);
  part(g,steel,0,h*.47,0,w,h*.9,d,soft);
  part(g,steel,0,h-.02,0,w+.01,.03,d+.01);
  part(g,mat(0xaab8c2,.45,.3),0,h-.004,-d*.07,w*.84,.012,d*.66);
  part(g,water,0,h-.012,-d*.07,w*.8,.01,d*.62);
  for(let i=-3;i<=3;i++) part(g,aluminium,i*w*.11,h-.045,-d*.07,.006,.012,d*.56);
  const lid=tilt(group(g,0,h+.01,-d/2+.02),-1.95);
  part(lid,steel,0,0,d*.33,w*.86,.016,d*.66);
  part(lid,aluminium,0,.02,d*.6,w*.3,.022,.025);
  part(g,dark,w*.06,h*.6,d/2+.004,w*.62,h*.26,.01,soft);
  part(g,cycleScreen,-w*.13,h*.6,d/2+.011,w*.18,h*.17,.002);
  for(let i=0;i<3;i++) part(g,white,w*(.08+i*.085),h*.6,d/2+.012,.034,.012,.034,cylinder,Math.PI/2);
  part(g,green,w*.32,h*.6,d/2+.011,.022,.022,.004);
  for(const s of SIDES) part(g,aluminium,s*(w/2+.018),h*.72,0,.022,.03,d*.42);
  part(g,steel,w/2+.03,h*.1,d*.22,.03,.06,.03,cylinder,0,Math.PI/2);
  part(g,red,w/2+.065,h*.1,d*.22,.05,.02,.02);
}
// Biological indicator incubator: wells on top, screen on the sloped front.
function incubator(g,w,h,d) {
  part(g,white,0,h*.42,0,w,h*.84,d,soft);
  part(g,dark,0,h*.56,d/2+.004,w*.72,h*.3,.01,soft);
  part(g,cycleScreen,-w*.08,h*.56,d/2+.011,w*.42,h*.22,.002);
  for(let i=0;i<2;i++) part(g,white,w*(.2+i*.1),h*.56,d/2+.012,.03,.01,.03,cylinder,Math.PI/2);
  for(let i=0;i<4;i++) for(let j=0;j<3;j++) {
    part(g,seal,(i-1.5)*w*.2,h*.84,(j-1)*d*.15-d*.12,.05,.012,.05,cylinder);
    part(g,dark,(i-1.5)*w*.2,h*.846,(j-1)*d*.15-d*.12,.028,.01,.028,cylinder);
  }
}
// Main switchboard and UPS: grey cabinets with doors and handles, vent grilles on the UPS.
function switchboard(g,w,h,d) {
  const n=Math.max(2,Math.round(w/.6)), cw=w/n;
  part(g,dark,0,.05,0,w,.1,d*.96);
  for(let j=0;j<n;j++) {
    const x=((j+.5)/n-.5)*w, ups=j===n-1;
    part(g,panel,x,(h+.1)/2,0,cw-.006,h-.1,d);
    part(g,mat(0xd5d9de,.1,.55),x,(h+.1)/2,d/2+.006,cw-.04,h-.2,.012);
    part(g,seal,x+cw*.36,h*.52,d/2+.02,.022,.2,.025);
    if(ups) {
      for(let k=0;k<10;k++) for(const y of [.3,h-.35]) part(g,dark,x,y+k*.022,d/2+.014,cw*.62,.008,.004);
      part(g,dark,x,h*.66,d/2+.014,cw*.36,.1,.006,soft);
      part(g,green,x-cw*.1,h*.66,d/2+.019,.03,.03,.002);
    } else {
      part(g,mat(0xbcc2c8),x,h*.82,d/2+.014,cw*.5,.05,.004);
      for(let k=0;k<3;k++) part(g,dark,x-cw*.15+k*cw*.15,h*.72,d/2+.016,.04,.04,.006);
    }
  }
  part(g,panel,0,h+.01,0,w,.02,d);
}
// Cleaning trolley for one area: two buckets with a wringer, mop, bag frame, castors.
function cleaningTrolley(g,w,h,d) {
  wheels(g,w,d);
  part(g,aluminium,0,.17,0,w,.03,d);
  for(const [x,m] of [[-w*.22,blue],[w*.05,red]]) {
    part(g,m,x,.32,d*.12,w*.24,.27,d*.42,cylinder);
    part(g,seal,x,.46,d*.12,w*.25,.012,d*.43,cylinder);
  }
  part(g,mat(0x8aa0b0),-w*.22,.52,d*.12,w*.2,.1,d*.2,soft);
  part(g,aluminium,w*.05,.75,d*.12,.026,.9,.026,cylinder);
  part(g,cloth[3],w*.05,.33,d*.12,w*.16,.02,d*.12);
  for(const s of SIDES) part(g,aluminium,w*.33+s*w*.12,.64,-d*.3,.025,.95,.025);
  part(g,aluminium,w*.33,1.08,-d*.3,w*.28,.025,.025);
  part(g,aluminium,w*.33,1.08,0,w*.28,.025,d*.6);
  part(g,bag,w*.33,.82,-d*.02,w*.24,.5,d*.5,soft);
  part(g,yellow,w*.33,1.06,-d*.02,w*.25,.02,d*.52);
  part(g,steel,-w*.12,.95,-d*.32,w*.6,.025,d*.3);
  part(g,steel,-w*.12,.64,-d*.42,.03,.6,.03);
}
// Clean clothing cabinet: open shelves of folded clothing, glove and cap dispensers on the side.
function clothing(g,w,h,d) {
  for(const s of SIDES) part(g,steel,s*(w/2-.01),h/2,0,.02,h,d);
  part(g,white,0,h/2,-d/2+.01,w,h,.02);
  const levels=5, n=Math.max(1,Math.floor((w-.04)/.34));
  for(let k=0;k<=levels;k++) part(g,steel,0,.08+k*(h-.1)/levels,0,w-.03,.02,d-.02);
  for(let k=0;k<levels;k++) for(let j=0;j<n;j++) {
    const x=((j+.5)/n-.5)*(w-.06), y=.09+k*(h-.1)/levels;
    part(g,cloth[(j+k)%4],x,y+.07,.02,Math.min(.3,(w-.06)/n-.03),.13,d*.7,soft);
  }
  for(let k=0;k<3;k++) {
    part(g,[white,blue,green][k],w/2+.06,1.05+k*.2,0,.1,.16,.26,soft);
    part(g,dark,w/2+.112,1.05+k*.2,0,.004,.03,.12);
  }
}
// Storage cupboard: two doors with handles.
function cupboard(g,w,h,d) {
  part(g,seal,0,.03,0,w*.96,.06,d*.94);
  part(g,white,0,(h+.06)/2,0,w,h-.06,d-.02);
  for(const s of SIDES) {
    part(g,white,s*w/4,(h+.06)/2,d/2-.004,w/2-.008,h-.08,.018);
    part(g,aluminium,s*.035,h*.53,d/2+.016,.016,.28,.022);
  }
}
// Lockers: narrow doors with vent slots and a lock each.
function lockers(g,w,h,d) {
  part(g,seal,0,.04,0,w,.08,d*.94);
  part(g,panel,0,(h+.08)/2,0,w,h-.08,d-.02);
  const n=Math.max(1,Math.round(w/.3));
  for(let j=0;j<n;j++) {
    const x=((j+.5)/n-.5)*w;
    part(g,mat(0xe3e8ec,.05,.5),x,(h+.08)/2,d/2-.002,w/n-.012,h-.1,.016);
    for(let k=0;k<5;k++) for(const y of [h-.16,.26]) part(g,dark,x,y-k*.022,d/2+.008,w/n*.5,.007,.003);
    part(g,aluminium,x+w/n*.3,h*.55,d/2+.012,.026,.05,.012,cylinder,Math.PI/2);
    part(g,mat(0xffffff),x,h-.06,d/2+.008,w/n*.45,.04,.003);
  }
}
// Rooflight: curb, frame and glazed dome.
function rooflight(g,w,l) {
  part(g,aluminium,0,.08,0,w,.16,l);
  part(g,seal,0,.165,0,w+.04,.02,l+.04);
  part(g,glass,0,.27,0,w*.94,.2,l*.92,soft);
  for(let i=1;i<4;i++) part(g,aluminium,w*(i/4-.5),.28,0,.02,.2,l*.92);
}
// Air handling unit: long casing in sections with access doors, intake louvres, fan, duct collars.
function airUnit(g,w,h,d) {
  for(const s of SIDES) part(g,steel,0,.06,s*(d/2-.08),w,.12,.12);
  part(g,panel,0,h/2+.06,0,w,h-.12,d);
  const sections=[.16,.2,.18,.24,.22]; let x=-w/2;
  sections.forEach((f,j)=>{
    const sw=w*f, cx=x+sw/2; x+=sw;
    part(g,seal,x,h/2+.06,d/2+.004,.02,h-.14,.01);
    if(j===0) for(let k=0;k<14;k++) part(g,dark,cx,.35+k*.11,d/2+.006,sw*.8,.03,.01);
    else {
      part(g,mat(0xd3d8dd,.1,.55),cx,h/2+.06,d/2+.008,sw*.8,h*.72,.014);
      for(const y of [h*.62,h*.4]) part(g,dark,cx+sw*.32,y,d/2+.022,.03,.08,.03);
      if(j===3) { part(g,glass,cx-sw*.15,h*.62,d/2+.017,.18,.18,.006); part(g,dark,cx-sw*.15,h*.62,d/2+.01,.15,.15,.004,cylinder,Math.PI/2); }
    }
  });
  for(const [a,b] of [[.18,.55],[-.3,.5]]) {
    part(g,aluminium,w*a,h+.12,0,b,.24,d*.5);
    part(g,seal,w*a,h+.25,0,b+.04,.03,d*.5+.04);
  }
}

function cabinet(g,w,h,d,code) {
  const trolley=code==="TT", base=trolley ? .16:.06;
  if(trolley)wheels(g,w,d);
  else part(g,seal,0,.03,0,w*.95,.06,d*.94);
  const n=Math.ceil(w/.59);
  part(g,aluminium,0,(h+base)/2,0,w,h-base,d-.026);
  for(let j=0;j<n;j++) {
    const x=((j+.5)/n-.5)*w;
    part(g,trolley?steel:white,x,(h+base)/2,d/2-.013,w/n-.009,h-base-.009,.026);
    part(g,seal,x-w/n*.33,h*.53,d/2+.013,.022,.17,.027);
    for(let k=0;k<4;k++)part(g,aluminium,x,h-.1-.022*k,d/2+.002,w/n*.46,.008,.005);
    if(["DC","EC"].includes(code))part(g,glass,x,h*.57,d/2+.004,w/n*.53,h*.57,.012,soft);
  }
  if(code==="WA")part(g,red,0,h-.03,0,w,.062,d);
}

export function furnish(scene,G,P,equipment,objects,passThrough,walls,inside) {
  const details=new T.Group(), upper=new T.Group(), ceiling=new T.Group(), roof=new T.Group();
  const place=(parent,x,y,z,angle=0)=>{
    const v=P(x,y,z);
    return group(parent,v.x,v.y,v.z,angle);
  };
  for(const [i,it] of equipment.entries()) {
    const {code,w,l,high:h,x,y,reserved,overhead}=it;
    if(reserved) {
      // Reserved sterilizer place: dashed outline on the wall of room 19.
      if(code==="ST") {
        const wall=Math.min(...G.rooms.find(r=>r.num===19).poly.map(p=>p[0]));
        const g=place(upper,wall-G.T_INT/2-.002,y,0,-Math.PI/2);
        for(const s of SIDES)for(let j=0;j<16;j++)
          part(g,marking,s*l/2,h*(j+.5)/16,0,.022,h/26,.004);
        for(let j=0;j<8;j++)
          part(g,marking,l*((j+.5)/8-.5),h,0,l/13,.022,.004);
      }
      continue;
    }
    const viewer=!G.rooms.length; // the machine page draws one item, on its own
    if(overhead && !viewer)continue;
    if(code==="RL") {
      // In the unit the rooflight sits in the ceiling; on its own page it stands on the floor.
      objects[i].visible=false;
      const r=place(viewer?details:roof,x,y,viewer?0:3);
      if(l>w)r.rotation.y=Math.PI/2;
      rooflight(r,Math.max(w,l),Math.min(w,l));
      continue;
    }
    const g=place(details,x,y,0);
    part(place(details,x,y,0),shadow,0,.013,0,w*1.15+.22,l*1.15+.22,1,flat,-Math.PI/2);
    if(passThrough.has(code)) {
      for (const body of objects[i].children) {
        if (!body.isGroup) continue;
        const face = group(g,0,0,0,body.rotation.y);
        const { depth, width } = body.userData;
        front(group(face,0,0,depth),width,h,code);
      }
      continue;
    }
    // The plain box stays, to be touched and selected.
    objects[i].userData.shell=true;
    objects[i].material.transparent=true;
    // It is invisible until it is selected.
    objects[i].visible=false;
    objects[i].material.opacity=.35;
    objects[i].material.depthWrite=false;
    objects[i].castShadow=false;
    const width=Math.max(w,l), depth=Math.min(w,l);
    if(code==="EC") {
      part(g,steel,0,h/2,0,w,h,l);
      front(group(g,0,0,-l/2,Math.PI),w,h,code);
      continue;
    }
    if(l>w)g.rotation.y=Math.PI/2;
    const own={US:bath,BI:incubator,SB:switchboard,CL:cleaningTrolley,GC:clothing,CB:cupboard,LK:lockers,AHU:airUnit}[code];
    if(own){own(g,width,h,depth);continue;}
    if(["SH","CR","TR","WL"].includes(code)) storage(g,width,h,depth,code);
    else if(["PK","TB","OP","TA","DK","BN","HW","BA","SU","SK","DR","EY","KI"].includes(code)) table(g,width,h,depth,code);
    else if(["WT","CP","SO","RO"].includes(code)) {
      const n=code==="RO"?3:1;
      for(let j=0;j<n;j++){
        const a=((j+.5)/n-.5)*width, diameter=width/n*.88;
        part(g,j%2?blue:steel,a,h*.46,0,diameter,h*.89,diameter,cylinder);
        for(const b of [.12,.81])part(g,seal,a,h*b,0,diameter+.012,.032,diameter+.012,cylinder);
        part(g,aluminium,a,h*.93,0,.085,.13,.085,cylinder);
      }
      part(g,blue,0,h-.035,0,width,.062,.062);
    } else if(["WC","SW","SS"].includes(code)){
      const cubicle=place(details,x,y,0);
      if(code!=="SS"){
        for(const s of SIDES)part(cubicle,white,s*(w/2-.02),h/2,0,.04,h,l);
        part(cubicle,white,0,h/2,-l/2+.02,w,h,.04);
      }
      if(code==="WC"){
        part(cubicle,white,0,.56,-l*.32,.45,.78,.21,soft);
        part(cubicle,white,0,.22,-l*.12,.42,.44,.66,cylinder);
        part(cubicle,aluminium,0,.45,-l*.12,.29,.02,.42,cylinder);
      }else{
        part(cubicle,steel,0,h/2,-l*.39,.036,h,.036,cylinder);
        part(cubicle,steel,0,h-.08,-l*.21,.033,.033,l*.39);
        part(cubicle,aluminium,0,h-.115,-l*.02,.19,.06,.19,cylinder);
      }
    }else cabinet(g,width,h,depth,code);
  }
  for(const m of walls.children) {
    if(m.userData.low!==0)continue;
    const {width:w,depth:d}=m.geometry.parameters;
    part(details,shadow,m.position.x,.009,m.position.z,w*1.22+.38,d*1.22+.38,1,flat,-Math.PI/2);
    for(const [y,h,extra,finish] of [[.065,.13,.018,aluminium],[.81,.125,.03,rail],[.89,.016,.032,steel]]) {
      part(details,finish,m.position.x,y,m.position.z,w+(w<d?extra:0),h,d+(w>d?extra:0));
    }
  }
  for(const {x,y,d,w} of G.doors){
    const g=place(details,x,y,0,d==="h"?0:Math.PI/2);
    const high=place(upper,x,y,0,g.rotation.y);
    for(const a of [.019,w-.019]){
      part(g,aluminium,a,.6,0,.038,1.2,.17);
      part(high,aluminium,a,1.65,0,.038,.9,.17);
    }
    const leaf=place(ceiling,x,y,0,g.rotation.y);
    part(leaf,white,w/2,1.05,0,w-.076,2.1,.055);
    part(leaf,steel,w/2,.16,0,w-.08,.31,.061);
    part(leaf,seal,w/2,1.55,0,w*.37,.58,.065,soft);
    part(leaf,glass,w/2,1.55,0,w*.37-.04,.54,.076,soft);
    part(leaf,steel,.14,.98,0,.035,.035,.18);
    for(const s of SIDES)part(leaf,steel,.215,.98,s*.09,.18,.03,.03);
    part(high,aluminium,w/2,2.11,0,w,.065,.18);
    for(const s of SIDES)part(high,rail,w/2,2.32,s*.072,w*.54,.135,.019);
  }
  for(const [x,y,u,v] of G.windows){
    const g=place(upper,x,y,0,y===v?0:Math.PI/2);
    const w=Math.hypot(u-x,v-y), n=Math.ceil(w/1.25);
    for(const z of [1.02,2.18])part(g,aluminium,w/2,z,0,w,.052,.17);
    for(let i=0;i<=n;i++)part(g,steel,w*i/n,1.6,0,.041,1.2,.09);
  }
  for(const l of G.lifts){
    const [x,y]=l.poly[0], s=x<0?-1:1;
    const g=place(details,x+1.2,y+1.2,0);
    for(const a of SIDES){
      part(g,aluminium,0,.6,a*1.16,2.4,1.2,.08);
      part(g,steel,0,.83,a*1.09,2.3,.053,.043);
    }
    part(g,aluminium,s*1.16,.6,0,.08,1.2,2.4);
  }
  // The ceiling follows the shape of the rooms and leaves the rooflights open.
  const rooflights=equipment.filter(it=>it.code==="RL");
  const sky=new T.MeshBasicMaterial({color:0xe4f5ff});
  const steps=(values,pitch)=>{
    const a=Math.min(...values), b=Math.max(...values);
    const n=Math.max(1,Math.round((b-a)/pitch));
    return Array.from({length:n+1},(_,i)=>a+i*(b-a)/n);
  };
  for(const r of G.rooms) {
    const grid=(axis,pitch)=>{
      const coords=r.poly.map(p=>p[axis]);
      const lines=new Set([...coords,...steps(coords,pitch)]);
      if(r.num===10) for(const l of rooflights) for(const p of l.poly) lines.add(p[axis]);
      return [...lines].sort((a,b)=>a-b);
    };
    const xs=grid(0,1.2), ys=grid(1,.6);
    for(let i=1;i<xs.length;i++) for(let j=1;j<ys.length;j++) {
      const x=(xs[i-1]+xs[i])/2, y=(ys[j-1]+ys[j])/2;
      if(!inside([x,y],r.poly) || rooflights.some(l=>inside([x,y],l.poly)))continue;
      const w=xs[i]-xs[i-1], d=ys[j]-ys[j-1];
      if(Math.min(w,d)<.01)continue;
      const g=place(roof,x,y,3);
      part(g,aluminium,0,.022,0,w,.04,d);
      part(g,white,0,0,0,w-.008,.012,d-.008);
    }
    const xx=steps(r.poly.map(p=>p[0]),2.4), yy=steps(r.poly.map(p=>p[1]),2.4);
    for(let i=1;i<xx.length;i++) for(let j=1;j<yy.length;j++) {
      const x=(xx[i-1]+xx[i])/2,y=(yy[j-1]+yy[j])/2;
      if(!SIDES.every(a=>SIDES.every(b=>inside([x+a*.61,y+b*.31],r.poly))))continue;
      if(rooflights.some(l=>Math.abs(x-l.x)<l.w/2+.61 && Math.abs(y-l.y)<l.l/2+.31))continue;
      const g=place(roof,x,y,2.97);
      part(g,aluminium,0,0,0,1.19,.048,.59);
      part(g,led,0,-.026,0,1.13,.012,.53);
    }
  }
  for(const {x,y,w,l} of rooflights) {
    const g=place(roof,x,y,3);
    part(g,sky,0,0,0,w,.01,l);
    for(const s of SIDES)part(g,aluminium,s*w/2,0,0,.04,.06,l);
  }
  batch(details,scene);
  const frames=new T.Group();
  batch(upper,frames);
  batch(roof,ceiling);
  scene.add(frames,ceiling);
  ceiling.visible=false;
  return {frames,ceiling};
}
