// MINI CAM — geometry kernel in Rust (by Ryan Nguyen).
// 1. BSP solid booleans (union / subtract / intersect), same algorithm as solid.js.
// 2. Signed distance field of 2D loops for pocket / contour offsets (engine.js makeField).
// 3. STL mesh → height map and cutter-location map for 3D toolpaths (engine.js meshHeightmap / clMap).
// Built to WebAssembly by build_geo.sh. All memory comes from the caller (JS hands over a scratch block).
#![no_std]
#![feature(core_intrinsics)]
#![allow(internal_features)]
#![allow(clippy::missing_safety_doc)]
use core::intrinsics::sqrtf64;

#[inline(always)] fn sqrt(v: f64) -> f64 { #[allow(unused_unsafe)] unsafe { sqrtf64(v) } }
#[inline(always)] fn floor_i(v: f64) -> i64 { let t = v as i64; if (t as f64) > v { t - 1 } else { t } }
#[inline(always)] fn ceil_i(v: f64) -> i64 { let t = v as i64; if (t as f64) < v { t + 1 } else { t } }
#[inline(always)] fn round_i(v: f64) -> i64 { floor_i(v + 0.5) }
#[inline(always)] fn mn(a: i64, b: i64) -> i64 { if a < b { a } else { b } }
#[inline(always)] fn mx(a: i64, b: i64) -> i64 { if a > b { a } else { b } }
#[inline(always)] fn fmin(a: f64, b: f64) -> f64 { if a < b { a } else { b } }
#[inline(always)] fn fmax(a: f64, b: f64) -> f64 { if a > b { a } else { b } }

// ================================================================ 1. BSP booleans
const EPS: f64 = 1e-5;
static mut TY: [u8; 1 << 16] = [0; 1 << 16];
static mut INFO: [u32; 8] = [0; 8];

struct K {
    vx: *mut f64, nv: usize, cv: usize,              // vertices (xyz)
    ps: *mut u32, pk: *mut u32, pl: *mut f64, pn: *mut i32, np: usize, cp: usize, // polys: first vertex, count, plane (nx ny nz w), next
    ql: *mut f64, qf: *mut i32, qb: *mut i32, qp: *mut i32, qh: *mut u8, nn: usize, cn: usize, // nodes
    s1: *mut i32, c1: usize, s2: *mut i32, c2: usize,
    err: bool,
}

impl K {
    unsafe fn poly(&mut self, vs: usize, k: usize, pl: *const f64) -> i32 {
        if self.np >= self.cp { self.err = true; return -1; }
        let i = self.np; self.np += 1;
        *self.ps.add(i) = vs as u32; *self.pk.add(i) = k as u32; *self.pn.add(i) = -1;
        for c in 0..4 { *self.pl.add(i * 4 + c) = *pl.add(c); }
        i as i32
    }
    unsafe fn node(&mut self) -> i32 {
        if self.nn >= self.cn { self.err = true; return -1; }
        let i = self.nn; self.nn += 1;
        *self.qf.add(i) = -1; *self.qb.add(i) = -1; *self.qp.add(i * 2) = -1; *self.qp.add(i * 2 + 1) = -1; *self.qh.add(i) = 0;
        i as i32
    }
    #[inline(always)] unsafe fn push(&mut self, l: *mut i32, p: i32) { *self.pn.add(p as usize) = -1; if *l < 0 { *l = p; } else { *self.pn.add(*l.add(1) as usize) = p; } *l.add(1) = p; }
    unsafe fn vtx(&mut self, x: f64, y: f64, z: f64) {
        let i = self.nv; self.nv += 1;
        *self.vx.add(i * 3) = x; *self.vx.add(i * 3 + 1) = y; *self.vx.add(i * 3 + 2) = z;
    }

