// MINI CAM — simulation kernel in Rust (by Ryan Nguyen).
// Built to WebAssembly: rustc (LLVM IR) -> clang wasm32 -> wasm-ld. See build.sh.
#![no_std]
#![allow(clippy::missing_safety_doc)]

/// Stamp one tool position into the stock heightmap.
/// h: heights (nx*ny), own: owning op per cell (i16), lo: optional floor map (null = none),
/// k: tool kernel as triples (dj, di, dz) in f32, klen = number of f32 values.
/// Returns 1 when a rapid move would cut material (crash), else 0.
#[no_mangle]
pub unsafe extern "C" fn stamp(h: *mut f32, own: *mut i16, lo: *const f32, nx: i32, ny: i32,
    ci: i32, cj: i32, z: f32, ko: *const i32, kz: *const f32, kn: i32, oi: i32, rapid: i32, bot: f32) -> i32 {
    // ko: per kernel cell (dj, di) as i32 pairs; kz: dz per cell; kn: cell count
    let has_lo = !lo.is_null();
    let mut q = 0;
    while q < kn {
        let j = cj + *ko.add((q * 2) as usize);
        let i = ci + *ko.add((q * 2 + 1) as usize);
        if (i as u32) < (nx as u32) && (j as u32) < (ny as u32) {
            let zz = z + *kz.add(q as usize);
            let id = (j * nx + i) as usize;
            let hp = h.add(id);
            if zz < *hp {
                if rapid != 0 {
                    if *hp - zz > 0.002 { return 1; }
                } else {
                    *hp = if has_lo && zz <= *lo.add(id) + 1e-4 { bot } else { zz };
                    *own.add(id) = oi as i16;
                }
            }
        }
        q += 1;
    }
    0
}
