/**
 * Standard vital signs definitions, units, and ranges.
 * Vital names intentionally remain in English across all locales per medical convention.
 */
export const STANDARD_VITALS_CONFIG = [
  { key: 'blood_pressure', label: 'Blood Pressure', labelEn: 'Blood Pressure', unit: 'mmHg', placeholder: '120/80', defaultActive: true },
  { key: 'heart_rate', label: 'Heart Rate', labelEn: 'Heart Rate', unit: 'bpm', placeholder: '72', defaultActive: true },
  { key: 'temperature', label: 'Temperature', labelEn: 'Temperature', unit: '°C', placeholder: '37.0', defaultActive: true },
  { key: 'respiratory_rate', label: 'Respiratory Rate', labelEn: 'Respiratory Rate', unit: 'bpm', placeholder: '16', defaultActive: false },
  { key: 'oxygen_saturation', label: 'SpO2', labelEn: 'SpO2', unit: '%', placeholder: '98', defaultActive: true },
  { key: 'weight', label: 'Weight', labelEn: 'Weight', unit: 'kg', placeholder: '70', defaultActive: true },
  { key: 'height', label: 'Height', labelEn: 'Height', unit: 'cm', placeholder: '175', defaultActive: true },
  { key: 'blood_glucose', label: 'Random Blood Sugar', labelEn: 'Random Blood Sugar', unit: 'mg/dL', placeholder: '110', defaultActive: true },
];

/**
 * Specialty presets for 1-click configuration.
 */
export const SPECIALTY_VITALS_PRESETS = [
  {
    id: 'internal_medicine',
    nameKey: 'settings:vitals.presets.internal_medicine.name',
    descKey: 'settings:vitals.presets.internal_medicine.desc',
    activeKeys: ['blood_pressure', 'heart_rate', 'temperature', 'blood_glucose', 'oxygen_saturation', 'weight', 'height'],
    enableRefraction: false,
    customVitals: [],
  },
  {
    id: 'pediatrics',
    nameKey: 'settings:vitals.presets.pediatrics.name',
    descKey: 'settings:vitals.presets.pediatrics.desc',
    activeKeys: ['weight', 'height', 'temperature', 'oxygen_saturation'],
    enableRefraction: false,
    customVitals: [
      { key: 'head_circumference', label: 'Head Circumference', unit: 'cm', placeholder: '35' },
    ],
  },
  {
    id: 'ophthalmology',
    nameKey: 'settings:vitals.presets.ophthalmology.name',
    descKey: 'settings:vitals.presets.ophthalmology.desc',
    activeKeys: ['blood_pressure'],
    enableRefraction: true,
    customVitals: [],
  },
  {
    id: 'dermatology',
    nameKey: 'settings:vitals.presets.dermatology.name',
    descKey: 'settings:vitals.presets.dermatology.desc',
    activeKeys: ['weight', 'blood_pressure', 'heart_rate'],
    enableRefraction: false,
    customVitals: [],
  },
];

/**
 * Default empty/fallback vitals configuration.
 */
export const DEFAULT_VITALS_CONFIG = {
  enabled_keys: ['blood_pressure', 'heart_rate', 'temperature', 'blood_glucose', 'weight', 'height', 'oxygen_saturation'],
  enable_refraction: false,
  custom_vitals: [],
};