    /// split poly p by plane (n, w) into coplanar-front / coplanar-back / front / back lists
    unsafe fn split(&mut self, n: [f64; 4], p: i32, cf: *mut i32, cb: *mut i32, f: *mut i32, b: *mut i32) {
        let pu = p as usize; let vs = *self.ps.add(pu) as usize; let k = *self.pk.add(pu) as usize;
        if k > (1 << 16) { self.err = true; return; }
        let ty_ = core::ptr::addr_of_mut!(TY) as *mut u8;
        let mut all = 0u8;
        for i in 0..k {
            let v = self.vx.add((vs + i) * 3);
            let t = n[0] * *v + n[1] * *v.add(1) + n[2] * *v.add(2) - n[3];
            let ty = if t < -EPS { 2 } else if t > EPS { 1 } else { 0 };
            *ty_.add(i) = ty; all |= ty;
        }
        if all == 0 {
            let pl = self.pl.add(pu * 4);
            if n[0] * *pl + n[1] * *pl.add(1) + n[2] * *pl.add(2) > 0.0 { self.push(cf, p) } else { self.push(cb, p) }
            return;
        }
        if all == 1 { self.push(f, p); return; }
        if all == 2 { self.push(b, p); return; }
        if self.nv + 2 * (k + 2) > self.cv { self.err = true; return; }
        let pl = self.pl.add(pu * 4);
        for side in 1..3u8 {
            let start = self.nv;
            for i in 0..k {
                let j = if i + 1 == k { 0 } else { i + 1 };
                let (ti, tj) = (*ty_.add(i), *ty_.add(j));
                let vi = self.vx.add((vs + i) * 3); let vj = self.vx.add((vs + j) * 3);
                let (xi, yi, zi) = (*vi, *vi.add(1), *vi.add(2));
                if ti != (3 - side) { self.vtx(xi, yi, zi); }
                if (ti | tj) == 3 {
                    let (dx, dy, dz) = (*vj - xi, *vj.add(1) - yi, *vj.add(2) - zi);
                    let t = (n[3] - (n[0] * xi + n[1] * yi + n[2] * zi)) / (n[0] * dx + n[1] * dy + n[2] * dz);
                    self.vtx(xi + dx * t, yi + dy * t, zi + dz * t);
                }
            }
            let cnt = self.nv - start;
            if cnt >= 3 { let q = self.poly(start, cnt, pl); if q < 0 { return; } self.push(if side == 1 { f } else { b }, q); }
        }
    }
    unsafe fn plane(&self, nd: usize) -> [f64; 4] { let q = self.ql.add(nd * 4); [*q, *q.add(1), *q.add(2), *q.add(3)] }

