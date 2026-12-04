import { LocalizedPracticalFields } from './practicalsTranslationsPhysicsA';

export const PHYSICS_B_TRANSLATIONS: Record<'en' | 'hi', Record<string, LocalizedPracticalFields>> = {
  en: {
    prism_deviation: {
      title: '10. Prism - Minimum Deviation Angle & Refractive Index',
      section: 'Section-B',
      aim: 'To determine the angle of minimum deviation (Dm) for a glass prism by plotting a graph between angle of incidence (i) and angle of deviation (δ), and to calculate the refractive index (μ) of the prism material.',
      apparatus: [
        'Equilateral glass prism (A = 60°)',
        'Drawing board, drawing pins, white sheet of paper',
        'Protractor, ruler, and optical pins',
      ],
      theory:
        'When light passes through a prism, it refracts at both faces and undergoes deviation δ. As angle of incidence i increases, δ decreases to a minimum value Dm and then increases again, forming a U-shaped (parabolic) curve.',
      formula: 'Refractive Index μ = sin((A + D_m) / 2) / sin(A / 2) (Prism angle A = 60°)',
      procedure: [
        '1. Fix a white sheet on the drawing board and trace the triangular outline ABC of the prism.',
        '2. Draw normals on face AB and incident rays at angles i = 35°, 40°, 45°, 50°, 55°, 60°.',
        '3. Fix two pins (P1, P2) vertically on an incident ray and align two more pins (P3, P4) viewing through face AC.',
        '4. Draw the emergent ray and measure the angle of deviation δ between extended incident and emergent rays.',
        '5. Plot i versus δ, read minimum deviation Dm from the lowest point of the curve, and compute μ.',
      ],
      observationTableHeaders: ['Sr. No.', 'Angle of Incidence i (deg)', 'Angle of Deviation δ (deg)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Angle of Incidence i (deg)': '35°', 'Angle of Deviation δ (deg)': '44°' },
        { 'Sr. No.': 2, 'Angle of Incidence i (deg)': '40°', 'Angle of Deviation δ (deg)': '40°' },
        { 'Sr. No.': 3, 'Angle of Incidence i (deg)': '45°', 'Angle of Deviation δ (deg)': '38°' },
        { 'Sr. No.': 4, 'Angle of Incidence i (deg)': '50°', 'Angle of Deviation δ (deg)': '39°' },
        { 'Sr. No.': 5, 'Angle of Incidence i (deg)': '55°', 'Angle of Deviation δ (deg)': '42°' },
      ],
      calculationSample:
        'From graph Dm = 38°, A = 60°. μ = sin((60+38)/2) / sin(60/2) = sin(49°) / sin(30°) = 0.7547 / 0.5 = 1.509.',
      precautions: [
        'Keep pins separated by at least 5 cm to 8 cm for accurate ray direction.',
        'Align the feet (bases) of all pins in one straight line when viewing through the prism.',
      ],
      vivaQuestions: [
        {
          q: 'How does the refracted ray travel inside the prism at minimum deviation?',
          a: 'It travels parallel to the base BC of the prism, with i = e and r1 = r2 = A/2.',
        },
      ],
    },
    convex_lens_focal_length: {
      title: '11. Convex Lens - Focal Length by u-v Method',
      section: 'Section-B',
      aim: 'To find the focal length (f) of a convex lens by plotting graphs between u and v (or 1/u and 1/v) using an optical bench.',
      apparatus: [
        'Optical bench with 3–4 uprights',
        'Convex lens and lens holder',
        'Two optical pins (object pin and image pin)',
        'Meter scale',
      ],
      theory:
        'By the thin lens formula: 1/f = 1/v - 1/u. Under New Cartesian sign convention, u is negative and v is positive for a real image, giving f = (u · v) / (u + v) using magnitudes.',
      formula: 'Focal Length f = (u · v) / (u + v) (cm)',
      procedure: [
        '1. Focus a distant object onto a wall to find the rough focal length of the convex lens.',
        '2. Mount the lens centrally on the optical bench and place the object pin beyond 2f.',
        '3. Adjust the image pin on the other side until its tip coincides tip-to-tip with the inverted real image with zero parallax.',
        '4. Measure distances u and v and calculate f = uv / (u + v).',
        '5. Repeat for 5 different positions of the object pin and compute the mean focal length.',
      ],
      observationTableHeaders: ['Sr. No.', 'Object Distance u (cm)', 'Image Distance v (cm)', 'f = uv/(u+v) (cm)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Object Distance u (cm)': 30.0, 'Image Distance v (cm)': 30.0, 'f = uv/(u+v) (cm)': 15.0 },
        { 'Sr. No.': 2, 'Object Distance u (cm)': 35.0, 'Image Distance v (cm)': 26.25, 'f = uv/(u+v) (cm)': 15.0 },
        { 'Sr. No.': 3, 'Object Distance u (cm)': 40.0, 'Image Distance v (cm)': 24.0, 'f = uv/(u+v) (cm)': 15.0 },
      ],
      calculationSample: 'Mean focal length f = 15.0 cm.',
      precautions: [
        'Tips of the object pin, image pin, and optical center of the lens must lie at the same horizontal height.',
        'Remove parallax completely by moving the eye sideways.',
      ],
      vivaQuestions: [
        {
          q: 'What is parallax and how is it removed?',
          a: 'Apparent relative shift between an image and needle tip when moving the eye sideways is parallax; it vanishes when both coincide at the exact same position.',
        },
      ],
    },
    concave_mirror_focal_length: {
      title: '12. Concave Mirror - Focal Length by u-v Method',
      section: 'Section-B',
      aim: 'To determine the focal length (f) of a concave mirror using the u-v method on an optical bench.',
      apparatus: [
        'Concave mirror with holder',
        'Optical bench and two optical pins',
        'Meter scale',
      ],
      theory:
        'According to the mirror formula: 1/f = 1/v + 1/u ⇒ f = (u · v) / (u + v). Under Cartesian sign convention, u, v, and f are all negative for a real image formed by a concave mirror.',
      formula: 'f = (u · v) / (u + v) (cm)',
      procedure: [
        '1. Obtain the sharp image of a distant tree on paper to estimate rough focal length.',
        '2. Place the object pin in front of the mirror beyond center of curvature C.',
        '3. Move the image pin to coincide tip-to-tip with the inverted real image with zero parallax.',
        '4. Record u and v and compute f.',
      ],
      observationTableHeaders: ['Sr. No.', 'u (cm)', 'v (cm)', 'f = uv/(u+v) (cm)'],
      precautions: ['Keep the reflecting mirror surface clean and free of fingerprints.'],
      vivaQuestions: [
        {
          q: 'When does a concave mirror form a virtual and erect image?',
          a: 'When the object is placed between the pole (P) and the principal focus (F).',
        },
      ],
    },
    convex_mirror_focal_length: {
      title: '13. Convex Mirror - Focal Length using Convex Lens',
      section: 'Section-B',
      aim: 'To find the radius of curvature (R) and focal length (f = R/2) of a convex mirror using an auxiliary convex lens.',
      apparatus: [
        'Convex mirror, convex lens',
        'Optical bench, object pin, and uprights',
      ],
      theory:
        'A convex mirror always forms a virtual image. If converging rays from a convex lens strike the convex mirror normally, they retrace their path and form a real inverted image coinciding at the object pin itself. The distance between the mirror and the original lens-image position I equals R.',
      formula: 'Radius R = (Position I - Position M) | Focal Length f = R / 2 (cm)',
      procedure: [
        '1. Obtain a sharp real image I of the object pin using the convex lens.',
        '2. Introduce the convex mirror between the lens and position I.',
        '3. Adjust the mirror position until an inverted image coincides tip-to-tip with the object pin.',
        '4. Measure R between mirror M and image position I, then compute f = R / 2.',
      ],
      observationTableHeaders: ['Sr. No.', 'Lens Position', 'Mirror Position M', 'Image Position I', 'R (cm)', 'f = R/2 (cm)'],
      precautions: ['The focal length of the convex lens must be greater than that of the convex mirror.'],
      vivaQuestions: [
        {
          q: 'Why are convex mirrors used as rear-view side mirrors in vehicles?',
          a: 'Because they always form an erect, diminished image, providing a much wider field of view.',
        },
      ],
    },
    concave_lens_focal_length: {
      title: '14. Concave Lens - Focal Length using Convex Lens',
      section: 'Section-B',
      aim: 'To find the focal length (f) of a concave lens using a convex lens in combination.',
      apparatus: [
        'Concave lens and higher-power convex lens',
        'Optical bench, object pin, and image pin',
      ],
      theory:
        'Since a diverging concave lens cannot form a real image on its own, a real image I1 formed by a convex lens acts as a virtual object for the concave lens, shifting the final real image to I2. Using 1/f = 1/v - 1/u with u = I1 - L2 and v = I2 - L2 gives f.',
      formula: 'f = (u · v) / (u - v) (cm) (f is negative for a concave lens)',
      procedure: [
        '1. Locate the real image I1 formed by the convex lens alone.',
        '2. Place the concave lens between the convex lens and I1; the rays diverge farther.',
        '3. Move the image pin back to locate the new sharp real image I2.',
        '4. Calculate u = I1 - L2 and v = I2 - L2, then substitute into the lens formula.',
      ],
      observationTableHeaders: ['Sr. No.', 'Concave Lens Pos L2', 'Virtual Object u (I1-L2)', 'Real Image v (I2-L2)', 'Focal Length f (cm)'],
      precautions: ['The auxiliary convex lens must have a shorter focal length (higher power) than the concave lens.'],
      vivaQuestions: [
        {
          q: 'Is the optical power of a concave lens positive or negative?',
          a: 'Negative, because its focal length is negative (P = 1 / f).',
        },
      ],
    },
    glass_slab_refractive_index: {
      title: '15. Refractive Index of Glass Slab (Travelling Microscope)',
      section: 'Section-B',
      aim: 'To determine the refractive index (μ) of a rectangular glass slab by measuring real depth and apparent depth using a travelling microscope.',
      apparatus: [
        'Travelling microscope with Vernier scale',
        'Rectangular glass slab',
        'Lycopodium powder or chalk dust',
        'Ink cross mark (X) on paper',
      ],
      theory:
        'Due to refraction, a mark viewed through a denser medium appears raised. Refractive Index μ = Real Depth / Apparent Depth = (R3 - R1) / (R3 - R2), where R1 is the bottom cross reading, R2 is the raised image reading through the slab, and R3 is the top surface powder reading.',
      formula: 'μ = (R₃ - R₁) / (R₃ - R₂)',
      procedure: [
        '1. Determine the least count (LC) of the travelling microscope (typically 0.001 cm).',
        '2. Focus sharply on the ink cross mark on the base paper and record vertical Vernier reading R1.',
        '3. Place the glass slab over the mark, raise the microscope to refocus on the apparent image, and record R2.',
        '4. Sprinkle fine powder on top of the slab, focus on the particles, and record R3.',
        '5. Calculate μ = (R3 - R1) / (R3 - R2).',
      ],
      observationTableHeaders: ['Sr. No.', 'R1 Bottom (cm)', 'R2 Apparent (cm)', 'R3 Top Surface (cm)', 'Real (R3-R1)', 'Apparent (R3-R2)', 'μ'],
      sampleReadings: [
        { 'Sr. No.': 1, 'R1 Bottom (cm)': 5.234, 'R2 Apparent (cm)': 6.321, 'R3 Top Surface (cm)': 8.495, 'Real (R3-R1)': 3.261, 'Apparent (R3-R2)': 2.174, 'μ': 1.500 },
      ],
      calculationSample: 'Real thickness = 3.261 cm, Apparent thickness = 2.174 cm. μ = 3.261 / 2.174 = 1.500.',
      precautions: ['Always turn the micrometer screw in one direction (upward) to avoid backlash error.'],
      vivaQuestions: [
        { q: 'What is the typical refractive index of crown glass?', a: 'Approximately 1.50 to 1.52.' },
      ],
    },
    liquid_refractive_index: {
      title: '16. Refractive Index of Liquid (Convex Lens & Plane Mirror)',
      section: 'Section-B',
      aim: 'To find the refractive index (μ) of water or another transparent liquid using a convex lens and a plane mirror.',
      apparatus: [
        'Convex lens, plane mirror, optical pin with clamp stand',
        'Water or glycerine, dropper, meter scale',
      ],
      theory:
        'A drop of liquid trapped between a plane mirror and a convex lens forms a plano-concave liquid lens. If F is the combined focal length and f1 is the glass lens focal length, 1/fl = 1/F - 1/f1, and μ = 1 + (R / fl).',
      formula: '1 / f_l = 1 / F - 1 / f₁ | μ = 1 + (R / f_l)',
      procedure: [
        '1. Place the convex lens on the plane mirror and locate height f1 where the pin coincides with its inverted image.',
        '2. Put 2–3 drops of water between the mirror and lens, then measure the new balance height F.',
        '3. Calculate liquid focal length fl from 1/fl = 1/F - 1/f1 and find μ = 1 + R / fl.',
      ],
      observationTableHeaders: ['Sr. No.', 'Lens Focal Length f1 (cm)', 'Combined F (cm)', 'Liquid Lens fl (cm)', 'Refractive Index μ'],
      precautions: [
        'The test liquid must be clean and transparent.',
        'Avoid air bubbles in the liquid film beneath the lens.',
      ],
      vivaQuestions: [
        { q: 'What is the refractive index of pure water?', a: 'Approximately 1.33 (4/3).' },
      ],
    },
    pn_junction_diode: {
      title: '17. P-N Junction Diode - Forward & Reverse Bias Characteristics',
      section: 'Section-B',
      aim: 'To plot the forward and reverse bias V-I characteristic curves of a p-n junction diode and determine its forward dynamic resistance.',
      apparatus: [
        'p-n junction diode (Si or Ge, e.g., 1N4007)',
        '0–3 V and 0–30 V variable DC power supplies',
        'DC Milliammeter (0–50 mA) and Microammeter (0–100 μA)',
        'DC Voltmeters (0–3 V and 0–30 V), connecting wires',
      ],
      theory:
        'In forward bias (p to +, n to -), current increases sharply beyond the knee voltage (~0.7 V for Si, ~0.3 V for Ge). In reverse bias (p to -, n to +), only a tiny microampere reverse saturation current flows. Dynamic resistance rd = ΔV / ΔI.',
      formula: 'Dynamic Resistance r_d = ΔV / ΔI (Ω)',
      procedure: [
        '1. Connect the forward bias circuit with milliammeter in series and voltmeter in parallel.',
        '2. Increase voltage in 0.1 V steps and record current IF to plot the forward V-I curve.',
        '3. Reverse the diode/supply polarity and switch to the microammeter (0–100 μA) for reverse bias.',
        '4. Vary reverse voltage up to 20 V in 2 V steps and record IR.',
        '5. Calculate forward dynamic resistance rd = ΔV / ΔI from the linear region.',
      ],
      observationTableHeaders: ['Forward VF (Volt)', 'Forward IF (mA)', 'Reverse VR (Volt)', 'Reverse IR (μA)'],
      sampleReadings: [
        { 'Forward VF (Volt)': 0.4, 'Forward IF (mA)': 0.1, 'Reverse VR (Volt)': 2.0, 'Reverse IR (μA)': 0.5 },
        { 'Forward VF (Volt)': 0.6, 'Forward IF (mA)': 2.0, 'Reverse VR (Volt)': 6.0, 'Reverse IR (μA)': 0.8 },
        { 'Forward VF (Volt)': 0.7, 'Forward IF (mA)': 12.0, 'Reverse VR (Volt)': 10.0, 'Reverse IR (μA)': 1.0 },
        { 'Forward VF (Volt)': 0.8, 'Forward IF (mA)': 28.0, 'Reverse VR (Volt)': 15.0, 'Reverse IR (μA)': 1.2 },
      ],
      calculationSample:
        'In forward bias, ΔVF = 0.8 - 0.7 = 0.1 V, ΔIF = 28 - 12 = 16 mA = 0.016 A. rd = 0.1 / 0.016 = 6.25 Ω.',
      precautions: [
        'Do not exceed 1 V in forward bias to avoid burning out the diode.',
        'Always use a microammeter for reverse bias current.',
      ],
      vivaQuestions: [
        { q: 'What is the knee voltage for Silicon and Germanium diodes?', a: 'About 0.7 V for Silicon and 0.3 V for Germanium.' },
        {
          q: 'What is the depletion layer?',
          a: 'The narrow region near the p-n junction devoid of free charge carriers, containing only immobile ions.',
        },
      ],
    },
    zener_diode: {
      title: '18. Zener Diode - Reverse Breakdown Voltage Characteristics',
      section: 'Section-B',
      aim: 'To draw the reverse characteristic curve of a Zener diode and determine its Zener breakdown voltage (Vz).',
      apparatus: [
        'Zener diode (e.g., 5.6 V or 6.2 V rated)',
        '0–15 V variable DC power supply',
        'DC Milliammeter (0–50 mA), DC Voltmeter (0–15 V)',
        'Protective series resistor (1 kΩ), connecting wires',
      ],
      theory:
        'A Zener diode is a heavily doped p-n junction engineered to operate safely in reverse breakdown. At breakdown voltage Vz, reverse current increases steeply while terminal voltage remains nearly constant, making it useful as a voltage regulator.',
      formula: 'Zener Voltage Vz = Voltage where reverse current rises vertically on the V-I curve',
      procedure: [
        '1. Connect DC supply(+), 1 kΩ series resistor, milliammeter, and Zener diode in reverse bias.',
        '2. Connect the voltmeter in parallel across the Zener diode.',
        '3. Gradually increase supply voltage and record V and I.',
        '4. Plot V vs I and identify breakdown voltage Vz.',
      ],
      observationTableHeaders: ['Sr. No.', 'Reverse Voltage VZ (Volt)', 'Zener Current IZ (mA)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Reverse Voltage VZ (Volt)': 2.0, 'Zener Current IZ (mA)': 0.0 },
        { 'Sr. No.': 2, 'Reverse Voltage VZ (Volt)': 4.0, 'Zener Current IZ (mA)': 0.1 },
        { 'Sr. No.': 3, 'Reverse Voltage VZ (Volt)': 5.5, 'Zener Current IZ (mA)': 0.5 },
        { 'Sr. No.': 4, 'Reverse Voltage VZ (Volt)': 5.6, 'Zener Current IZ (mA)': 5.0 },
        { 'Sr. No.': 5, 'Reverse Voltage VZ (Volt)': 5.6, 'Zener Current IZ (mA)': 20.0 },
      ],
      calculationSample: 'From the breakdown curve, Zener voltage Vz = 5.6 V.',
      precautions: ['Always connect a current-limiting series resistor to protect the Zener diode at breakdown.'],
      vivaQuestions: [
        { q: 'What is the primary application of a Zener diode?', a: 'As a DC voltage regulator to maintain a constant output voltage.' },
      ],
    },
    p12_dual_nature: {
      title: 'Dual Nature of Radiation and Matter (Photoelectric Effect)',
      section: 'Section-B',
      aim: 'To study the variation of photoelectric current and stopping potential with frequency and intensity of incident light, and to determine Planck’s constant (h).',
      apparatus: [
        'Lenard photoelectric cell chamber with quartz window',
        'Monochromatic color light filters',
        'Variable retarding voltage supply (-3 V to +5 V)',
        'Sensitive microammeter (0–100 μA)',
        'Digital voltmeter and connecting leads',
      ],
      theory:
        "By Einstein's photoelectric equation: hν = φ₀ + eV₀, where φ₀ is the metal work function and V₀ is the stopping potential. Kmax = eV₀ increases linearly with light frequency ν (slope = h / e), while saturation current scales with intensity. h = e × (ΔV₀ / Δν) ≈ 6.63 × 10⁻³⁴ J·s.",
      formula: 'e V₀ = hν - W₀ | Kmax = e V₀ | V₀ = (h/e)ν - (W₀/e) | h = e × Slope',
      procedure: [
        '1. Illuminate the photocathode through the quartz window with monochromatic light of chosen frequency.',
        '2. Vary collector voltage from positive to negative and record photocurrent (μA).',
        '3. Measure the negative stopping potential V₀ where photocurrent drops to zero.',
        '4. Repeat for 4–5 frequencies, plot V₀ vs ν, and compute Planck’s constant h = e × slope.',
      ],
      observationTableHeaders: ['Sr. No.', 'Metal', 'Frequency ν (×10¹⁴ Hz)', 'Intensity (%)', 'Voltage V', 'Current (μA)', 'Stopping V₀ (V)', 'Planck h (J·s)'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Metal': 'Cesium', 'Frequency ν (×10¹⁴ Hz)': 6.0, 'Intensity (%)': 50, 'Voltage V': 2.0, 'Current (μA)': 8.2, 'Stopping V₀ (V)': -0.34, 'Planck h (J·s)': '6.63×10⁻³⁴' },
        { 'Sr. No.': 2, 'Metal': 'Cesium', 'Frequency ν (×10¹⁴ Hz)': 8.0, 'Intensity (%)': 50, 'Voltage V': 2.0, 'Current (μA)': 12.4, 'Stopping V₀ (V)': -1.17, 'Planck h (J·s)': '6.63×10⁻³⁴' },
        { 'Sr. No.': 3, 'Metal': 'Cesium', 'Frequency ν (×10¹⁴ Hz)': 10.0, 'Intensity (%)': 50, 'Voltage V': 2.0, 'Current (μA)': 16.5, 'Stopping V₀ (V)': -2.00, 'Planck h (J·s)': '6.63×10⁻³⁴' },
      ],
      calculationSample:
        'ΔV₀ / Δν = (2.00 - 0.34) / ((10 - 6) × 10¹⁴) = 4.15 × 10⁻¹⁵ V·s. h = 1.602 × 10⁻¹⁹ × 4.15 × 10⁻¹⁵ = 6.63 × 10⁻³⁴ J·s.',
      precautions: [
        'Keep the quartz window clean so ultraviolet rays are not absorbed.',
        'Ensure the microammeter reads exactly zero when recording stopping potential V₀.',
      ],
      vivaQuestions: [
        {
          q: 'What does the photoelectric effect prove about light?',
          a: 'It demonstrates the particle (photon) nature of light; stopping potential depends only on frequency, whereas photocurrent depends on intensity.',
        },
        {
          q: 'What is work function (W₀)?',
          a: 'The minimum photon energy required to eject an electron from a metal surface without kinetic energy.',
        },
      ],
    },
    p12_atoms: {
      title: 'Atoms & Hydrogen Spectrum (Rutherford & Bohr Model)',
      section: 'Section-B',
      aim: 'To study Rutherford alpha-particle scattering and the hydrogen emission spectrum, verifying emitted wavelengths using Rydberg’s formula.',
      apparatus: [
        'Alpha particle source (Polonium / Americium)',
        'Thin gold foil target (Z = 79)',
        'Rotatable ZnS fluorescent screen & microscope',
        'Hydrogen discharge tube and spectrometer',
      ],
      theory:
        'In Rutherford scattering, cot(θ/2) = 2b / r₀. In Bohr’s hydrogen atom, En = -13.6 / n² eV. Transitions from higher orbit ni to lower orbit nf emit photons of wavelength 1/λ = R(1/nf² - 1/ni²), where R = 1.097 × 10⁷ m⁻¹.',
      formula: '1/λ = R (1/n₁² - 1/n₂²) | cot(θ/2) = (2b) / r₀ | ΔE = -13.6 (1/ni² - 1/nf²)',
      procedure: [
        '1. Observe alpha-particle scattering angles θ for varying impact parameters b.',
        '2. Compute the distance of closest approach r₀ for different target nuclei (Au, Ag, Cu).',
        '3. Select Balmer series transitions (ni = 3, 4, 5 → nf = 2) in the hydrogen spectrum.',
        '4. Compute theoretical wavelengths using Rydberg’s formula and match visible line colors.',
      ],
      observationTableHeaders: ['Sr. No.', 'Series', 'Transition (ni → nf)', 'Energy ΔE (eV)', 'Theoretical λ (nm)', 'Observed λ (nm)', 'Color / Region'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Series': 'Lyman', 'Transition (ni → nf)': '2 → 1', 'Energy ΔE (eV)': 10.20, 'Theoretical λ (nm)': 121.6, 'Observed λ (nm)': 121.5, 'Color / Region': 'Ultraviolet (UV)' },
        { 'Sr. No.': 2, 'Series': 'Balmer (H-alpha)', 'Transition (ni → nf)': '3 → 2', 'Energy ΔE (eV)': 1.89, 'Theoretical λ (nm)': 656.3, 'Observed λ (nm)': 656.1, 'Color / Region': 'Red' },
        { 'Sr. No.': 3, 'Series': 'Balmer (H-beta)', 'Transition (ni → nf)': '4 → 2', 'Energy ΔE (eV)': 2.55, 'Theoretical λ (nm)': 486.1, 'Observed λ (nm)': 486.0, 'Color / Region': 'Cyan / Blue' },
      ],
      calculationSample:
        'For H-alpha (ni = 3 → nf = 2): 1/λ = 1.097 × 10⁷ × (1/4 - 1/9) = 1.524 × 10⁶ m⁻¹ ⇒ λ = 656.3 nm (Red).',
      precautions: [
        'Maintain vacuum inside the scattering chamber so air molecules do not absorb alpha particles.',
        'Keep the spectrometer slit narrow to resolve sharp spectral lines.',
      ],
      vivaQuestions: [
        {
          q: 'Which spectral series of hydrogen lies in the visible region?',
          a: 'The Balmer series (transitions ending at nf = 2).',
        },
        {
          q: 'What did Rutherford conclude about the atomic nucleus?',
          a: 'Nearly all mass and the entire positive charge of an atom are concentrated in a tiny central core called the nucleus.',
        },
      ],
    },
    p12_nuclei: {
      title: 'Nuclei & Radioactive Decay Law',
      section: 'Section-B',
      aim: 'To verify the exponential law of radioactive decay, measure half-life T₁/₂, and analyze the nuclear binding energy per nucleon curve.',
      apparatus: [
        'Radioactive isotope sources (Radon-222, Cobalt-60, Carbon-14)',
        'Geiger-Müller (GM) counter detector',
        'Digital timer and lead shielding assembly',
      ],
      theory:
        'By the law of radioactive decay, dN/dt = -λN, giving N(t) = N₀ e^(-λt) = N₀ (1/2)^(t / T₁/₂). Half-life T₁/₂ = ln(2) / λ = 0.693 / λ, and activity A = λN (Bq).',
      formula: 'N(t) = N₀ e^(-λt) | T₁/₂ = 0.693 / λ | A(t) = λ N(t)',
      procedure: [
        '1. Select a radioactive isotope and record initial active nuclei N₀.',
        '2. Record remaining nuclei N(t) at elapsed times t = 1T₁/₂, 2T₁/₂, and 3T₁/₂.',
        '3. Plot N(t) against time t to inspect the exponential decay curve.',
        '4. Confirm that active nuclei halve after every half-life period.',
      ],
      observationTableHeaders: ['Sr. No.', 'Isotope', 'Initial N₀', 'Elapsed Time (t)', 'Remaining N(t)', 'Decayed Atoms', 'Half-Life T₁/₂'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Isotope': 'Radon-222', 'Initial N₀': 400, 'Elapsed Time (t)': '3.82 days (1 T₁/₂)', 'Remaining N(t)': 200, 'Decayed Atoms': 200, 'Half-Life T₁/₂': '3.82 days' },
        { 'Sr. No.': 2, 'Isotope': 'Radon-222', 'Initial N₀': 400, 'Elapsed Time (t)': '7.64 days (2 T₁/₂)', 'Remaining N(t)': 100, 'Decayed Atoms': 300, 'Half-Life T₁/₂': '3.82 days' },
        { 'Sr. No.': 3, 'Isotope': 'Radon-222', 'Initial N₀': 400, 'Elapsed Time (t)': '11.46 days (3 T₁/₂)', 'Remaining N(t)': 50, 'Decayed Atoms': 350, 'Half-Life T₁/₂': '3.82 days' },
      ],
      calculationSample:
        'For Radon-222, T₁/₂ = 3.82 days. Decay constant λ = 0.693 / 3.82 = 0.1814 day⁻¹. After 1 half-life, N = 400 × 0.5 = 200.',
      precautions: [
        'Handle radioactive sources strictly with tongs and store them inside lead shielding.',
        'Subtract background radiation count before calculating net activity.',
      ],
      vivaQuestions: [
        {
          q: 'Is radioactive decay affected by temperature or pressure?',
          a: 'No, nuclear decay is a spontaneous, random nuclear process independent of external temperature, pressure, or chemical state.',
        },
        {
          q: 'Which element has the highest binding energy per nucleon?',
          a: 'Iron (Fe-56) at ~8.8 MeV, making it one of the most stable nuclei.',
        },
      ],
    },
    p12_semiconductors: {
      title: 'Semiconductor Diodes & Logic Gates',
      section: 'Section-B',
      aim: 'To study p-n junction diode V-I characteristics, Zener diode voltage regulation, and verify truth tables of digital logic gates (AND, OR, NOT, NAND, NOR).',
      apparatus: [
        'p-n junction diode (Si / Ge)',
        'Zener diode (Vz = 5.6 V) and load resistor RL',
        'Digital logic gate trainer kit (AND, OR, NOT, NAND, NOR ICs)',
        'LED indicators, toggle switches, DC supply, ammeter, voltmeter',
      ],
      theory:
        'A p-n diode conducts easily in forward bias above its knee voltage (Rf = ΔV / ΔIf). A Zener diode maintains a constant regulated output Vout = Vz across varying input voltage. Logic gates operate on binary Boolean algebra: AND (A·B), OR (A+B), NOT (Ā), NAND, and NOR.',
      formula: 'Rf = ΔV / ΔIf | Boolean Logic: Y = A·B | Vout = Vz (constant)',
      procedure: [
        '1. Measure forward and reverse V-I characteristics of the p-n diode to compute Rf.',
        '2. Vary input voltage across the Zener regulator circuit and confirm Vout stays steady near 5.6 V.',
        '3. Toggle binary inputs A and B (0 or 1) on the logic gate kit and record LED output Y in the truth table.',
      ],
      observationTableHeaders: ['Sr. No.', 'Gate / Setup', 'Input A', 'Input B', 'Output Y', 'LED State', 'Verification'],
      sampleReadings: [
        { 'Sr. No.': 1, 'Gate / Setup': 'AND Gate', 'Input A': 0, 'Input B': 0, 'Output Y': 0, 'LED State': 'OFF', 'Verification': '0 · 0 = 0' },
        { 'Sr. No.': 2, 'Gate / Setup': 'AND Gate', 'Input A': 1, 'Input B': 1, 'Output Y': 1, 'LED State': 'ON', 'Verification': '1 · 1 = 1 (Verified)' },
        { 'Sr. No.': 3, 'Gate / Setup': 'OR Gate', 'Input A': 0, 'Input B': 1, 'Output Y': 1, 'LED State': 'ON', 'Verification': '0 + 1 = 1 (Verified)' },
        { 'Sr. No.': 4, 'Gate / Setup': 'NOT Gate', 'Input A': 1, 'Input B': '-', 'Output Y': 0, 'LED State': 'OFF', 'Verification': '1̄ = 0 (Inverted)' },
      ],
      calculationSample:
        'Dynamic forward resistance Rf = (0.78 - 0.70) / (25 - 10) mA = 0.08 / 0.015 = 5.33 Ω. Zener Vout = 5.60 V.',
      precautions: [
        'Do not apply more than 5 V DC to TTL digital logic ICs.',
        'Never power a Zener diode in breakdown without a series current-limiting resistor Rs.',
      ],
      vivaQuestions: [
        {
          q: 'Why are NAND and NOR called Universal Logic Gates?',
          a: 'Because any basic logic gate (AND, OR, NOT) or complex Boolean circuit can be constructed using only NAND or only NOR gates.',
        },
        {
          q: 'What is the main application of a p-n junction diode?',
          a: 'Rectification — converting alternating current (AC) into direct current (DC).',
        },
      ],
    },
  },
  hi: {
    prism_deviation: {
      title: '10. प्रिज्म - न्यूनतम विचलन कोण (Dm) और अपवर्तनांक (μ)',
      section: 'भाग-ब (Section-B)',
      aim: 'कांच के प्रिज्म के लिए आपतन कोण (i) और विचलन कोण (δ) के बीच ग्राफ खींचकर न्यूनतम विचलन कोण (Dm) और प्रिज्म के पदार्थ का अपवर्तनांक (μ) ज्ञात करना।',
      apparatus: [
        'कांच का समबाहु प्रिज्म (A = 60°)',
        'ड्राइंग बोर्ड, पिन, सफेद कागज',
        'चाँदा (Protractor), पैमाना और पिनें',
      ],
      theory:
        'जब प्रकाश प्रिज्म से गुजरता है तो दो सतहों से अपवर्तित होकर विचलित होता है। आपतन कोण i बढ़ाने पर विचलन कोण δ पहले घटता है, न्यूनतम मान Dm पर पहुँचता है और फिर बढ़ता है, जिससे U-आकार का वक्र बनता है।',
      formula: 'अपवर्तनांक μ = sin((A + D_m) / 2) / sin(A / 2) (जहाँ प्रिज्म कोण A = 60°)',
      procedure: [
        '1. ड्राइंग बोर्ड पर सफेद कागज लगाकर प्रिज्म की सीमा ABC अंकित करें।',
        '2. AB पृष्ठ पर अभिलंब खींचकर i = 35°, 40°, 45°, 50°, 55°, 60° के आपतन कोण बनाएँ।',
        '3. आपतित किरण पर 2 पिनें (P1, P2) गाड़ें और AC पृष्ठ से देखते हुए दो पिनें (P3, P4) सीध में लगाएँ।',
        '4. निर्गत किरण खींचकर आपतित और निर्गत किरणों के बीच विचलन कोण δ मापें।',
        '5. i व δ के बीच ग्राफ खींचें, न्यूनतम बिंदु से Dm निकालें और μ की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'आपतन कोण i (Degree)', 'विचलन कोण δ (Degree)'],
      sampleReadings: [
        { 'क्र.': 1, 'आपतन कोण i (Degree)': '35°', 'विचलन कोण δ (Degree)': '44°' },
        { 'क्र.': 2, 'आपतन कोण i (Degree)': '40°', 'विचलन कोण δ (Degree)': '40°' },
        { 'क्र.': 3, 'आपतन कोण i (Degree)': '45°', 'विचलन कोण δ (Degree)': '38°' },
        { 'क्र.': 4, 'आपतन कोण i (Degree)': '50°', 'विचलन कोण δ (Degree)': '39°' },
        { 'क्र.': 5, 'आपतन कोण i (Degree)': '55°', 'विचलन कोण δ (Degree)': '42°' },
      ],
      calculationSample:
        'ग्राफ से Dm = 38°, A = 60°। μ = sin((60+38)/2) / sin(60/2) = sin(49°) / sin(30°) = 0.7547 / 0.5 = 1.509।',
      precautions: [
        'पिनों के बीच की दूरी कम से कम 5 cm से 8 cm रखें।',
        'प्रिज्म से देखते समय सभी पिनों के निचले सिरे एक सीधी रेखा में दिखने चाहिए।',
      ],
      vivaQuestions: [
        {
          q: 'न्यूनतम विचलन की स्थिति में प्रिज्म के भीतर अपवर्तित किरण कैसी होती है?',
          a: 'यह प्रिज्म के आधार (BC) के समानांतर होती है तथा i = e और r1 = r2 = A/2 होता है।',
        },
      ],
    },
    convex_lens_focal_length: {
      title: '11. उत्तल लेंस की फोकस दूरी (u-v विधि)',
      section: 'भाग-ब (Section-B)',
      aim: 'प्रकाशीय बेंच पर u-v विधि और 1/u बनाम 1/v ग्राफ द्वारा उत्तल लेंस की फोकस दूरी (f) ज्ञात करना।',
      apparatus: [
        'प्रकाशीय बेंच (3–4 स्टैंड सहित)',
        'उत्तल लेंस व होल्डर',
        'दो प्रकाशीय पिनें (वस्तु पिन और प्रतिबिंब पिन)',
        'मीटर पैमाना',
      ],
      theory:
        'लेंस सूत्र: 1/f = 1/v - 1/u। कार्तीय चिन्ह परिपाटी के अनुसार वास्तविक प्रतिबिंब के लिए u ऋणात्मक और v धनात्मक होने से f = (u · v) / (u + v) प्राप्त होता है।',
      formula: 'फोकस दूरी f = (u · v) / (u + v) (cm)',
      procedure: [
        '1. दूर स्थित वस्तु का प्रतिबिंब दीवार पर बनाकर लेंस की अनुमानित फोकस दूरी निकालें।',
        '2. प्रकाशीय बेंच पर लेंस को मध्य में रखें और वस्तु पिन को 2f से अधिक दूरी पर रखें।',
        '3. दूसरी ओर प्रतिबिंब पिन को इस प्रकार समायोजित करें कि लंबन (Parallax) समाप्त हो जाए।',
        '4. u व v मापकर f = uv / (u + v) की गणना करें।',
        '5. 5 अलग-अलग दूरियों के लिए मान लेकर औसत f निकालें।',
      ],
      observationTableHeaders: ['क्र.', 'वस्तु दूरी u (cm)', 'प्रतिबिंब दूरी v (cm)', 'f = uv/(u+v) (cm)'],
      sampleReadings: [
        { 'क्र.': 1, 'वस्तु दूरी u (cm)': 30.0, 'प्रतिबिंब दूरी v (cm)': 30.0, 'f = uv/(u+v) (cm)': 15.0 },
        { 'क्र.': 2, 'वस्तु दूरी u (cm)': 35.0, 'प्रतिबिंब दूरी v (cm)': 26.25, 'f = uv/(u+v) (cm)': 15.0 },
        { 'क्र.': 3, 'वस्तु दूरी u (cm)': 40.0, 'प्रतिबिंब दूरी v (cm)': 24.0, 'f = uv/(u+v) (cm)': 15.0 },
      ],
      calculationSample: 'औसत फोकस दूरी f = 15.0 cm।',
      precautions: [
        'वस्तु पिन, लेंस केंद्र और प्रतिबिंब पिन की नोक एक ही क्षैतिज ऊँचाई पर होनी चाहिए।',
        'आँख को दाएँ-बाएँ हिलाकर लंबन पूरी तरह दूर करें।',
      ],
      vivaQuestions: [
        {
          q: 'लंबन (Parallax) क्या होता है?',
          a: 'आँख को इधर-उधर करने पर दो वस्तुओं की सापेक्ष स्थिति में दिखने वाला आभासी विस्थापन लंबन कहलाता है; संपाती होने पर यह शून्य हो जाता है।',
        },
      ],
    },
    concave_mirror_focal_length: {
      title: '12. अवतल दर्पण की फोकस दूरी (u-v विधि)',
      section: 'भाग-ब (Section-B)',
      aim: 'प्रकाशीय बेंच पर u-v विधि द्वारा अवतल दर्पण की फोकस दूरी (f) ज्ञात करना।',
      apparatus: [
        'अवतल दर्पण एवं होल्डर',
        'प्रकाशीय बेंच व दो प्रकाशीय पिनें',
        'मीटर पैमाना',
      ],
      theory:
        'दर्पण सूत्र: 1/f = 1/v + 1/u ⇒ f = (u · v) / (u + v)। वास्तविक प्रतिबिंब के लिए u, v और f तीनों ऋणात्मक होते हैं।',
      formula: 'f = (u · v) / (u + v) (cm)',
      procedure: [
        '1. दूर स्थित पेड़ का प्रतिबिंब कागज पर प्राप्त कर अनुमानित फोकस दूरी निकालें।',
        '2. वस्तु पिन को वक्रता केंद्र C से पीछे रखें।',
        '3. प्रतिबिंब पिन से उल्टे प्रतिबिंब का नोक-से-नोक मिलान कर लंबन दूर करें।',
        '4. u और v नोट कर f की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'u (cm)', 'v (cm)', 'f = uv/(u+v) (cm)'],
      precautions: ['दर्पण की सतह पर उँगलियों के निशान न लगने दें।'],
      vivaQuestions: [
        {
          q: 'अवतल दर्पण द्वारा आभासी और सीधा प्रतिबिंब कब बनता है?',
          a: 'जब वस्तु दर्पण के ध्रुव (P) और मुख्य फोकस (F) के बीच रखी हो।',
        },
      ],
    },
    convex_mirror_focal_length: {
      title: '13. उत्तल दर्पण की फोकस दूरी (उत्तल लेंस की सहायता से)',
      section: 'भाग-ब (Section-B)',
      aim: 'सहायक उत्तल लेंस की मदद से उत्तल दर्पण की वक्रता त्रिज्या (R) और फोकस दूरी (f = R/2) ज्ञात करना।',
      apparatus: [
        'उत्तल दर्पण, उत्तल लेंस',
        'प्रकाशीय बेंच, वस्तु पिन एवं स्टैंड',
      ],
      theory:
        'उत्तल दर्पण हमेशा आभासी प्रतिबिंब बनाता है। यदि उत्तल लेंस से अभिसरित किरणें उत्तल दर्पण पर अभिलंबवत पड़ें तो वे अपने पथ पर वापस लौटकर वस्तु पिन पर ही प्रतिबिंब बनाती हैं। दर्पण M से पूर्व प्रतिबिंब I की दूरी वक्रता त्रिज्या R होती है।',
      formula: 'वक्रता त्रिज्या R = (स्थिति I - स्थिति M) | फोकस दूरी f = R / 2 (cm)',
      procedure: [
        '1. उत्तल लेंस द्वारा वस्तु पिन का वास्तविक प्रतिबिंब I प्राप्त करें।',
        '2. लेंस और स्थिति I के बीच उत्तल दर्पण रखें।',
        '3. दर्पण को समायोजित कर वस्तु पिन की नोक पर ही उल्टा प्रतिबिंब प्राप्त करें।',
        '4. दर्पण M और I के बीच की दूरी R मापकर f = R/2 निकालें।',
      ],
      observationTableHeaders: ['क्र.', 'लेंस की स्थिति', 'दर्पण की स्थिति M', 'प्रतिबिंब स्थिति I', 'R (cm)', 'f = R/2 (cm)'],
      precautions: ['उत्तल लेंस की फोकस दूरी उत्तल दर्पण की फोकस दूरी से अधिक होनी चाहिए।'],
      vivaQuestions: [
        {
          q: 'वाहनों में साइड मिरर के रूप में उत्तल दर्पण क्यों प्रयोग होता है?',
          a: 'क्योंकि यह हमेशा सीधा व छोटा प्रतिबिंब बनाता है जिससे बहुत बड़ा दृष्टि क्षेत्र दिखता है।',
        },
      ],
    },
    concave_lens_focal_length: {
      title: '14. अवतल लेंस की फोकस दूरी (उत्तल लेंस की सहायता से)',
      section: 'भाग-ब (Section-B)',
      aim: 'सहायक उत्तल लेंस के संयोजन से अवतल लेंस की फोकस दूरी (f) ज्ञात करना।',
      apparatus: [
        'अवतल लेंस व अधिक क्षमता वाला उत्तल लेंस',
        'प्रकाशीय बेंच, वस्तु पिन और प्रतिबिंब पिन',
      ],
      theory:
        'अवतल लेंस अपसारी होने से अकेले वास्तविक प्रतिबिंब नहीं बनाता। उत्तल लेंस का वास्तविक प्रतिबिंब I1 इसके लिए आभासी वस्तु का कार्य करता है और नया वास्तविक प्रतिबिंब I2 बनता है। लेंस सूत्र 1/f = 1/v - 1/u से f ज्ञात किया जाता है।',
      formula: 'f = (u · v) / (u - v) (cm) (अवतल लेंस हेतु f ऋणात्मक होगा)',
      procedure: [
        '1. अकेले उत्तल लेंस से वास्तविक प्रतिबिंब I1 का स्थान नोट करें।',
        '2. लेंस और I1 के बीच अवतल लेंस रखें।',
        '3. प्रतिबिंब पिन को पीछे खिसकाकर नया स्पष्ट प्रतिबिंब I2 प्राप्त करें।',
        '4. u = I1 - L2 व v = I2 - L2 निकालकर सूत्र से f ज्ञात करें।',
      ],
      observationTableHeaders: ['क्र.', 'अवतल लेंस स्थिति L2', 'आभासी वस्तु u (I1-L2)', 'वास्तविक प्रतिबिंब v (I2-L2)', 'फोकस दूरी f (cm)'],
      precautions: ['सहायक उत्तल लेंस की फोकस दूरी अवतल लेंस से कम (अधिक क्षमता) होनी चाहिए।'],
      vivaQuestions: [
        {
          q: 'अवतल लेंस की क्षमता धनात्मक होती है या ऋणात्मक?',
          a: 'ऋणात्मक, क्योंकि इसकी फोकस दूरी ऋणात्मक होती है (P = 1/f)।',
        },
      ],
    },
    glass_slab_refractive_index: {
      title: '15. ट्रैवलिंग माइक्रोस्कोप द्वारा कांच के स्लैब का अपवर्तनांक',
      section: 'भाग-ब (Section-B)',
      aim: 'ट्रैवलिंग माइक्रोस्कोप से कांच के गुटके की वास्तविक गहराई व आभासी गहराई मापकर उसका अपवर्तनांक (μ) ज्ञात करना।',
      apparatus: [
        'ट्रैवलिंग माइक्रोस्कोप (वर्नियर पैमाने सहित)',
        'कांच का आयताकार स्लैब',
        'लाइकोपोडियम या चॉक पाउडर',
        'कागज पर स्याही का क्रॉस निशान (X)',
      ],
      theory:
        'सघन माध्यम में रखी वस्तु ऊपर उठी प्रतीत होती है। अपवर्तनांक μ = वास्तविक गहराई / आभासी गहराई = (R3 - R1) / (R3 - R2), जहाँ R1 = तली क्रॉस, R2 = स्लैब के ऊपर से क्रॉस और R3 = ऊपरी सतह पाउडर की रीडिंग है।',
      formula: 'μ = (R₃ - R₁) / (R₃ - R₂)',
      procedure: [
        '1. माइक्रोस्कोप का अल्पतमांक (LC) ज्ञात करें (प्रायः 0.001 cm)।',
        '2. कागज के क्रॉस निशान पर फोकस कर वर्नियर रीडिंग R1 नोट करें।',
        '3. क्रॉस पर कांच का स्लैब रखकर ऊपर उठे प्रतिबिंब पर फोकस करें और R2 नोट करें।',
        '4. स्लैब की ऊपरी सतह पर थोड़ा पाउडर डालकर उस पर फोकस करें और R3 लें।',
        '5. सूत्र μ = (R3 - R1) / (R3 - R2) से मान निकालें।',
      ],
      observationTableHeaders: ['क्र.', 'तली रीडिंग R1 (cm)', 'आभासी रीडिंग R2 (cm)', 'ऊपरी सतह R3 (cm)', 'वास्तविक (R3-R1)', 'आभासी (R3-R2)', 'μ'],
      sampleReadings: [
        { 'क्र.': 1, 'तली रीडिंग R1 (cm)': 5.234, 'आभासी रीडिंग R2 (cm)': 6.321, 'ऊपरी सतह R3 (cm)': 8.495, 'वास्तविक (R3-R1)': 3.261, 'आभासी (R3-R2)': 2.174, 'μ': 1.500 },
      ],
      calculationSample: 'वास्तविक मोटाई = 3.261 cm, आभासी मोटाई = 2.174 cm। μ = 3.261 / 2.174 = 1.500।',
      precautions: ['बैकलैश त्रुटि से बचने के लिए स्क्रू को हमेशा एक ही दिशा (नीचे से ऊपर) घुमाएँ।'],
      vivaQuestions: [
        { q: 'सामान्य कांच का अपवर्तनांक लगभग कितना होता है?', a: 'लगभग 1.50 से 1.52।' },
      ],
    },
    liquid_refractive_index: {
      title: '16. द्रव का अपवर्तनांक (उत्तल लेंस और समतल दर्पण)',
      section: 'भाग-ब (Section-B)',
      aim: 'उत्तल लेंस और समतल दर्पण की सहायता से पानी या किसी द्रव का अपवर्तनांक (μ) ज्ञात करना।',
      apparatus: [
        'उत्तल लेंस, समतल दर्पण, पिन व क्लैम्प स्टैंड',
        'पानी या ग्लिसरीन, ड्रॉपर और मीटर पैमाना',
      ],
      theory:
        'समतल दर्पण और उत्तल लेंस के बीच द्रव की परत समतल-अवतल द्रव लेंस बनाती है। यदि संयोजन की फोकस दूरी F और लेंस की f1 हो, तो 1/fl = 1/F - 1/f1 तथा μ = 1 + (R / fl)।',
      formula: '1 / f_l = 1 / F - 1 / f₁ | μ = 1 + (R / f_l)',
      procedure: [
        '1. समतल दर्पण पर उत्तल लेंस रखकर पिन का लंबन रहित बिंदु f1 ज्ञात करें।',
        '2. दर्पण और लेंस के बीच 2–3 बूंद पानी डालकर नई फोकस दूरी F ज्ञात करें।',
        '3. 1/fl = 1/F - 1/f1 तथा μ = 1 + f1/fl की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'केवल लेंस f1 (cm)', 'संयोजन F (cm)', 'द्रव लेंस fl (cm)', 'अपवर्तनांक μ'],
      precautions: [
        'द्रव पूर्णतः पारदर्शी और स्वच्छ होना चाहिए।',
        'द्रव की परत में हवा का बुलबुला नहीं होना चाहिए।',
      ],
      vivaQuestions: [
        { q: 'शुद्ध पानी का अपवर्तनांक कितना होता है?', a: 'लगभग 1.33 (4/3)।' },
      ],
    },
    pn_junction_diode: {
      title: '17. p-n संधि डायोड के अभिलाक्षणिक वक्र (Forward & Reverse Bias)',
      section: 'भाग-ब (Section-B)',
      aim: 'अर्धचालक p-n संधि डायोड के अग्र बायस और उत्क्रम बायस V-I अभिलाक्षणिक वक्र खींचना तथा गतिक प्रतिरोध ज्ञात करना।',
      apparatus: [
        'p-n संधि डायोड (Si / Ge, जैसे 1N4007)',
        '0–3 V और 0–30 V परिवर्ती डीसी सप्लाई',
        'मिली-अमीटर (0–50 mA) और माइक्रो-अमीटर (0–100 μA)',
        'डीसी वोल्टमीटर, संयोजक तार',
      ],
      theory:
        'अग्र बायस में नी-वोल्टेज (~0.7 V Si, ~0.3 V Ge) के बाद धारा तेजी से बढ़ती है। उत्क्रम बायस में बहुत कम माइक्रो-एम्पियर संतृप्त धारा बहती है। गतिक प्रतिरोध rd = ΔV / ΔI।',
      formula: 'गतिक प्रतिरोध r_d = ΔV / ΔI (Ω)',
      procedure: [
        '1. अग्र बायस परिपथ में मिली-अमीटर श्रेणी में और वोल्टमीटर समानांतर जोड़ें।',
        '2. 0.1 V के चरणों में वोल्टेज बढ़ाकर धारा IF नोट करें और वक्र बनाएँ।',
        '3. उत्क्रम बायस हेतु ध्रुवीयता उलटें और माइक्रो-अमीटर जोड़ें।',
        '4. 2 V के चरणों में 20 V तक उत्क्रम धारा IR नोट करें।',
        '5. वक्र के रैखिक भाग से rd = ΔV / ΔI निकालें।',
      ],
      observationTableHeaders: ['अग्र VF (Volt)', 'अग्र IF (mA)', 'उत्क्रम VR (Volt)', 'उत्क्रम IR (μA)'],
      sampleReadings: [
        { 'अग्र VF (Volt)': 0.4, 'अग्र IF (mA)': 0.1, 'उत्क्रम VR (Volt)': 2.0, 'उत्क्रम IR (μA)': 0.5 },
        { 'अग्र VF (Volt)': 0.6, 'अग्र IF (mA)': 2.0, 'उत्क्रम VR (Volt)': 6.0, 'उत्क्रम IR (μA)': 0.8 },
        { 'अग्र VF (Volt)': 0.7, 'अग्र IF (mA)': 12.0, 'उत्क्रम VR (Volt)': 10.0, 'उत्क्रम IR (μA)': 1.0 },
        { 'अग्र VF (Volt)': 0.8, 'अग्र IF (mA)': 28.0, 'उत्क्रम VR (Volt)': 15.0, 'उत्क्रम IR (μA)': 1.2 },
      ],
      calculationSample: 'अग्र बायस में ΔVF = 0.1 V, ΔIF = 16 mA = 0.016 A ⇒ rd = 0.1 / 0.016 = 6.25 Ω।',
      precautions: [
        'अग्र बायस में वोल्टेज 1 V से अधिक न बढ़ाएँ वरना डायोड जल सकता है।',
        'उत्क्रम बायस में हमेशा माइक्रो-अमीटर का प्रयोग करें।',
      ],
      vivaQuestions: [
        { q: 'सिलिकॉन और जर्मेनियम डायोड का नी-वोल्टेज कितना होता है?', a: 'सिलिकॉन के लिए ~0.7 V और जर्मेनियम के लिए ~0.3 V।' },
        {
          q: 'अवक्षय परत (Depletion Layer) क्या है?',
          a: 'संधि के दोनों ओर का वह क्षेत्र जहाँ मुक्त आवेश वाहक नहीं होते, केवल स्थिर आयन होते हैं।',
        },
      ],
    },
    zener_diode: {
      title: '18. ज़ेनर डायोड - रिवर्स ब्रेकडाउन वोल्टेज अभिलाक्षणिक',
      section: 'भाग-ब (Section-B)',
      aim: 'ज़ेनर डायोड का उत्क्रम अभिलाक्षणिक वक्र खींचकर उसका ब्रेकडाउन वोल्टेज (Vz) ज्ञात करना।',
      apparatus: [
        'ज़ेनर डायोड (जैसे 5.6 V या 6.2 V)',
        '0–15 V परिवर्ती डीसी सप्लाई',
        'मिली-अमीटर (0–50 mA), वोल्टमीटर (0–15 V)',
        'श्रेणी सुरक्षा प्रतिरोध (1 kΩ), संयोजक तार',
      ],
      theory:
        'ज़ेनर डायोड अत्यधिक डोपित डायोड है जो उत्क्रम भंजन क्षेत्र में कार्य करता है। ब्रेकडाउन वोल्टेज Vz पर धारा तेजी से बढ़ती है जबकि वोल्टेज लगभग स्थिर रहता है। अतः यह वोल्टेज रेगुलेटर के रूप में काम आता है।',
      formula: 'ज़ेनर वोल्टेज Vz = वक्र पर जहाँ धारा अचानक ऊर्ध्वाधर हो जाए',
      procedure: [
        '1. उत्क्रम बायस में सप्लाई(+), 1 kΩ सुरक्षा प्रतिरोध, मिली-अमीटर और ज़ेनर डायोड जोड़ें।',
        '2. वोल्टमीटर को डायोड के समानांतर जोड़ें।',
        '3. वोल्टेज धीरे-धीरे बढ़ाकर V और I की रीडिंग लें।',
        '4. V व I का ग्राफ बनाकर ब्रेकडाउन वोल्टेज Vz ज्ञात करें।',
      ],
      observationTableHeaders: ['क्र.', 'उत्क्रम वोल्टेज VZ (Volt)', 'ज़ेनर धारा IZ (mA)'],
      sampleReadings: [
        { 'क्र.': 1, 'उत्क्रम वोल्टेज VZ (Volt)': 2.0, 'ज़ेनर धारा IZ (mA)': 0.0 },
        { 'क्र.': 2, 'उत्क्रम वोल्टेज VZ (Volt)': 4.0, 'ज़ेनर धारा IZ (mA)': 0.1 },
        { 'क्र.': 3, 'उत्क्रम वोल्टेज VZ (Volt)': 5.5, 'ज़ेनर धारा IZ (mA)': 0.5 },
        { 'क्र.': 4, 'उत्क्रम वोल्टेज VZ (Volt)': 5.6, 'ज़ेनर धारा IZ (mA)': 5.0 },
        { 'क्र.': 5, 'उत्क्रम वोल्टेज VZ (Volt)': 5.6, 'ज़ेनर धारा IZ (mA)': 20.0 },
      ],
      calculationSample: 'ग्राफ से ज़ेनर ब्रेकडाउन वोल्टेज Vz = 5.6 V प्राप्त होता है।',
      precautions: ['ब्रेकडाउन पर डायोड को जलने से बचाने के लिए हमेशा श्रेणी सुरक्षा प्रतिरोध जोड़ें।'],
      vivaQuestions: [
        { q: 'ज़ेनर डायोड का मुख्य उपयोग क्या है?', a: 'डीसी पावर सप्लाई में वोल्टेज नियामक (Voltage Regulator) के रूप में।' },
      ],
    },
    p12_dual_nature: {
      title: 'विकिरण तथा द्रव्य की द्वैत प्रकृति (Dual Nature / प्रकाश विद्युत प्रभाव)',
      section: 'भाग-ब (Section-B)',
      aim: 'दिए गए फोटोसेल के लिए आपतित प्रकाश की आवृत्ति और तीव्रता के साथ निरोधी विभव (V₀) एवं प्रकाश-विद्युत धारा का अध्ययन कर प्लांक नियतांक (h) ज्ञात करना।',
      apparatus: [
        'क्वार्ट्ज़ खिड़की वाला लेनार्ड फोटोसेल कक्ष',
        'विभिन्न रंगों के एकवर्णी प्रकाश फ़िल्टर',
        'परिवर्ती मंदक विभव स्रोत (-3 V से +5 V)',
        'माइक्रो-अमीटर (0–100 μA) व डिजिटल वोल्टमीटर',
      ],
      theory:
        'आइंस्टीन के प्रकाश-विद्युत समीकरण अनुसार hν = φ₀ + eV₀। निरोधी विभव V₀ आवृत्ति ν के साथ रैखिक रूप से बढ़ता है (ढाल = h/e), जबकि तीव्रता केवल प्रकाश धारा बढ़ाती है। प्लांक नियतांक h = e × (ΔV₀ / Δν) ≈ 6.63 × 10⁻³⁴ J·s।',
      formula: 'e V₀ = hν - W₀ | Kmax = e V₀ | V₀ = (h/e)ν - (W₀/e) | h = e × ढाल',
      procedure: [
        '1. निश्चित आवृत्ति का एकवर्णी प्रकाश फोटोसेल की क्वार्ट्ज़ खिड़की पर डालें।',
        '2. एनोड विभव बदलकर प्रत्येक मान के लिए प्रकाश धारा (μA) नोट करें।',
        '3. वह ऋणात्मक विभव V₀ ज्ञात करें जहाँ धारा शून्य हो जाए।',
        '4. 4–5 आवृत्तियों के लिए V₀ मापें तथा V₀ बनाम ν ग्राफ से h की गणना करें।',
      ],
      observationTableHeaders: ['क्र.', 'धातु', 'आवृत्ति ν (×10¹⁴ Hz)', 'तीव्रता (%)', 'वोल्टेज V', 'धारा (μA)', 'निरोधी V₀ (V)', 'प्लांक h (J·s)'],
      sampleReadings: [
        { 'क्र.': 1, 'धातु': 'Cesium', 'आवृत्ति ν (×10¹⁴ Hz)': 6.0, 'तीव्रता (%)': 50, 'वोल्टेज V': 2.0, 'धारा (μA)': 8.2, 'निरोधी V₀ (V)': -0.34, 'प्लांक h (J·s)': '6.63×10⁻³⁴' },
        { 'क्र.': 2, 'धातु': 'Cesium', 'आवृत्ति ν (×10¹⁴ Hz)': 8.0, 'तीव्रता (%)': 50, 'वोल्टेज V': 2.0, 'धारा (μA)': 12.4, 'निरोधी V₀ (V)': -1.17, 'प्लांक h (J·s)': '6.63×10⁻³⁴' },
        { 'क्र.': 3, 'धातु': 'Cesium', 'आवृत्ति ν (×10¹⁴ Hz)': 10.0, 'तीव्रता (%)': 50, 'वोल्टेज V': 2.0, 'धारा (μA)': 16.5, 'निरोधी V₀ (V)': -2.00, 'प्लांक h (J·s)': '6.63×10⁻³⁴' },
      ],
      calculationSample:
        'ΔV₀ / Δν = (2.00 - 0.34) / ((10 - 6) × 10¹⁴) = 4.15 × 10⁻¹⁵ V·s। h = 1.602 × 10⁻¹⁹ × 4.15 × 10⁻¹⁵ = 6.63 × 10⁻³⁴ J·s।',
      precautions: [
        'क्वार्ट्ज़ खिड़की पर उँगलियों के दाग न लगें ताकि UV किरणें अवशोषित न हों।',
        'निरोधी विभव V₀ लेते समय धारा ठीक शून्य होनी चाहिए।',
      ],
      vivaQuestions: [
        {
          q: 'प्रकाश-विद्युत प्रभाव प्रकाश की किस प्रकृति को सिद्ध करता है?',
          a: 'कण (फोटॉन) प्रकृति को; निरोधी विभव केवल आवृत्ति पर जबकि धारा तीव्रता पर निर्भर करती है।',
        },
        {
          q: 'कार्यफलन (Work Function W₀) किसे कहते हैं?',
          a: 'किसी धातु की सतह से इलेक्ट्रॉन को मुक्त करने के लिए आवश्यक न्यूनतम ऊर्जा को कार्यफलन कहते हैं।',
        },
      ],
    },
    p12_atoms: {
      title: 'परमाणु और हाइड्रोजन स्पेक्ट्रम (Atoms)',
      section: 'भाग-ब (Section-B)',
      aim: 'रदरफोर्ड अल्फा प्रकीर्णन और हाइड्रोजन उत्सर्जन स्पेक्ट्रम का अध्ययन कर रिडबर्ग सूत्र से तरंगदैर्ध्य की पुष्टि करना।',
      apparatus: [
        'अल्फा कण स्रोत (Polonium / Americium)',
        'स्वर्ण पन्नी लक्ष्य (Gold Foil, Z = 79)',
        'घूर्णनशील ZnS पर्दा व सूक्ष्मदर्शी',
        'हाइड्रोजन विसर्जन नलिका व स्पेक्ट्रोमीटर',
      ],
      theory:
        'रदरफोर्ड सूत्र: cot(θ/2) = 2b / r₀। बोर मॉडल में En = -13.6 / n² eV तथा संक्रमण पर उत्सर्जित फोटॉन की तरंगदैर्ध्य 1/λ = R(1/nf² - 1/ni²) होती है (R = 1.097 × 10⁷ m⁻¹)।',
      formula: '1/λ = R (1/n₁² - 1/n₂²) | cot(θ/2) = (2b) / r₀ | ΔE = -13.6 (1/ni² - 1/nf²)',
      procedure: [
        '1. विभिन्न संघट्ट प्राचलों (b) के लिए अल्फा कणों का प्रकीर्णन कोण θ देखें।',
        '2. स्वर्ण, चाँदी व तांबे के नाभिक के लिए निकटतम पहुँच दूरी r₀ निकालें।',
        '3. हाइड्रोजन बामर श्रेणी (ni = 3, 4, 5 → nf = 2) का चयन करें।',
        '4. रिडबर्ग सूत्र से तरंगदैर्ध्य निकालकर दृश्य स्पेक्ट्रम के रंगों से मिलाएँ।',
      ],
      observationTableHeaders: ['क्र.', 'श्रेणी', 'संक्रमण (ni → nf)', 'ऊर्जा ΔE (eV)', 'सैद्धांतिक λ (nm)', 'प्रायोगिक λ (nm)', 'रंग / क्षेत्र'],
      sampleReadings: [
        { 'क्र.': 1, 'श्रेणी': 'Lyman (लाइमन)', 'संक्रमण (ni → nf)': '2 → 1', 'ऊर्जा ΔE (eV)': 10.20, 'सैद्धांतिक λ (nm)': 121.6, 'प्रायोगिक λ (nm)': 121.5, 'रंग / क्षेत्र': 'पराबैंगनी (UV)' },
        { 'क्र.': 2, 'श्रेणी': 'Balmer (H-alpha)', 'संक्रमण (ni → nf)': '3 → 2', 'ऊर्जा ΔE (eV)': 1.89, 'सैद्धांतिक λ (nm)': 656.3, 'प्रायोगिक λ (nm)': 656.1, 'रंग / क्षेत्र': 'लाल (Red)' },
        { 'क्र.': 3, 'श्रेणी': 'Balmer (H-beta)', 'संक्रमण (ni → nf)': '4 → 2', 'ऊर्जा ΔE (eV)': 2.55, 'सैद्धांतिक λ (nm)': 486.1, 'प्रायोगिक λ (nm)': 486.0, 'रंग / क्षेत्र': 'नीला (Cyan)' },
      ],
      calculationSample: 'H-alpha (3 → 2): 1/λ = 1.097 × 10⁷ × (1/4 - 1/9) ⇒ λ = 656.3 nm (लाल रंग)।',
      precautions: [
        'अल्फा कण कक्ष में निर्वात बनाए रखें।',
        'तीक्ष्ण रेखाओं के लिए स्पेक्ट्रोमीटर की झिरी संकीर्ण रखें।',
      ],
      vivaQuestions: [
        { q: 'हाइड्रोजन की कौन-सी श्रेणी दृश्य प्रकाश में आती है?', a: 'बामर श्रेणी (nf = 2)।' },
        {
          q: 'रदरफोर्ड प्रयोग से नाभिक के बारे में क्या निष्कर्ष निकला?',
          a: 'परमाणु का लगभग पूरा द्रव्यमान व संपूर्ण धनावेश उसके केंद्र में अत्यंत सूक्ष्म नाभिक में केंद्रित है।',
        },
      ],
    },
    p12_nuclei: {
      title: 'नाभिक और रेडियोधर्मी क्षय (Nuclei)',
      section: 'भाग-ब (Section-B)',
      aim: 'रेडियोधर्मी क्षय नियम एवं अर्ध-आयु (T₁/₂) का अध्ययन करना तथा बंधन ऊर्जा वक्र का विश्लेषण करना।',
      apparatus: [
        'रेडियोधर्मी समस्थानिक स्रोत (Radon-222, Cobalt-60, Carbon-14)',
        'गाइगर-मुलर (GM) काउंटर',
        'स्टॉपवॉच और लेड परिरक्षण (Lead Shielding)',
      ],
      theory:
        'क्षय नियम के अनुसार dN/dt = -λN ⇒ N(t) = N₀ e^(-λt) = N₀ (1/2)^(t / T₁/₂)। अर्ध-आयु T₁/₂ = 0.693 / λ और सक्रियता A = λN।',
      formula: 'N(t) = N₀ e^(-λt) | T₁/₂ = 0.693 / λ | A(t) = λ N(t)',
      procedure: [
        '1. समस्थानिक चुनकर प्रारंभिक नाभिक संख्या N₀ दर्ज करें।',
        '2. t = 1T₁/₂, 2T₁/₂, 3T₁/₂ समय पर शेष नाभिक N(t) मापें।',
        '3. N(t) बनाम t ग्राफ का घातांकीय ह्रास देखें।',
        '4. प्रत्येक अर्ध-आयु पर नाभिक संख्या आधी होने की पुष्टि करें।',
      ],
      observationTableHeaders: ['क्र.', 'समस्थानिक', 'प्रारंभिक N₀', 'बीता समय (t)', 'शेष N(t)', 'क्षय कण', 'अर्ध-आयु T₁/₂'],
      sampleReadings: [
        { 'क्र.': 1, 'समस्थानिक': 'Radon-222', 'प्रारंभिक N₀': 400, 'बीता समय (t)': '3.82 दिन (1 T₁/₂)', 'शेष N(t)': 200, 'क्षय कण': 200, 'अर्ध-आयु T₁/₂': '3.82 दिन' },
        { 'क्र.': 2, 'समस्थानिक': 'Radon-222', 'प्रारंभिक N₀': 400, 'बीता समय (t)': '7.64 दिन (2 T₁/₂)', 'शेष N(t)': 100, 'क्षय कण': 300, 'अर्ध-आयु T₁/₂': '3.82 दिन' },
        { 'क्र.': 3, 'समस्थानिक': 'Radon-222', 'प्रारंभिक N₀': 400, 'बीता समय (t)': '11.46 दिन (3 T₁/₂)', 'शेष N(t)': 50, 'क्षय कण': 350, 'अर्ध-आयु T₁/₂': '3.82 दिन' },
      ],
      calculationSample: 'Radon-222 हेतु T₁/₂ = 3.82 दिन ⇒ λ = 0.693 / 3.82 = 0.1814 day⁻¹। 1 अर्ध-आयु बाद N = 200।',
      precautions: [
        'रेडियोधर्मी स्रोतों को हमेशा चिमटी से पकड़ें और लेड पात्र में रखें।',
        'पृष्ठभूमि विकिरण घटाकर ही शुद्ध सक्रियता गिनें।',
      ],
      vivaQuestions: [
        { q: 'क्या रेडियोधर्मी क्षय ताप या दाब पर निर्भर करता है?', a: 'नहीं, यह पूर्णतः यादृच्छिक नाभिकीय प्रक्रिया है जो बाहरी ताप व दाब से स्वतंत्र है।' },
        { q: 'किस तत्व में प्रति न्यूक्लिऑन बंधन ऊर्जा सर्वाधिक होती है?', a: 'लोहा (Fe-56) में (~8.8 MeV)।' },
      ],
    },
    p12_semiconductors: {
      title: 'अर्धचालक इलेक्ट्रॉनिकी और लॉजिक गेट्स (Semiconductors)',
      section: 'भाग-ब (Section-B)',
      aim: 'p-n संधि डायोड V-I अभिलाक्षणिक, ज़ेनर डायोड वोल्टेज नियामक और डिजिटल लॉजिक गेट्स (AND, OR, NOT, NAND, NOR) की सत्यता सारणी सत्यापित करना।',
      apparatus: [
        'p-n संधि डायोड (Si / Ge)',
        'ज़ेनर डायोड (Vz = 5.6 V) व लोड प्रतिरोध RL',
        'डिजिटल लॉजिक गेट्स ट्रेनर किट (AND, OR, NOT, NAND, NOR ICs)',
        'LED संकेतक, स्विच, डीसी सप्लाई, अमीटर, वोल्टमीटर',
      ],
      theory:
        'p-n डायोड अग्र बायस में नी-वोल्टेज के बाद चालक बनता है। ज़ेनर डायोड भंजन क्षेत्र में आउटपुट Vout = Vz स्थिर रखता है। लॉजिक गेट्स बूलियन तर्क पर कार्य करते हैं: AND (A·B), OR (A+B), NOT (Ā)।',
      formula: 'Rf = ΔV / ΔIf | बूलियन तर्क: Y = A·B | Vout = Vz (नियत)',
      procedure: [
        '1. p-n डायोड का अग्र व उत्क्रम वक्र प्राप्त कर गतिक प्रतिरोध Rf निकालें।',
        '2. ज़ेनर परिपथ में Vin बदलकर स्थिर आउटपुट Vout ≈ 5.6 V की जाँच करें।',
        '3. लॉजिक गेट किट में इनपुट A व B (0 या 1) बदलकर LED आउटपुट Y नोट करें।',
      ],
      observationTableHeaders: ['क्र.', 'गेट / प्रयोग', 'इनपुट A', 'इनपुट B', 'आउटपुट Y', 'LED स्थिति', 'सत्यापन'],
      sampleReadings: [
        { 'क्र.': 1, 'गेट / प्रयोग': 'AND Gate', 'इनपुट A': 0, 'इनपुट B': 0, 'आउटपुट Y': 0, 'LED स्थिति': 'OFF', 'सत्यापन': '0 · 0 = 0' },
        { 'क्र.': 2, 'गेट / प्रयोग': 'AND Gate', 'इनपुट A': 1, 'इनपुट B': 1, 'आउटपुट Y': 1, 'LED स्थिति': 'ON', 'सत्यापन': '1 · 1 = 1 (सत्यापित)' },
        { 'क्र.': 3, 'गेट / प्रयोग': 'OR Gate', 'इनपुट A': 0, 'इनपुट B': 1, 'आउटपुट Y': 1, 'LED स्थिति': 'ON', 'सत्यापन': '0 + 1 = 1 (सत्यापित)' },
        { 'क्र.': 4, 'गेट / प्रयोग': 'NOT Gate', 'इनपुट A': 1, 'इनपुट B': '-', 'आउटपुट Y': 0, 'LED स्थिति': 'OFF', 'सत्यापन': '1̄ = 0 (उत्क्रमित)' },
      ],
      calculationSample: 'गतिक प्रतिरोध Rf = (0.78 - 0.70) / (25 - 10) mA = 5.33 Ω। ज़ेनर Vout = 5.60 V।',
      precautions: [
        'डिजिटल IC को 5 V से अधिक सप्लाई न दें।',
        'ज़ेनर डायोड के साथ हमेशा श्रेणी सुरक्षा प्रतिरोध लगाएँ।',
      ],
      vivaQuestions: [
        { q: 'सार्वत्रिक लॉजिक गेट्स (Universal Gates) कौन-से हैं?', a: 'NAND और NOR, क्योंकि इनसे कोई भी मूल गेट बनाया जा सकता है।' },
        { q: 'p-n डायोड का मुख्य उपयोग क्या है?', a: 'दिष्टकारी (Rectifier) के रूप में AC को DC में बदलना।' },
      ],
    },
  },
};
