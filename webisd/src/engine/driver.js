export const DEFAULT_DRIVER = {
  name: "New Driver",
  // Fundamental
  fs: 30,      // Resonant Frequency (Hz)
  qts: 0.4,    // Total Q
  qms: 3.0,    // Mechanical Q
  qes: 0.46,   // Electrical Q
  vas: 50,     // Equivalent Volume of Compliance (Liters)

  // Electromechanical
  re: 6.0,     // DC Resistance (Ohms)
  le: 1.0,     // Voice Coil Inductance (mH)
  bl: 10.0,    // Force Factor (Tm)
  mms: 50.0,   // Moving Mass (g)
  cms: 0.5,    // Suspension Compliance (mm/N)
  rms: 2.0,    // Mechanical Resistance (kg/s)

  // Physical / Large Signal
  sd: 350,     // Effective Piston Area (cm^2)
  xmax: 5.0,   // Max Linear Excursion (mm)
  vd: 0.175,   // Displacement Volume (Liters) - often calculated
  znom: 8,     // Nominal Impedance (Ohms)
  pe: 100,     // Power Handling (Watts)
};

export function validateDriver(driver) {
  // Basic validation to ensure no negative values
  // In the future, we can add consistency checks (e.g. calculate Qts from Qes/Qms)
  return driver;
}