    unsafe fn build(&mut self, root: i32, list: i32) {
        let mut sp = 0usize;
        *self.s2 = root; *self.s2.add(1) = list; sp = sp + 1;
        while sp > 0 && !self.err {
            sp -= 1; let nd = *self.s2.add(sp * 2) as usize; let mut l = *self.s2.add(sp * 2 + 1);
            if l < 0 { continue; }
            if *self.qh.add(nd) == 0 {
                let pl = self.pl.add(l as usize * 4);
                for c in 0..4 { *self.ql.add(nd * 4 + c) = *pl.add(c); }
                *self.qh.add(nd) = 1;
            }
            let n = self.plane(nd); let mut f = [-1i32; 2]; let mut b = [-1i32; 2]; let cp = self.qp.add(nd * 2); let (fp, bp) = (f.as_mut_ptr(), b.as_mut_ptr());
            while l >= 0 { let nx = *self.pn.add(l as usize); self.split(n, l, cp, cp, fp, bp); l = nx; if self.err { return; } }
            let (f, b) = (*fp, *bp);
            if f >= 0 { if *self.qf.add(nd) < 0 { let c = self.node(); if c < 0 { return; } *self.qf.add(nd) = c; }
                if (sp + 1) * 2 > self.c2 { self.err = true; return; }
                *self.s2.add(sp * 2) = *self.qf.add(nd); *self.s2.add(sp * 2 + 1) = f; sp += 1; }
            if b >= 0 { if *self.qb.add(nd) < 0 { let c = self.node(); if c < 0 { return; } *self.qb.add(nd) = c; }
                if (sp + 1) * 2 > self.c2 { self.err = true; return; }
                *self.s2.add(sp * 2) = *self.qb.add(nd); *self.s2.add(sp * 2 + 1) = b; sp += 1; }
        }
    }
    /// all nodes of the tree into s1; returns the count
    unsafe fn nodes(&mut self, root: i32) -> usize {
        // s1 front half: result, s2: work stack
        let mut n = 0usize; let mut sp = 1usize; *self.s2 = root;
        while sp > 0 { sp -= 1; let nd = *self.s2.add(sp) as usize; if n >= self.c1 { self.err = true; return 0; } *self.s1.add(n) = nd as i32; n += 1;
            for c in [*self.qf.add(nd), *self.qb.add(nd)] { if c >= 0 { if sp >= self.c2 { self.err = true; return 0; } *self.s2.add(sp) = c; sp += 1; } } }
        n
    }
    unsafe fn flip(&mut self, p: usize) {
        let vs = *self.ps.add(p) as usize; let k = *self.pk.add(p) as usize;
        let (mut a, mut b) = (0usize, k - 1);
        while a < b { for c in 0..3 { let t = *self.vx.add((vs + a) * 3 + c); *self.vx.add((vs + a) * 3 + c) = *self.vx.add((vs + b) * 3 + c); *self.vx.add((vs + b) * 3 + c) = t; } a += 1; b -= 1; }
        for c in 0..4 { *self.pl.add(p * 4 + c) = -*self.pl.add(p * 4 + c); }
    }
    unsafe fn invert(&mut self, root: i32) {
        let n = self.nodes(root);
        for i in 0..n { let nd = *self.s1.add(i) as usize;
            let mut l = *self.qp.add(nd * 2); while l >= 0 { self.flip(l as usize); l = *self.pn.add(l as usize); }
            if *self.qh.add(nd) != 0 { for c in 0..4 { *self.ql.add(nd * 4 + c) = -*self.ql.add(nd * 4 + c); } }
            let t = *self.qf.add(nd); *self.qf.add(nd) = *self.qb.add(nd); *self.qb.add(nd) = t; }
    }
    unsafe fn clip_polys(&mut self, root: i32, list: i32, out: *mut i32) {
        if *self.qh.add(root as usize) == 0 { let mut l = list; while l >= 0 { let nx = *self.pn.add(l as usize); self.push(out, l); l = nx; } return; }
        let mut sp = 1usize; *self.s2 = root; *self.s2.add(1) = list;
        while sp > 0 && !self.err {
            sp -= 1; let nd = *self.s2.add(sp * 2) as usize; let mut l = *self.s2.add(sp * 2 + 1);
            if l < 0 { continue; }
            let n = self.plane(nd); let mut f2 = [-1i32; 2]; let mut b2 = [-1i32; 2]; let (fp, bp) = (f2.as_mut_ptr(), b2.as_mut_ptr());
            while l >= 0 { let nx = *self.pn.add(l as usize); self.split(n, l, fp, bp, fp, bp); l = nx; if self.err { return; } }
            let (f, b) = (*fp, *bp);
            let cf = *self.qf.add(nd);
            if cf >= 0 { if (sp + 1) * 2 > self.c2 { self.err = true; return; } *self.s2.add(sp * 2) = cf; *self.s2.add(sp * 2 + 1) = f; sp += 1; }
            else { let mut q = f; while q >= 0 { let nx = *self.pn.add(q as usize); self.push(out, q); q = nx; } }
            let cb = *self.qb.add(nd);
            if cb >= 0 { if (sp + 1) * 2 > self.c2 { self.err = true; return; } *self.s2.add(sp * 2) = cb; *self.s2.add(sp * 2 + 1) = b; sp += 1; }
        }
    }
    /// polygon outside the box (with margin)?
    unsafe fn far(&self, p: usize, bx: &[f64; 6]) -> bool {
        let vs = *self.ps.add(p) as usize; let k = *self.pk.add(p) as usize; let mut b = [1e300, 1e300, 1e300, -1e300, -1e300, -1e300];
        for i in 0..k { for c in 0..3 { let v = *self.vx.add((vs + i) * 3 + c); if v < b[c] { b[c] = v; } if v > b[c + 3] { b[c + 3] = v; } } }
        for c in 0..3 { if b[c + 3] < bx[c] - 1e-4 || b[c] > bx[c + 3] + 1e-4 { return true; } }
        false
    }
    /// clip every node list of tree a by tree bsp. Polygons clear of the other solid's box are not split:
    /// they are kept when bsp is the solid itself, dropped when bsp is its complement (keep_far = false).
    unsafe fn clip_to(&mut self, a: i32, bsp: i32, bx: &[f64; 6], keep_far: bool) {
        let n = self.nodes(a);
        for i in 0..n { if self.err { return; } let nd = *self.s1.add(i) as usize; let mut l = *self.qp.add(nd * 2); *self.qp.add(nd * 2) = -1; *self.qp.add(nd * 2 + 1) = -1;
            let mut near = [-1i32; 2]; let np_ = near.as_mut_ptr();
            while l >= 0 { let nx = *self.pn.add(l as usize); if self.far(l as usize, bx) { if keep_far { self.push(self.qp.add(nd * 2), l); } } else { self.push(np_, l); } l = nx; }
            let h = *np_; if h >= 0 { self.clip_polys(bsp, h, self.qp.add(nd * 2)); } }
    }
    unsafe fn all(&mut self, root: i32) -> i32 {
        let n = self.nodes(root); let mut out = [-1i32; 2]; let op = out.as_mut_ptr();
        for i in 0..n { let nd = *self.s1.add(i) as usize; let mut l = *self.qp.add(nd * 2); *self.qp.add(nd * 2) = -1; *self.qp.add(nd * 2 + 1) = -1;
            while l >= 0 { let nx = *self.pn.add(l as usize); self.push(op, l); l = nx; } }
        *op
    }
}

