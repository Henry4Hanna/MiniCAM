// MINI CAM — simulation kernel in Rust (by Ryan Nguyen).
// Built to WebAssembly: rustc (LLVM IR) -> clang wasm32 -> wasm-ld. See build.sh.
#![no_std]
#![feature(core_intrinsics)]
#![allow(internal_features)]
#![allow(clippy::missing_safety_doc)]
use core::intrinsics::{sqrtf32, sqrtf64};

/// Stamp one tool position into the stock heightmap.
/// h: heights (nx*ny), own: owning op per cell (i16), lo: optional floor map (null = none),
/// k: tool kernel as triples (dj, di, dz) in f32, klen = number of f32 values.
/// Returns 1 when a rapid move would cut material (crash), else 0.
#[no_mangle]
pub unsafe extern "C" fn stamp(h: *mut f32, own: *mut i16, lo: *const f32, nx: i32, ny: i32,
    ci: i32, cj: i32, z: f64, ko: *const i32, kz: *const f32, kn: i32, oi: i32, rapid: i32, bot: f32) -> i32 {
    // ko: per kernel cell (dj, di) as i32 pairs; kz: dz per cell; kn: cell count
    let has_lo = !lo.is_null();
    let mut q = 0;
    while q < kn {
        let j = cj + *ko.add((q * 2) as usize);
        let i = ci + *ko.add((q * 2 + 1) as usize);
        if (i as u32) < (nx as u32) && (j as u32) < (ny as u32) {
            let zz = z + *kz.add(q as usize) as f64;
            let id = (j * nx + i) as usize;
            let hp = h.add(id);
            if zz < *hp as f64 {
                if rapid != 0 {
                    if *hp as f64 - zz > 0.002 { return 1; }
                } else {
                    *hp = if has_lo && zz <= *lo.add(id) as f64 + 1e-4 { bot } else { zz as f32 };
                    *own.add(id) = oi as i16;
                }
            }
        }
        q += 1;
    }
    0
}

/// 4th-axis stamp into the cylindrical stock R[jj*nx+ii] (radius per x-cell / angle-cell).
/// trig: table per |dj| of (cos(ph), sin(ph)^2, tan(ph)) in f64, length nth/2+1 triples.
/// Returns 1 on a rapid crash, else 0.
#[no_mangle]
pub unsafe extern "C" fn stamp4(rr: *mut f32, own: *mut i16, nx: i32, nth: i32, x0: f64, res: f64,
    x: f64, z: f64, cj: i32, nj: i32, r: f64, ball: i32, trig: *const f64, half: i32, oi: i32, rapid: i32) -> i32 {
    let ni = ceil_i(r / res);
    let ci = round64((x - x0) / res);
    let mut di = -ni;
    while di <= ni {
        let ii = ci + di;
        let dx = di as f64 * res;
        if ii >= 0 && ii < nx && dx * dx <= r * r {
            let mut dj = -nj;
            while dj <= nj {
                let a = if dj < 0 { -dj } else { dj };
                if a <= half {
                    let t = trig.add((a * 3) as usize);
                    let (c_ph, s2, tn) = (*t, *t.add(1), *t.add(2));
                    let mut ok = true;
                    let lim;
                    if ball != 0 {
                        let c = z + r;
                        let q = r * r - dx * dx - c * c * s2;
                        if q < 0.0 { ok = false; lim = 0.0; } else { lim = c * c_ph - sqrtf64(q); }
                    } else {
                        let lat = z * tn;
                        // |ph| >= pi/2 is marked in the table with tan < 0
                        if tn < 0.0 || lat * lat + dx * dx > r * r { ok = false; lim = 0.0; } else { lim = z / c_ph; }
                    }
                    if ok {
                        let mut jj = core::intrinsics::unchecked_rem(cj + dj, nth); if jj < 0 { jj += nth; }
                        let k = (jj * nx + ii) as usize;
                        let p = rr.add(k);
                        let lf = lim as f32;
                        if lim < *p as f64 {
                            if rapid != 0 { if *p as f64 - lim > 0.002 { return 1; } }
                            else { *p = if lf > 0.0 { lf } else { 0.0 }; *own.add(k) = oi as i16; }
                        }
                    }
                }
                dj += 1;
            }
        }
        di += 1;
    }
    0
}

