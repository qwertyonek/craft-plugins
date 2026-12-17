//! Craft Time Echo: curved motion echoes and centered frame blending.
//!
//! EffectCraft API v1 exposes one frame, not adjacent frames or optical-flow vectors.
//! This plug-in therefore creates temporal-style echoes along an artist-controlled path;
//! it does not claim to perform Twixtor-style motion interpolation.

use std::cell::RefCell;

const MANIFEST: &str = r#"{
  "api": 1,
  "id": "org.craftplugins.timeecho",
  "name": "Craft Time Echo",
  "category": "by qwertyonek",
  "version": "1.2.0",
  "author": "qwertyonek",
  "description": "Curved motion echo, centered frame blend and speed-ramp trails (single-frame API).",
  "params": [
    {"id": "about", "name": "Author", "type": "popup", "options": ["CraftPlugins by qwertyonek", "v1.2.0 (High Performance)", "github.com/qwertyonek/craft-plugins"], "default": 0},
    {"id": "length", "name": "Echo Length (px)", "type": "slider", "default": 48.0, "min": 0.0, "max": 400.0, "sliderMax": 160.0, "decimals": 1},
    {"id": "direction", "name": "Direction", "type": "angle", "default": 0.0},
    {"id": "curvature", "name": "Path Curvature", "type": "slider", "default": 0.0, "min": -3.0, "max": 3.0, "sliderMax": 2.0, "decimals": 2},
    {"id": "echoes", "name": "Echoes", "type": "popup", "options": ["2 Echoes", "4 Echoes", "8 Echoes", "16 Echoes"], "default": 1},
    {"id": "mode", "name": "Blend Mode", "type": "popup", "options": ["Motion Echo", "Centered Frame Blend", "Speed Ramp"], "default": 0},
    {"id": "decay", "name": "Temporal Decay", "type": "slider", "default": 0.35, "min": 0.0, "max": 1.0, "sliderMax": 1.0, "decimals": 2},
    {"id": "blend", "name": "Mix with Original", "type": "slider", "default": 1.0, "min": 0.0, "max": 1.0, "sliderMax": 1.0, "decimals": 2},
    {"id": "wrap_mode", "name": "Edge Handling", "type": "popup", "options": ["Mirror (Reflect)", "Clamp (Repeat Edge)", "Zero (Transparent)"], "default": 1}
  ]
}"#;

const MAX_ECHOES: usize = 16;
const TAP_BUDGET: usize = 1_600_000;

thread_local! {
    static BUF: RefCell<Vec<u64>> = const { RefCell::new(Vec::new()) };
    static ORIGINAL: RefCell<Vec<[f32; 4]>> = const { RefCell::new(Vec::new()) };
    static SCRATCH_A: RefCell<Vec<[f32; 4]>> = const { RefCell::new(Vec::new()) };
    static SCRATCH_B: RefCell<Vec<[f32; 4]>> = const { RefCell::new(Vec::new()) };
}

