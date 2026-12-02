/* Affine transforms: row-major 3x4 matrices; local voxel data stays on its grid. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VFTransform = factory();
})(globalThis, function () {
  'use strict';
  const identity = () => [1,0,0,0, 0,1,0,0, 0,0,1,0];
  const point = (m,p) => [m[0]*p[0]+m[1]*p[1]+m[2]*p[2]+m[3], m[4]*p[0]+m[5]*p[1]+m[6]*p[2]+m[7], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]+m[11]];
  const vector = (m,p) => [m[0]*p[0]+m[1]*p[1]+m[2]*p[2], m[4]*p[0]+m[5]*p[1]+m[6]*p[2], m[8]*p[0]+m[9]*p[1]+m[10]*p[2]];
  const normalize = v => {
    const length = Math.hypot(...v);
    if (!Number.isFinite(length) || length < 1e-12) throw new Error('方向必须是有效的非零向量');
    return v.map(n => n / length);
  };
  function multiply(a,b) {
    const out = new Array(12);
    for (let r=0;r<3;r++) for (let c=0;c<4;c++)
      out[r*4+c] = a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0);
    return out;
  }
  function inverse(m) {
    const [a,b,c,tx,d,e,f,ty,g,h,i,tz] = m;
    const det = a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
    if (!Number.isFinite(det) || Math.abs(det)<1e-12) throw new Error('变换矩阵不可逆');
    const out = [(e*i-f*h)/det,(c*h-b*i)/det,(b*f-c*e)/det,0,
      (f*g-d*i)/det,(a*i-c*g)/det,(c*d-a*f)/det,0,
      (d*h-e*g)/det,(b*g-a*h)/det,(a*e-b*d)/det,0];
    const t = vector(out,[tx,ty,tz]);
    out[3]=-t[0];out[7]=-t[1];out[11]=-t[2];return out;
  }
  function rotation(axis,degrees) {
    const [x,y,z] = normalize(axis), rad = degrees*Math.PI/180;
    if (!Number.isFinite(rad)) throw new Error('角度必须是有限数值');
    const c=Math.cos(rad),s=Math.sin(rad),t=1-c;
    return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,0,
      t*x*y+s*z,t*y*y+c,t*y*z-s*x,0,
      t*x*z-s*y,t*y*z+s*x,t*z*z+c,0];
  }
  const translation = d => [1,0,0,d[0],0,1,0,d[1],0,0,1,d[2]];
  const scaling = s => [s[0],0,0,0,0,s[1],0,0,0,0,s[2],0];
  // T(p) M T(-p): translation is t + p - Lp, so the pivot stays fixed.
  function around(m,p) {
    const out=m.slice(), lp=vector(m,p);
    out[3]+=p[0]-lp[0];out[7]+=p[1]-lp[1];out[11]+=p[2]-lp[2];return out;
  }
  function normal(m,n) {
    const inv=inverse(m);
    return normalize([inv[0]*n[0]+inv[4]*n[1]+inv[8]*n[2],inv[1]*n[0]+inv[5]*n[1]+inv[9]*n[2],inv[2]*n[0]+inv[6]*n[1]+inv[10]*n[2]]);
  }
  function bounds(m,box) {
    const mn=[Infinity,Infinity,Infinity],mx=[-Infinity,-Infinity,-Infinity];
    for(let k=0;k<8;k++) {
      const p=point(m,[k&1?box.mx[0]:box.mn[0],k&2?box.mx[1]:box.mn[1],k&4?box.mx[2]:box.mn[2]]);
      for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],p[a]);mx[a]=Math.max(mx[a],p[a]);}
    }
    return {mn,mx};
  }
  function valid(m) { return Array.isArray(m)&&m.length===12&&m.every(Number.isFinite); }
  return {identity,point,vector,normalize,multiply,inverse,rotation,translation,scaling,around,normal,bounds,valid};
});
