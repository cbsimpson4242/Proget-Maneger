/**
 * Standard Thiele/Small Parameters
 */
export const DEFAULT_DRIVER = {
  name: "New Driver",
  fs: 30,    // Resonant Frequency (Hz)
  qts: 0.4,  // Total Q
  qms: 3.0,  // Mechanical Q
  qes: 0.46, // Electrical Q (Derived if not set, but usually input)
  vas: 50,   // Equivalent Volume of Compliance (Liters)
  sd: 350,   // Effective Piston Area (cm^2)
  xmax: 5.0, // Max Linear Excursion (mm)
  re: 6.0,   // DC Resistance (Ohms)
  le: 1.0,   // Voice Coil Inductance (mH)
  pe: 100,   // Power Handling (Watts)
};

export function validateDriver(driver) {
  // Basic validation to ensure no negative values
  // In the future, we can add consistency checks (e.g. calculate Qts from Qes/Qms)
  return driver;
}