#[unsafe(no_mangle)]
pub extern "C" fn ec_api_version() -> i32 {
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn ec_manifest_ptr() -> i32 {
    MANIFEST.as_ptr() as i32
}

#[unsafe(no_mangle)]
pub extern "C" fn ec_manifest_len() -> i32 {
    MANIFEST.len() as i32
}

#[unsafe(no_mangle)]
pub extern "C" fn ec_alloc(bytes: i32) -> i32 {
    BUF.with(|b| {
        let mut b = b.borrow_mut();
        let words = (bytes.max(0) as usize).div_ceil(8);
        if b.len() < words {
            b.resize(words, 0);
        }
        b.as_mut_ptr() as i32
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ec_render(
    pixels: i32,
    width: i32,
    height: i32,
    params: i32,
    nparams: i32,
    time: f64,
    scale: f64,
) -> i32 {
    if pixels == 0 || width <= 0 || height <= 0 || params == 0 || nparams < 9 {
        return 1;
    }

    let px_slice: &mut [[f32; 4]] = unsafe {
        std::slice::from_raw_parts_mut(pixels as *mut [f32; 4], (width * height) as usize)
    };
    let p_slice: &[f64] =
        unsafe { std::slice::from_raw_parts(params as *const f64, nparams as usize) };

    render_frame(
        px_slice,
        width as usize,
        height as usize,
        p_slice,
        time,
        scale,
    )
}

#[derive(Clone, Copy)]
struct EchoPath {
    length: f32,
    direction: f32,
    curvature: f32,
    echoes: usize,
    mode: u32,
    decay: f32,
    wrap: u32,
}

pub fn render_frame(
    px: &mut [[f32; 4]],
    w: usize,
    h: usize,
    p: &[f64],
    _time: f64,
    scale: f64,
) -> i32 {
    if p.len() < 9 || w == 0 || h == 0 || px.len() < w * h {
        return 1;
    }

    let effective_scale = if scale > 0.0 { scale as f32 } else { 1.0 };
    let length = (p[1] as f32).max(0.0) * effective_scale;
    let blend = (p[7] as f32).clamp(0.0, 1.0);
    if length < 0.5 || blend <= 0.0001 {
        return 0;
    }

    let echoes = match (p[4].round() as u32).min(3) {
        0 => 2,
        1 => 4,
        2 => 8,
        _ => MAX_ECHOES,
    };
    let path = EchoPath {
        length,
        direction: (p[2] as f32).to_radians(),
        curvature: (p[3] as f32).clamp(-3.0, 3.0),
        echoes,
        mode: (p[5].round() as u32).min(2),
        decay: (p[6] as f32).clamp(0.0, 1.0),
        wrap: (p[8].round() as u32).min(2),
    };

    let total = w * h;
    let needs_blend = blend < 0.9999;
    ORIGINAL.with(|original| {
        let mut original = original.borrow_mut();
        if original.len() < total {
            original.resize(total, [0.0; 4]);
        }
        original[..total].copy_from_slice(&px[..total]);
    });

    // Keep the interpreter workload bounded. Echoes are accumulated on a downscaled
    // copy only when the requested pixel/echo count exceeds the frame tap budget.
    let mut factor = 1usize;
    while total * echoes > TAP_BUDGET * (factor * factor) && factor < 4 {
        factor *= 2;
    }

    if factor == 1 {
        ORIGINAL.with(|original| {
            let original = original.borrow();
            accumulate_echoes(&original[..total], px, w, h, path);
        });
    } else {
        let bw = w.div_ceil(factor).max(1);
        let bh = h.div_ceil(factor).max(1);
        let small_path = EchoPath {
            length: length / factor as f32,
            ..path
        };
        SCRATCH_A.with(|a| {
            let mut a = a.borrow_mut();
            if a.len() < bw * bh {
                a.resize(bw * bh, [0.0; 4]);
            }
            downsample(px, &mut a[..bw * bh], w, h, factor);
            SCRATCH_B.with(|b| {
                let mut b = b.borrow_mut();
                if b.len() < bw * bh {
                    b.resize(bw * bh, [0.0; 4]);
                }
                let b_slice = &mut b[..bw * bh];
                accumulate_echoes(&a[..bw * bh], b_slice, bw, bh, small_path);
                upsample(b_slice, px, bw, bh, w, h, factor);
            });
        });
    }

    if needs_blend {
        ORIGINAL.with(|original| {
            let original = original.borrow();
            let inv_blend = 1.0 - blend;
            for (dst, src) in px.iter_mut().zip(original[..total].iter()) {
                for channel in 0..4 {
                    dst[channel] = src[channel] * inv_blend + dst[channel] * blend;
                }
            }
        });
    }

    0
}

fn accumulate_echoes(src: &[[f32; 4]], dst: &mut [[f32; 4]], w: usize, h: usize, path: EchoPath) {
    let last = path.echoes.saturating_sub(1).max(1) as f32;
    for y in 0..h {
        for x in 0..w {
            let mut acc = [0.0f32; 4];
            let mut weight_sum = 0.0f32;
            for echo in 0..path.echoes {
                let u = echo as f32 / last;
                let (t, weight) = match path.mode {
                    0 => (u, (-path.decay * 3.0 * u).exp()),
                    1 => {
                        let centered = u * 2.0 - 1.0;
                        (centered, (-path.decay * 3.0 * centered.abs()).exp())
                    }
                    _ => {
                        let ramped = u * u;
                        (ramped, (1.0 - u).powi(2) + 0.05)
                    }
                };
                let distance = t * path.length;
                let angle = path.direction + path.curvature * 0.75 * t;
                let sx = x as f32 - angle.cos() * distance;
                let sy = y as f32 - angle.sin() * distance;
                let sample = sample_bilinear(src, w, h, sx, sy, path.wrap);
                for channel in 0..4 {
                    acc[channel] += sample[channel] * weight;
                }
                weight_sum += weight;
            }
            let inv = 1.0 / weight_sum.max(1e-6);
            dst[y * w + x] = [acc[0] * inv, acc[1] * inv, acc[2] * inv, acc[3] * inv];
        }
    }
}

fn downsample(src: &[[f32; 4]], dst: &mut [[f32; 4]], w: usize, h: usize, factor: usize) {
    let bw = w.div_ceil(factor);
    let bh = h.div_ceil(factor);
    for by in 0..bh {
        for bx in 0..bw {
            let mut acc = [0.0f32; 4];
            let mut count = 0.0f32;
            for dy in 0..factor {
                let y = by * factor + dy;
                if y >= h {
                    continue;
                }
                for dx in 0..factor {
                    let x = bx * factor + dx;
                    if x >= w {
                        continue;
                    }
                    for channel in 0..4 {
                        acc[channel] += src[y * w + x][channel];
                    }
                    count += 1.0;
                }
            }
            let inv = 1.0 / count.max(1.0);
            dst[by * bw + bx] = [acc[0] * inv, acc[1] * inv, acc[2] * inv, acc[3] * inv];
        }
    }
}

fn upsample(
    src: &[[f32; 4]],
    dst: &mut [[f32; 4]],
    bw: usize,
    bh: usize,
    w: usize,
    h: usize,
    factor: usize,
) {
    let half_offset = (factor as f32 - 1.0) * 0.5;
    for y in 0..h {
        for x in 0..w {
            let sx = (x as f32 - half_offset) / factor as f32;
            let sy = (y as f32 - half_offset) / factor as f32;
            dst[y * w + x] = sample_bilinear(src, bw, bh, sx, sy, 1);
        }
    }
}

fn sample_bilinear(src: &[[f32; 4]], w: usize, h: usize, x: f32, y: f32, wrap: u32) -> [f32; 4] {
    let x0 = x.floor() as i32;
    let y0 = y.floor() as i32;
    let fx = x - x0 as f32;
    let fy = y - y0 as f32;
    let max_x = w.saturating_sub(1) as i32;
    let max_y = h.saturating_sub(1) as i32;
    let mut out = [0.0f32; 4];
    let taps = [
        (x0, y0, (1.0 - fx) * (1.0 - fy)),
        (x0 + 1, y0, fx * (1.0 - fy)),
        (x0, y0 + 1, (1.0 - fx) * fy),
        (x0 + 1, y0 + 1, fx * fy),
    ];
    for (tx, ty, weight) in taps {
        if weight <= 0.0 {
            continue;
        }
        let (Some(sx), Some(sy)) = (
            resolve_coordinate(tx, max_x, wrap),
            resolve_coordinate(ty, max_y, wrap),
        ) else {
            continue;
        };
        let s = src[sy * w + sx];
        for channel in 0..4 {
            out[channel] += s[channel] * weight;
        }
    }
    out
}

fn resolve_coordinate(coord: i32, max_val: i32, wrap: u32) -> Option<usize> {
    if max_val <= 0 {
        return if wrap == 2 && coord != 0 {
            None
        } else {
            Some(0)
        };
    }
    match wrap {
        0 => {
            let period = max_val * 2;
            let mut c = coord % period;
            if c < 0 {
                c += period;
            }
            if c > max_val {
                c = period - c;
            }
            Some(c as usize)
        }
        2 => {
            if coord < 0 || coord > max_val {
                None
            } else {
                Some(coord as usize)
            }
        }
        _ => Some(coord.clamp(0, max_val) as usize),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const W: usize = 64;
    const H: usize = 64;

    fn params(length: f64, mode: f64, blend: f64, wrap: f64) -> Vec<f64> {
        // about, length, direction, curvature, echoes, mode, decay, blend, wrap
        vec![0.0, length, 0.0, 0.0, 1.0, mode, 0.35, blend, wrap]
    }

    fn flat(value: f32) -> Vec<[f32; 4]> {
        vec![[value, value, value, 1.0]; W * H]
    }

    fn alpha_centroid(px: &[[f32; 4]]) -> (f64, f64) {
        let (mut sx, mut sy, mut total) = (0.0, 0.0, 0.0);
        for y in 0..H {
            for x in 0..W {
                let a = px[y * W + x][3] as f64;
                sx += a * x as f64;
                sy += a * y as f64;
                total += a;
            }
        }
        assert!(total > 0.0, "no alpha rendered");
        (sx / total, sy / total)
    }

    #[test]
    fn zero_length_or_zero_blend_is_identity() {
        let before = flat(0.4);
        for (length, blend) in [(0.0, 1.0), (40.0, 0.0)] {
            let mut px = before.clone();
            let p = params(length, 0.0, blend, 1.0);
            assert_eq!(render_frame(&mut px, W, H, &p, 0.0, 1.0), 0);
            assert_eq!(px, before);
        }
    }

    #[test]
    fn constant_frame_stays_constant_in_all_modes() {
        for mode in 0..=2 {
            let mut px = flat(0.4);
            let mut p = params(30.0, mode as f64, 1.0, 1.0);
            p[2] = 37.0;
            p[3] = 1.5;
            for echoes in 0..=3 {
                p[4] = echoes as f64;
                assert_eq!(render_frame(&mut px, W, H, &p, 0.0, 1.0), 0);
                for c in &px {
                    assert!((c[0] - 0.4).abs() < 1e-4 && (c[3] - 1.0).abs() < 1e-4);
                }
            }
        }
    }

    #[test]
    fn centered_blend_keeps_energy_centroid() {
        let mut px = vec![[0.0; 4]; W * H];
        let (cx, cy) = (W / 2, H / 2);
        px[cy * W + cx] = [1.0, 1.0, 1.0, 1.0];
        let p = params(20.0, 1.0, 1.0, 2.0);
        assert_eq!(render_frame(&mut px, W, H, &p, 0.0, 1.0), 0);
        let (mx, my) = alpha_centroid(&px);
        assert!((mx - cx as f64).abs() < 0.05 && (my - cy as f64).abs() < 0.05);
    }

    #[test]
    fn trailing_echo_extends_in_motion_direction() {
        let mut px = vec![[0.0; 4]; W * H];
        let (cx, cy) = (W / 2, H / 2);
        px[cy * W + cx] = [1.0, 1.0, 1.0, 1.0];
        let p = params(20.0, 0.0, 1.0, 2.0);
        assert_eq!(render_frame(&mut px, W, H, &p, 0.0, 1.0), 0);
        let (mx, my) = alpha_centroid(&px);
        assert!(
            mx > cx as f64 + 2.0,
            "expected echo to extend right, got {mx}"
        );
        assert!((my - cy as f64).abs() < 0.1);
    }

    #[test]
    fn transparent_border_does_not_wrap_impulse() {
        let mut px = vec![[0.0; 4]; W * H];
        px[H / 2 * W + 2] = [1.0, 1.0, 1.0, 1.0];
        let p = params(30.0, 1.0, 1.0, 2.0);
        assert_eq!(render_frame(&mut px, W, H, &p, 0.0, 1.0), 0);
        let total_alpha: f32 = px.iter().map(|c| c[3]).sum();
        assert!(
            total_alpha < 1.0,
            "transparent edge should lose some energy"
        );
        assert!(px[0][3] < 0.01, "transparent edge wrapped the impulse");
    }

    #[test]
    fn downsampled_large_frame_stays_constant() {
        let (w, h) = (700, 600);
        let mut px = vec![[0.4, 0.4, 0.4, 1.0]; w * h];
        let mut p = params(30.0, 0.0, 1.0, 1.0);
        p[4] = 3.0; // 16 echoes triggers the tap-budget downsample path.
        assert_eq!(render_frame(&mut px, w, h, &p, 0.0, 1.0), 0);
        for c in px {
            assert!((c[0] - 0.4).abs() < 1e-4 && (c[3] - 1.0).abs() < 1e-4);
        }
    }

    #[test]
    fn single_pixel_frame_is_safe() {
        let mut px = [[0.5, 0.5, 0.5, 1.0]];
        let p = params(20.0, 0.0, 1.0, 1.0);
        assert_eq!(render_frame(&mut px, 1, 1, &p, 0.0, 1.0), 0);
        assert!((px[0][0] - 0.5).abs() < 1e-5);
    }
}
