#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>
#include <string>

struct Vec2 {
    double x{0}, y{0};
    Vec2() = default;
    Vec2(double x, double y) : x(x), y(y) {}
    Vec2 operator+(const Vec2& v) const { return {x + v.x, y + v.y}; }
    Vec2 operator-(const Vec2& v) const { return {x - v.x, y - v.y}; }
    Vec2 operator*(double s) const { return {x * s, y * s}; }
    double dot(const Vec2& v) const { return x * v.x + y * v.y; }
    double length() const { return std::sqrt(x * x + y * y); }
    Vec2 normalize() const {
        double len = length();
        return len > 0 ? Vec2(x / len, y / len) : *this;
    }
};

struct OpticalResult {
    double u;
    double f;
    double v;
    double m;
    double hi;
    bool is_real;
    bool is_erect;
    std::string nature;
};

// Pure Gaussian Paraxial Solver (CBSE / ICSE Class 10 Standard)
OpticalResult solve_paraxial(double u, double f, double ho, bool is_lens, bool is_concave) {
    OpticalResult res;
    res.u = -std::abs(u); // Always negative per Cartesian convention
    res.f = is_concave ? -std::abs(f) : std::abs(f);

    if (is_lens) {
        // 1/v - 1/u = 1/f  =>  1/v = 1/f + 1/u
        double inv_v = (1.0 / res.f) + (1.0 / res.u);
        if (std::abs(inv_v) < 1e-9) {
            res.v = INFINITY;
            res.m = INFINITY;
            res.hi = INFINITY;
            res.is_real = true;
            res.is_erect = false;
            res.nature = "At Infinity (Extremely Magnified)";
        } else {
            res.v = 1.0 / inv_v;
            res.m = res.v / res.u;
            res.hi = ho * res.m;
            res.is_real = (res.v > 0);
            res.is_erect = (res.m > 0);
            res.nature = (res.is_real ? "Real & Inverted" : "Virtual & Erect");
        }
    } else {
        // 1/v + 1/u = 1/f  =>  1/v = 1/f - 1/u
        double inv_v = (1.0 / res.f) - (1.0 / res.u);
        if (std::abs(inv_v) < 1e-9) {
            res.v = INFINITY;
            res.m = INFINITY;
            res.hi = INFINITY;
            res.is_real = true;
            res.is_erect = false;
            res.nature = "At Infinity (Extremely Magnified)";
        } else {
            res.v = 1.0 / inv_v;
            res.m = -(res.v / res.u);
            res.hi = ho * res.m;
            res.is_real = (res.v < 0);
            res.is_erect = (res.m > 0);
            res.nature = (res.is_real ? "Real & Inverted" : "Virtual & Erect");
        }
    }
    return res;
}

int main() {
    std::cout << "=== Precision Ray Optics Telemetry Engine ===\n\n";

    double test_u = 30.0; // 30 cm from mirror
    double test_f = 20.0; // 20 cm focal length (Concave mirror)
    double test_ho = 5.0; // 5 cm object height

    OpticalResult r = solve_paraxial(test_u, test_f, test_ho, false, true);

    std::cout << std::fixed << std::setprecision(3);
    std::cout << "[TELEMETRY LOG]\n";
    std::cout << "Object Distance (u) : " << r.u << " cm\n";
    std::cout << "Focal Length    (f) : " << r.f << " cm\n";
    std::cout << "Image Distance  (v) : " << r.v << " cm\n";
    std::cout << "Magnification   (m) : " << r.m << "\n";
    std::cout << "Image Height   (hi) : " << r.hi << " cm\n";
    std::cout << "Nature              : " << r.nature << "\n";

    return 0;
}