#[inline(always)] fn al8(v: usize) -> usize { (v + 7) & !7 }

/// op: 0 union, 1 subtract, 2 intersect. inp: [nA, nB, (k, nx, ny, nz, w, x y z × k)…] as f64.
/// arena / bytes: scratch memory. Returns the number of result polygons, or -1 when the scratch is too small.
/// csg_info() then gives pointers: [head, vx, ps, pk, pl, next].
#[no_mangle]
pub unsafe extern "C" fn csg(op: i32, inp: *const f64, arena: *mut u8, bytes_: i32) -> i32 {
    let bytes = bytes_ as u32 as usize;
    // carve: vertices 54%, polys 24%, nodes 14%, stacks 4% + 4%
    let part = |f: usize| al8(bytes / 100 * f);
    let mut o = al8(arena as usize) - arena as usize;
    let take = |o: &mut usize, n: usize| -> *mut u8 { let p = arena.add(*o); *o = al8(*o + n); p };
    let bv = part(54); let bp = part(24); let bn = part(14); let bs = part(4);
    let cv = bv / 24; let cp = bp / 44; let cn = bn / 52;
    let mut k = K {
        vx: take(&mut o, cv * 24) as *mut f64, nv: 0, cv,
        ps: take(&mut o, cp * 4) as *mut u32, pk: take(&mut o, cp * 4) as *mut u32, pl: take(&mut o, cp * 32) as *mut f64, pn: take(&mut o, cp * 4) as *mut i32, np: 0, cp,
        ql: take(&mut o, cn * 32) as *mut f64, qf: take(&mut o, cn * 4) as *mut i32, qb: take(&mut o, cn * 4) as *mut i32, qp: take(&mut o, cn * 8) as *mut i32, qh: take(&mut o, cn) as *mut u8, nn: 0, cn,
        s1: take(&mut o, bs) as *mut i32, c1: bs / 4, s2: take(&mut o, bs) as *mut i32, c2: bs / 4,
        err: false,
    };
    if o > bytes { return -1; }
    // load A and B keeping their order
    let na = *inp as usize; let nb = *inp.add(1) as usize; let mut r = 2usize;
    let mut lists = [-1i32; 2];
    for (li, cnt) in [na, nb].iter().enumerate() {
        let mut tail = -1i32;
        for _ in 0..*cnt {
            let kk = *inp.add(r) as usize; let pl = inp.add(r + 1); r += 5;
            if k.nv + kk > k.cv { return -1; }
            let vs = k.nv;
            for _ in 0..kk { k.vtx(*inp.add(r), *inp.add(r + 1), *inp.add(r + 2)); r += 3; }
            let p = k.poly(vs, kk, pl); if p < 0 { return -1; }
            if tail < 0 { lists[li] = p; } else { *k.pn.add(tail as usize) = p; }
            tail = p;
        }
    }
    // boxes of both inputs
    let mut bxs = [[1e300f64, 1e300, 1e300, -1e300, -1e300, -1e300]; 2];
    for li in 0..2 { let mut l = lists[li]; while l >= 0 { let vs = *k.ps.add(l as usize) as usize; let kk = *k.pk.add(l as usize) as usize;
        for i in 0..kk { for c in 0..3 { let v = *k.vx.add((vs + i) * 3 + c); if v < bxs[li][c] { bxs[li][c] = v; } if v > bxs[li][c + 3] { bxs[li][c + 3] = v; } } } l = *k.pn.add(l as usize); } }
    let (ba, bb) = (bxs[0], bxs[1]);
    let a = k.node(); let b = k.node(); if k.err { return -1; }
    k.build(a, lists[0]); k.build(b, lists[1]);
    match op {
        0 => { k.clip_to(a, b, &bb, true); k.clip_to(b, a, &ba, true); k.invert(b); k.clip_to(b, a, &ba, true); k.invert(b); let l = k.all(b); k.build(a, l); }
        1 => { k.invert(a); k.clip_to(a, b, &bb, true); k.clip_to(b, a, &ba, false); k.invert(b); k.clip_to(b, a, &ba, false); k.invert(b); let l = k.all(b); k.build(a, l); k.invert(a); }
        _ => { k.invert(a); k.clip_to(b, a, &ba, false); k.invert(b); k.clip_to(a, b, &bb, false); k.clip_to(b, a, &ba, false); let l = k.all(b); k.build(a, l); k.invert(a); }
    }
    if k.err { return -1; }
    let head = k.all(a); if k.err { return -1; }
    let mut cnt = 0i32; let mut l = head; while l >= 0 { cnt += 1; l = *k.pn.add(l as usize); }
    let ip = core::ptr::addr_of_mut!(INFO) as *mut u32;
    let vals = [head as u32, k.vx as usize as u32, k.ps as usize as u32, k.pk as usize as u32, k.pl as usize as u32, k.pn as usize as u32, cnt as u32, k.nv as u32];
    for c in 0..8 { core::ptr::write_volatile(ip.add(c), vals[c]); }
    cnt
}
#[no_mangle] pub unsafe extern "C" fn csg_info() -> *const u32 { core::ptr::addr_of!(INFO) as *const u32 }