#[inline(always)] fn ceil_i(v: f64) -> i32 { let t = v as i32; if (t as f64) < v { t + 1 } else { t } }
#[inline(always)] fn round64(v: f64) -> i32 { let f = v + 0.5; let t = f as i32; if (t as f64) > f { t - 1 } else { t } }
#[inline(always)] fn cl(v: i32, hi: i32) -> i32 { if v < 0 { 0 } else if v > hi { hi } else { v } }

/// Display mesh for the 3-axis heightmap: smoothed heights za (gx*gy) and unit normals nn (gx*gy*3).
#[no_mangle]
pub unsafe extern "C" fn mesh(h: *const f32, nx: i32, ny: i32, st: i32, gx: i32, gy: i32, res: f32, za: *mut f32, nn: *mut f32) {
    let hv = |i: i32, j: i32| -> f32 { *h.add((cl(j, ny - 1) * nx + cl(i, nx - 1)) as usize) };
    let mut j = 0;
    while j < gy {
        let mut i = 0;
        while i < gx {
            let ii = if i * st < nx - 1 { i * st } else { nx - 1 };
            let jj = if j * st < ny - 1 { j * st } else { ny - 1 };
            let v;
            if st > 1 {
                let r = if (st >> 1) > 1 { st >> 1 } else { 1 };
                let mut sm = 0.0f32; let mut n = 0;
                let mut dj = -r;
                while dj < r { let mut d = -r; while d < r { sm += hv(ii + d, jj + dj); n += 1; d += 1; } dj += 1; }
                v = sm / n as f32;
            } else {
                v = (4.0 * hv(ii, jj) + 2.0 * (hv(ii - 1, jj) + hv(ii + 1, jj) + hv(ii, jj - 1) + hv(ii, jj + 1))
                    + hv(ii - 1, jj - 1) + hv(ii + 1, jj - 1) + hv(ii - 1, jj + 1) + hv(ii + 1, jj + 1)) / 16.0;
            }
            *za.add((j * gx + i) as usize) = v;
            i += 1;
        }
        j += 1;
    }
    let d2 = 4.0 * st as f32 * res * 1.5;
    let zv = |i: i32, j: i32| -> f32 { *za.add((cl(j, gy - 1) * gx + cl(i, gx - 1)) as usize) };
    let mut j = 0;
    while j < gy {
        let mut i = 0;
        while i < gx {
            let zl = zv(i - 2, j) + zv(i - 1, j);
            let zr = zv(i + 2, j) + zv(i + 1, j);
            let zd = zv(i, j - 2) + zv(i, j - 1);
            let zu = zv(i, j + 2) + zv(i, j + 1);
            let a = -(zr - zl) / d2; let b = -(zu - zd) / d2;
            let l = sqrtf32(a * a + b * b + 1.0);
            let o = ((j * gx + i) * 3) as usize;
            *nn.add(o) = a / l; *nn.add(o + 1) = b / l; *nn.add(o + 2) = 1.0 / l;
            i += 1;
        }
        j += 1;
    }
}

/// Triangle indices: split each cell along the diagonal with the smaller height jump.
/// wide != 0 writes u32, else u16. Returns the index count.
#[no_mangle]
pub unsafe extern "C" fn tri_index(za: *const f32, gx: i32, gy: i32, out: *mut u8, wide: i32) -> i32 {
    let mut o = 0usize;
    let mut put = |v: i32| { if wide != 0 { *(out as *mut u32).add(o) = v as u32; } else { *(out as *mut u16).add(o) = v as u16; } o += 1; };
    let mut j = 0;
    while j < gy - 1 {
        let mut i = 0;
        while i < gx - 1 {
            let a = j * gx + i; let b = a + 1; let c = a + gx + 1; let d = a + gx;
            let za_ = *za.add(a as usize); let zb = *za.add(b as usize); let zc = *za.add(c as usize); let zd = *za.add(d as usize);
            let e1 = za_ - zc; let e2 = zb - zd;
            if (if e1 < 0.0 { -e1 } else { e1 }) <= (if e2 < 0.0 { -e2 } else { e2 }) {
                put(a); put(b); put(c); put(a); put(c); put(d);
            } else {
                put(a); put(b); put(d); put(b); put(c); put(d);
            }
            i += 1;
        }
        j += 1;
    }
    o as i32
}
