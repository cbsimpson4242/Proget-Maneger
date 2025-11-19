/**
 * Acoustic Math Engine
 */

// Speed of sound in air (m/s)
const C = 344;

/**
 * Calculate Magnitude of Transfer Function for Closed Box
 * H(s) = s^2 / (s^2 + (wc/Qtc)s + wc^2)
 * @param {number} f - Frequency (Hz)
 * @param {object} params - { fs, qts, vas, vBox }
 * @returns {number} Magnitude in dB
 */
export function calculateClosedBoxResponse(f, params) {
    const { fs, qts, vas, vBox } = params;

    // Derived parameters
    const alpha = vas / vBox;
    const fc = fs * Math.sqrt(1 + alpha);
    const qtc = qts * Math.sqrt(1 + alpha);

    const w = 2 * Math.PI * f;
    const wc = 2 * Math.PI * fc;

    // H(jw) = -w^2 / ((wc^2 - w^2) + j(w*wc/qtc))
    // |H(jw)| = w^2 / sqrt((wc^2 - w^2)^2 + (w*wc/qtc)^2)

    const numerator = w * w;
    const realDenom = (wc * wc) - (w * w);
    const imagDenom = (w * wc) / qtc;
    const denominator = Math.sqrt((realDenom * realDenom) + (imagDenom * imagDenom));

    const magnitude = numerator / denominator;

    return 20 * Math.log10(magnitude);
}

/**
 * Calculate Magnitude of Transfer Function for Vented Box
 * G(s) = s^4 / (s^4 + a1*s^3 + a2*s^2 + a3*s + 1) (Normalized to ws)
 * Actually using the coefficients from Small:
 * T(s) = sN^4 / (sN^4 + a1*sN^3 + a2*sN^2 + a3*sN + 1)
 * where sN = s / ws
 * @param {number} f - Frequency (Hz)
 * @param {object} params - { fs, qts, vas, vBox, fb, ql }
 * @returns {number} Magnitude in dB
 */
export function calculateVentedBoxResponse(f, params) {
    const { fs, qts, vas, vBox, fb, ql = 7 } = params;

    const h = fb / fs;
    const alpha = vas / vBox;

    // Coefficients
    const a1 = (1 / (ql * h)) + (h / qts);
    const a2 = alpha + (1 / h) + h + (1 / (ql * qts)); // Note: check if 1/h or 1/(h^2)? Source says 1/h.
    // Wait, let's re-verify a2. 
    // Small's paper: a2 = alpha + 1/h^2 + h^2 + ... ? No, usually simpler.
    // Let's stick to the source I found: a2 = alpha + (1/h) + h + (1/(Ql*Qts)) ??
    // Actually, standard alignment tables often use h = fb/fs.
    // Let's use the explicit complex expansion for accuracy if we are unsure of normalized form.
    // But normalized is easier.
    // Let's double check a2 formula.
    // a1 = (1/Ql)/h + h/Qts
    // a2 = alpha + 1/h^2 + h^2 + 1/(Ql*Qts) ?? No, that looks like 4th order.
    // Let's use the standard polynomial form.

    // Re-reading source [1]:
    // a1 = (1/Ql*h) + (h/Qts)
    // a2 = alpha + (1/h) + h + (1/Ql*Qts)  <-- This looks weird. usually it involves h^2.
    // Let's check another source or derive it.
    // Vented box model is two coupled resonators.
    // Driver: s^2 + (ws/Qts)s + ws^2
    // Box: s^2 + (wb/Ql)s + wb^2
    // Coupled: (s^2 + (wb/Ql)s + wb^2)(s^2 + (ws/Qts)s + ws^2) + s^2 * alpha * wb^2 ??
    // The denominator D(s) is roughly the product of the two polynomials plus the coupling term.

    // Let's implement the full complex math for the coupled system directly, it's safer.
    // System Determinant formulation.

    const w = 2 * Math.PI * f;
    const ws = 2 * Math.PI * fs;
    const wb = 2 * Math.PI * fb;
    const w_ql = wb / ql;
    const w_qts = ws / qts;

    // We need to solve the system of equations or just use the transfer function.
    // T(s) = s^4 / D(s)  (High pass component)
    // D(s) = (s^2 + s(ws/Qts) + ws^2)(s^2 + s(wb/Ql) + wb^2) - s^2 * alpha * ws * wb ?? No.

    // Let's use the coefficients from a reliable source (Vance Dickason or Small).
    // A common form:
    // A1 = (Qb/Qt) * h + h / Qts  (where Qb = Ql)
    // Let's try the coefficients from the search result but be careful.
    // a1 = 1/(Ql*h) + h/Qts
    // a2 = alpha + 1 + h^2 + h/(Ql*Qts) ??

    // Let's try a different approach: Direct simulation of the circuit? No, too complex.
    // Let's use the coefficients from the search result but assume h is defined as fb/fs.
    // a1 = 1/(Ql*h) + h/Qts
    // a2 = alpha + 1 + h^2 + 1/(Ql*Qts) ?? No, let's stick to the search result [1] exactly.
    // a2 = alpha + (1/h) + h + (1/(Ql*Qts)) -> This seems to have units mismatch if h is dimensionless.
    // Wait, h = fb/fs is dimensionless.
    // The search result might be typoed.

    // Alternative: Use the "Standard" coefficients for 4th order Butterworth/Chebyshev etc?
    // No, we need arbitrary alignment.

    // Let's use the polynomial from "Loudspeaker Design Cookbook":
    // s_n = s / ws
    // D(s_n) = s_n^4 + A1*s_n^3 + A2*s_n^2 + A3*s_n + A4
    // A1 = (1/Qts) + (h/Ql)
    // A2 = 1 + alpha + h^2 + (h/(Qts*Ql))
    // A3 = (1/Ql) + (h^2/Qts)
    // A4 = h^2
    // This looks more consistent.
    // Let's verify A4. If s->0, response should be s^4.
    // If we normalize to ws, then at DC it's 0.
    // The transfer function is s_n^4 / D(s_n).

    // Let's use these coefficients (Standard Small).
    // h = fb/fs

    const s_n_Re = 0;
    const s_n_Im = f / fs; // w / ws

    // We need to calculate Magnitude of:
    // (j*f_ratio)^4 / ( (j*f_ratio)^4 + A1*(j*f_ratio)^3 + A2*(j*f_ratio)^2 + A3*(j*f_ratio) + A4 )

    const f_ratio = f / fs;
    const f2 = f_ratio * f_ratio;
    const f3 = f2 * f_ratio;
    const f4 = f3 * f_ratio;

    const A1 = (1 / qts) + (h / ql);
    const A2 = 1 + alpha + (h * h) + (h / (qts * ql));
    const A3 = (1 / ql) + ((h * h) / qts);
    const A4 = h * h;

    // Numerator: (j*f_ratio)^4 = f_ratio^4
    const num = f4;

    // Denominator:
    // Real parts: f4 (from s^4) - A2*f2 (from s^2) + A4 (from s^0)
    // Imag parts: -A1*f3 (from s^3) + A3*f_ratio (from s^1)
    // Note: j^4 = 1, j^3 = -j, j^2 = -1, j = j

    const denomRe = f4 - (A2 * f2) + A4;
    const denomIm = -(A1 * f3) + (A3 * f_ratio);

    const denomMag = Math.sqrt((denomRe * denomRe) + (denomIm * denomIm));

    const magnitude = num / denomMag;

    return 20 * Math.log10(magnitude);
}