// ================================================================ 2. distance field for offsets
#[inline(always)]
unsafe fn seg_d(s: *const f64, px: f64, py: f64) -> f64 {
    let (ax, ay) = (*s, *s.add(1)); let (dx, dy) = (*s.add(2) - ax, *s.add(3) - ay); let l = dx * dx + dy * dy;
    let mut t = if l > 0.0 { ((px - ax) * dx + (py - ay) * dy) / l } else { 0.0 };
    t = if t < 0.0 { 0.0 } else if t > 1.0 { 1.0 } else { t };
    let (qx, qy) = (px - (ax + t * dx), py - (ay + t * dy)); sqrt(qx * qx + qy * qy)
}
unsafe fn edt1(n: usize, tmp: *const f64, out: *mut f64, v: *mut i32, z: *mut f64) {
    let mut k = 0usize; *v = 0; *z = -1e300; *z.add(1) = 1e300;
    for q in 1..n {
        let qf = q as f64;
        let mut s;
        loop {
            let vk = *v.add(k) as f64;
            s = ((*tmp.add(q) + qf * qf) - (*tmp.add(*v.add(k) as usize) + vk * vk)) / (2.0 * qf - 2.0 * vk);
            if s <= *z.add(k) { k -= 1; } else { break; }
        }
        k += 1; *v.add(k) = q as i32; *z.add(k) = s; *z.add(k + 1) = 1e300;
    }
    k = 0;
    for q in 0..n { while *z.add(k + 1) < q as f64 { k += 1; } let vk = *v.add(k) as f64; let d = q as f64 - vk; *out.add(q) = d * d + *tmp.add(*v.add(k) as usize); }
}
/// Signed distance field of the loop segments S (ax ay bx by ×ns) on an nx×ny grid (origin x0 y0, step h).
/// F (f32, N): + inside, − outside. scr: scratch, at least N*13 + 40*max(nx,ny) + 8*ns + 64 bytes. Returns fmax.
#[no_mangle]
pub unsafe extern "C" fn field(s: *const f64, ns: i32, x0: f64, y0: f64, h: f64, nx: i32, ny: i32, ff: *mut f32, scr: *mut u8) -> f64 {
    let (nx, ny, ns) = (nx as usize, ny as usize, ns as usize); let n = nx * ny; let m = if nx > ny { nx } else { ny };
    let mut o = al8(scr as usize) - scr as usize;
    let mut take = |b: usize| -> *mut u8 { let p = scr.add(o); o = al8(o + b); p };
    let f = take(n * 8) as *mut f64; let ex = take(n * 4) as *mut f32; let ins = take(n) as *mut u8;
    let v = take(m * 4) as *mut i32; let z = take((m + 2) * 8) as *mut f64; let tmp = take(m * 8) as *mut f64; let out = take(m * 8) as *mut f64; let xs = take(ns * 8 + 8) as *mut f64;
    // inside mask (even-odd scanline)
    for j in 0..ny {
        let y = y0 + j as f64 * h; let mut c = 0usize;
        for q in 0..ns { let sp = s.add(q * 4); let (ay, cy) = (*sp.add(1), *sp.add(3));
            if (ay > y) != (cy > y) { let (ax, cx) = (*sp, *sp.add(2)); *xs.add(c) = ax + (y - ay) * (cx - ax) / (cy - ay); c += 1; } }
        // insertion sort
        for a in 1..c { let t = *xs.add(a); let mut b = a; while b > 0 && *xs.add(b - 1) > t { *xs.add(b) = *xs.add(b - 1); b -= 1; } *xs.add(b) = t; }
        for i in 0..nx { *ins.add(j * nx + i) = 0; }
        let mut kk = 0; while kk + 1 < c {
            let i0 = mx(0, ceil_i((*xs.add(kk) - x0) / h)); let i1 = mn(nx as i64 - 1, floor_i((*xs.add(kk + 1) - x0) / h));
            let mut i = i0; while i <= i1 { *ins.add(j * nx + i as usize) = 1; i += 1; } kk += 2; }
    }
    for k in 0..n { *ex.add(k) = -1.0; *f.add(k) = 1e20; }
    // exact distances in a thin band around every segment
    for q in 0..ns {
        let sp = s.add(q * 4); let (ax, ay, cx, cy) = (*sp, *sp.add(1), *sp.add(2), *sp.add(3));
        let i0 = mx(0, floor_i((fmin(ax, cx) - x0) / h) - 2); let i1 = mn(nx as i64 - 1, ceil_i((fmax(ax, cx) - x0) / h) + 2);
        let j0 = mx(0, floor_i((fmin(ay, cy) - y0) / h) - 2); let j1 = mn(ny as i64 - 1, ceil_i((fmax(ay, cy) - y0) / h) + 2);
        let mut j = j0; while j <= j1 { let mut i = i0; while i <= i1 {
            let d = seg_d(sp, x0 + i as f64 * h, y0 + j as f64 * h);
            if d < 2.5 * h { let k = j as usize * nx + i as usize; let e = *ex.add(k); if e < 0.0 || d < e as f64 { *ex.add(k) = d as f32; } if d < 0.75 * h { *f.add(k) = 0.0; } }
            i += 1; } j += 1; }
    }
    // Euclidean distance transform (Felzenszwalb) for everything else
    for i in 0..nx { for j in 0..ny { *tmp.add(j) = *f.add(j * nx + i); } edt1(ny, tmp, out, v, z); for j in 0..ny { *f.add(j * nx + i) = *out.add(j); } }
    for j in 0..ny { for i in 0..nx { *tmp.add(i) = *f.add(j * nx + i); } edt1(nx, tmp, out, v, z); for i in 0..nx { *f.add(j * nx + i) = *out.add(i); } }
    let mut fm = -1e9f64;
    for k in 0..n { let e = *ex.add(k); let d = if e >= 0.0 { e as f64 } else { sqrt(*f.add(k)) * h }; let val = (if *ins.add(k) != 0 { d } else { -d }) as f32; *ff.add(k) = val; if (val as f64) > fm { fm = val as f64; } }
    fm
}

