import math

def solve_optics(optic_type, u, f, ho=6.0):
    is_lens = "lens" in optic_type
    is_concave = optic_type.startswith("concave")

    # Cartesian signs (Pole = 0, Left = Negative)
    f_signed = -abs(f) if is_concave else abs(f)
    u_signed = -abs(u)

    if is_lens:
        # 1/v - 1/u = 1/f => 1/v = 1/f + 1/u
        inv_v = (1.0 / f_signed) + (1.0 / u_signed)
        if abs(inv_v) < 1e-9:
            v_signed, m = float('inf'), float('inf')
        else:
            v_signed = 1.0 / inv_v
            m = v_signed / u_signed
    else:
        # 1/v + 1/u = 1/f => 1/v = 1/f - 1/u
        inv_v = (1.0 / f_signed) - (1.0 / u_signed)
        if abs(inv_v) < 1e-9:
            v_signed, m = float('inf'), float('inf')
        else:
            v_signed = 1.0 / inv_v
            m = -(v_signed / u_signed)

    hi = ho * m if math.isfinite(m) else float('inf')
    is_real = (v_signed > 0) if is_lens else (v_signed < 0)
    is_erect = (m > 0)

    return {
        "u": u_signed,
        "f": f_signed,
        "v": v_signed,
        "m": m,
        "hi": hi,
        "is_real": is_real,
        "is_erect": is_erect
    }

# All standard Class 10 NCERT test cases
cases = [
    # 1. Concave Mirror (f = -15 cm)
    ("Concave Mirror: Beyond C (u=40)", "concave_mirror", 40.0, 15.0, lambda r: -30.0 < r["v"] < -15.0 and -1.0 < r["m"] < 0.0 and r["is_real"]),
    ("Concave Mirror: At C (u=30)", "concave_mirror", 30.0, 15.0, lambda r: math.isclose(r["v"], -30.0, abs_tol=1e-2) and math.isclose(r["m"], -1.0, abs_tol=1e-2) and r["is_real"]),
    ("Concave Mirror: Between C & F (u=20)", "concave_mirror", 20.0, 15.0, lambda r: r["v"] < -30.0 and r["m"] < -1.0 and r["is_real"]),
    ("Concave Mirror: At F (u=15)", "concave_mirror", 15.0, 15.0, lambda r: math.isinf(r["v"])),
    ("Concave Mirror: Inside F (u=10)", "concave_mirror", 10.0, 15.0, lambda r: r["v"] > 0 and r["m"] > 1.0 and not r["is_real"] and r["is_erect"]),

    # 2. Convex Mirror (f = +15 cm)
    ("Convex Mirror: Any finite distance (u=25)", "convex_mirror", 25.0, 15.0, lambda r: 0 < r["v"] < 15.0 and 0 < r["m"] < 1.0 and not r["is_real"] and r["is_erect"]),

    # 3. Convex Lens (f = +15 cm)
    ("Convex Lens: Beyond 2F (u=40)", "convex_lens", 40.0, 15.0, lambda r: 15.0 < r["v"] < 30.0 and -1.0 < r["m"] < 0 and r["is_real"]),
    ("Convex Lens: At 2F (u=30)", "convex_lens", 30.0, 15.0, lambda r: math.isclose(r["v"], 30.0, abs_tol=1e-2) and math.isclose(r["m"], -1.0, abs_tol=1e-2) and r["is_real"]),
    ("Convex Lens: Between 2F & F (u=20)", "convex_lens", 20.0, 15.0, lambda r: r["v"] > 30.0 and r["m"] < -1.0 and r["is_real"]),
    ("Convex Lens: At F (u=15)", "convex_lens", 15.0, 15.0, lambda r: math.isinf(r["v"])),
    ("Convex Lens: Inside F (u=10)", "convex_lens", 10.0, 15.0, lambda r: r["v"] < 0 and r["m"] > 1.0 and not r["is_real"] and r["is_erect"]),

    # 4. Concave Lens (f = -15 cm)
    ("Concave Lens: Any finite distance (u=25)", "concave_lens", 25.0, 15.0, lambda r: -15.0 < r["v"] < 0 and 0 < r["m"] < 1.0 and not r["is_real"] and r["is_erect"])
]

print("\n" + "=" * 75)
print("       CLASS 10 NCERT RAY OPTICS - AUTOMATED PHYSICS VERIFICATION")
print("=" * 75)

passed = 0
for name, otype, u, f, validator in cases:
    res = solve_optics(otype, u, f)
    ok = validator(res)
    if ok:
        passed += 1
        status = "\033[92mPASS\033[0m"
    else:
        status = "\033[91mFAIL\033[0m"

    v_str = f"{res['v']:.2f} cm" if math.isfinite(res['v']) else "±∞ (inf)"
    m_str = f"{res['m']:.2f}" if math.isfinite(res['m']) else "±∞"
    nature = "Real/Inverted" if res['is_real'] else "Virtual/Erect"

    print(f"[{status}] {name:<42} | v: {v_str:<10} | m: {m_str:<6} | {nature}")

print("=" * 75)
print(f"TOTAL RESULT: {passed}/{len(cases)} TEST CASES VERIFIED ACCORDING TO NCERT CRITERIA.\n")