// ================================================================ 3. mesh height map and cutter-location map
/// bounding box (x0 y0 x1 y1) of the scaled / moved triangles t (9 f64 each)
#[no_mangle]
pub unsafe extern "C" fn tri_box(t: *const f64, nt: i32, sc: f64, dx: f64, dy: f64, out: *mut f64) {
    let mut b = [1e18, 1e18, -1e18, -1e18];
    for q in 0..(nt as usize * 3) { let x = *t.add(q * 3) * sc + dx; let y = *t.add(q * 3 + 1) * sc + dy;
        if x < b[0] { b[0] = x; } if y < b[1] { b[1] = y; } if x > b[2] { b[2] = x; } if y > b[3] { b[3] = y; } }
    for c in 0..4 { *out.add(c) = b[c]; }
}
/// highest surface point of the mesh above every grid cell (h pre-filled with the floor by the caller)
#[no_mangle]
pub unsafe extern "C" fn hmap(t: *const f64, nt: i32, sc: f64, dx: f64, dy: f64, ztop: f64, x0: f64, y0: f64, res: f64, nx: i32, ny: i32, h: *mut f32) {
    let (nxl, nyl) = (nx as i64, ny as i64);
    for q in 0..nt as usize {
        let tp = t.add(q * 9); let mut p = [[0f64; 3]; 3];
        for c in 0..3 { p[c] = [*tp.add(c * 3) * sc + dx, *tp.add(c * 3 + 1) * sc + dy, *tp.add(c * 3 + 2) * sc - ztop]; }
        let i0 = mx(0, floor_i((fmin(fmin(p[0][0], p[1][0]), p[2][0]) - x0) / res)); let i1 = mn(nxl - 1, ceil_i((fmax(fmax(p[0][0], p[1][0]), p[2][0]) - x0) / res));
        let j0 = mx(0, floor_i((fmin(fmin(p[0][1], p[1][1]), p[2][1]) - y0) / res)); let j1 = mn(nyl - 1, ceil_i((fmax(fmax(p[0][1], p[1][1]), p[2][1]) - y0) / res));
        let d = (p[1][1] - p[2][1]) * (p[0][0] - p[2][0]) + (p[2][0] - p[1][0]) * (p[0][1] - p[2][1]);
        if (if d < 0.0 { -d } else { d }) < 1e-14 {
            for c in 0..3 { let i = round_i((p[c][0] - x0) / res); let j = round_i((p[c][1] - y0) / res);
                if i >= 0 && j >= 0 && i < nxl && j < nyl { let k = (j * nxl + i) as usize; if p[c][2] > *h.add(k) as f64 { *h.add(k) = p[c][2] as f32; } } }
            continue;
        }
        let mut j = j0; while j <= j1 { let mut i = i0; while i <= i1 {
            let x = x0 + i as f64 * res; let y = y0 + j as f64 * res;
            let l1 = ((p[1][1] - p[2][1]) * (x - p[2][0]) + (p[2][0] - p[1][0]) * (y - p[2][1])) / d;
            let l2 = ((p[2][1] - p[0][1]) * (x - p[2][0]) + (p[0][0] - p[2][0]) * (y - p[2][1])) / d; let l3 = 1.0 - l1 - l2;
            if !(l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) { let z = l1 * p[0][2] + l2 * p[1][2] + l3 * p[2][2]; let k = (j * nxl + i) as usize; if z > *h.add(k) as f64 { *h.add(k) = z as f32; } }
            i += 1; } j += 1; }
    }
}
/// cutter-location map: for each cell, the lowest the tool can sit without gouging the height map.
/// kij: kernel offsets (dj, di) i32 pairs, kz: tool profile lift per kernel cell.
#[no_mangle]
pub unsafe extern "C" fn clmap(h: *const f32, nx: i32, ny: i32, kij: *const i32, kz: *const f64, kn: i32, leave: f64, cl: *mut f32) {
    for j in 0..ny { for i in 0..nx {
        let mut m = -1e9f64;
        for q in 0..kn as usize {
            let jj = j + *kij.add(q * 2); let ii = i + *kij.add(q * 2 + 1);
            if jj < 0 || ii < 0 || jj >= ny || ii >= nx { continue; }
            let v = *h.add((jj * nx + ii) as usize) as f64 - *kz.add(q); if v > m { m = v; }
        }
        *cl.add((j * nx + i) as usize) = (m + leave) as f32;
    } }
}
