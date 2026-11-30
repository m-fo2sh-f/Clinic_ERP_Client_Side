/**
 * Pure, framework-agnostic domain helpers for SharedPrescriptionRenderer
 * and Freeform Studio synchronization.
 */

const EYE_REFRACTION_KEYS = new Set([
  'intraocular_pressure',
  'visual_acuity',
  'iop',
  'va',
  'refraction',
  'sph',
  'cyl',
  'axis',
]);

const STANDARD_VITAL_META = {
  blood_pressure: { label: 'BP', unit: 'mmHg' },
  bp: { label: 'BP', unit: 'mmHg' },
  heart_rate: { label: 'Pulse', unit: 'bpm' },
  hr: { label: 'Pulse', unit: 'bpm' },
  pulse: { label: 'Pulse', unit: 'bpm' },
  temperature: { label: 'Temp', unit: '°C' },
  temp: { label: 'Temp', unit: '°C' },
  respiratory_rate: { label: 'RR', unit: 'bpm' },
  rr: { label: 'RR', unit: 'bpm' },
  oxygen_saturation: { label: 'SpO2', unit: '%' },
  spo2: { label: 'SpO2', unit: '%' },
  blood_glucose: { label: 'RBS', unit: 'mg/dL' },
  blood_sugar: { label: 'RBS', unit: 'mg/dL' },
  rbs: { label: 'RBS', unit: 'mg/dL' },
  weight: { label: 'Weight', unit: 'kg' },
  height: { label: 'Height', unit: 'cm' },
};

const DEFAULT_ENABLED_VITAL_KEYS = [
  'blood_pressure',
  'heart_rate',
  'temperature',
  'blood_glucose',
  'weight',
  'height',
  'oxygen_saturation',
];

function hasVisionDataObject(data) {
  if (!data || typeof data !== 'object') return false;
  const hasEye = (eye) => Boolean(eye && typeof eye === 'object' && Object.values(eye).some((v) => v !== undefined && v !== null && String(v).trim() !== ''));
  return hasEye(data.od) || hasEye(data.os) || Boolean(data.pd && String(data.pd).trim() !== '');
}

/**
 * Resolve active eye refraction data from direct visionData prop, vitals.refraction,
 * or sample fallback (strictly in preview/studio mode).
 */
export function resolveActiveVisionData(visionData = null, activeVitals = null, sampleVisionData = {}, allowFallback = false) {
  if (hasVisionDataObject(visionData)) return visionData;
  if (hasVisionDataObject(activeVitals?.refraction)) return activeVitals.refraction;
  if (hasVisionDataObject(activeVitals?.visionData)) return activeVitals.visionData;
  return allowFallback ? (sampleVisionData || {}) : {};
}

/**
 * Refraction card/fields are shown ONLY when enabled in clinic vitals config
 * AND not explicitly hidden in prescription clinical toggles.
 */
export function isClinicRefractionEnabled(vitalsConfig = null, settings = {}) {
  const clinicEnabled = Boolean(
    vitalsConfig?.enable_refraction ?? vitalsConfig?.refraction_card_enabled ?? false
  );
  return clinicEnabled && settings?.show_refraction !== false;
}

/**
 * Single source of truth for whether Freeform refraction uses split fields vs unified table.
 */
export function isRefractionSplitMode(pageLayout = null) {
  return (
    pageLayout?.refraction_mode === 'split' ||
    pageLayout?.refraction_block?.mode === 'split'
  );
}

/**
 * Resolve whether a prescription element should render a solid white background.
 * Defaults to false (transparent) so elements float cleanly over custom stationery.
 */
export function shouldShowElementBackground(node = null, settings = {}) {
  if (node && typeof node.show_background === 'boolean') {
    return node.show_background;
  }
  return Boolean(settings?.show_element_backgrounds);
}

/**
 * Summarize background mode across active freeform nodes ('transparent' | 'white' | 'mixed').
 */
export function computeNodesBackgroundState(pageLayout = null, defaultShowBackground = false) {
  if (!pageLayout || typeof pageLayout !== 'object') {
    return defaultShowBackground ? 'white' : 'transparent';
  }

  const flags = [];
  for (const [key, val] of Object.entries(pageLayout)) {
    if (key.endsWith('_mode') || !val || typeof val !== 'object') continue;
    if (key === 'vitals_items') {
      for (const vNode of Object.values(val)) {
        if (vNode && typeof vNode === 'object') {
          flags.push(typeof vNode.show_background === 'boolean' ? vNode.show_background : Boolean(defaultShowBackground));
        }
      }
    } else if (key === 'refraction_block') {
      flags.push(typeof val.show_background === 'boolean' ? val.show_background : Boolean(defaultShowBackground));
      if (val.split_items && typeof val.split_items === 'object') {
        for (const rNode of Object.values(val.split_items)) {
          if (rNode && typeof rNode === 'object') {
            flags.push(typeof rNode.show_background === 'boolean' ? rNode.show_background : Boolean(defaultShowBackground));
          }
        }
      }
    } else {
      flags.push(typeof val.show_background === 'boolean' ? val.show_background : Boolean(defaultShowBackground));
    }
  }

  if (flags.length === 0) return defaultShowBackground ? 'white' : 'transparent';
  const allTrue = flags.every(Boolean);
  const allFalse = flags.every((f) => !f);
  if (allTrue) return 'white';
  if (allFalse) return 'transparent';
  return 'mixed';
}

/**
 * Extract normalized vital value across camelCase/snake_case keys.
 */
export function resolveVitalValue(key, activeVitals = null, sampleVitals = {}, allowFallback = false) {
  const v = activeVitals || {};

  switch (key) {
    case 'blood_pressure':
    case 'bp':
      return (
        v.blood_pressure ||
        v.bloodPressure ||
        (v.bp_systolic && v.bp_diastolic ? `${v.bp_systolic}/${v.bp_diastolic}` : '') ||
        (allowFallback ? sampleVitals?.blood_pressure || '' : '')
      );
    case 'heart_rate':
    case 'hr':
    case 'pulse':
      return v.heart_rate || v.heartRate || v.pulse || (allowFallback ? sampleVitals?.heart_rate || '' : '');
    case 'temperature':
    case 'temp':
      return v.temperature || v.temp || (allowFallback ? sampleVitals?.temperature || '' : '');
    case 'blood_glucose':
    case 'blood_sugar':
    case 'rbs':
    case 'randomBloodSugar':
      return (
        v.blood_glucose ||
        v.blood_sugar ||
        v.randomBloodSugar ||
        v.rbs ||
        (allowFallback ? sampleVitals?.blood_sugar || sampleVitals?.blood_glucose || '' : '')
      );
    case 'respiratory_rate':
    case 'rr':
      return (
        v.respiratory_rate ||
        v.respiratoryRate ||
        v.rr ||
        (allowFallback ? sampleVitals?.respiratory_rate || '16' : '')
      );
    case 'oxygen_saturation':
    case 'spo2':
      return v.oxygen_saturation || v.spo2 || (allowFallback ? sampleVitals?.spo2 || '' : '');
    case 'weight':
      return v.weight || (allowFallback ? sampleVitals?.weight || '' : '');
    case 'height':
      return v.height || (allowFallback ? sampleVitals?.height || '' : '');
    default:
      return v[key] || (allowFallback ? sampleVitals?.[key] || 'Normal' : '');
  }
}

/**
 * Build ordered active vitals list synchronized with clinic vitals settings.
 */
export function resolveActiveVitalsList(vitalsConfig = null, activeVitals = null, sampleVitals = {}, allowFallback = false) {
  const enabledKeys = Array.isArray(vitalsConfig?.enabled_keys)
    ? vitalsConfig.enabled_keys
    : DEFAULT_ENABLED_VITAL_KEYS;
  const customList = Array.isArray(vitalsConfig?.custom_vitals) ? vitalsConfig.custom_vitals : [];
  const items = [];

  enabledKeys
    .filter((key) => !EYE_REFRACTION_KEYS.has(String(key).toLowerCase()))
    .forEach((key) => {
      const customMatch = customList.find((cv) => cv.key === key);
      if (customMatch) return; // Custom vitals handled below to preserve unit & label

      const meta = STANDARD_VITAL_META[key] || {
        label: String(key).replace(/_/g, ' ').toUpperCase(),
        unit: '',
      };
      const val = resolveVitalValue(key, activeVitals, sampleVitals, allowFallback);
      if (val) {
        items.push({ key, label: meta.label, val, unit: meta.unit });
      }
    });

  customList
    .filter((cv) => cv?.key && !EYE_REFRACTION_KEYS.has(String(cv.key).toLowerCase()))
    .filter((cv) => enabledKeys.includes(cv.key))
    .forEach((cv) => {
      const val = activeVitals?.[cv.key] || (allowFallback ? cv.default_value || cv.placeholder || 'Normal' : '');
      if (val) {
        items.push({
          key: cv.key,
          label: cv.label_en || cv.label || cv.key,
          val,
          unit: cv.unit || '',
        });
      }
    });

  return items;
}

/**
 * Merge persisted split refraction items with defaults so all split fields are always available.
 */
export function getMergedSplitRefractionItems(pageLayout = null, paperSize = 'A4', defaultFreeformLayout = {}) {
  const fallbackPage = defaultFreeformLayout?.[paperSize] || defaultFreeformLayout?.A4 || {};
  const defaultItems = fallbackPage?.refraction_block?.split_items || {};
  const savedItems = pageLayout?.refraction_block?.split_items || {};

  const merged = {};
  for (const [key, defNode] of Object.entries(defaultItems)) {
    merged[key] = { ...defNode, ...(savedItems[key] || {}) };
  }
  for (const [key, savedNode] of Object.entries(savedItems)) {
    if (!(key in merged)) {
      merged[key] = savedNode;
    }
  }
  return merged;
}

/**
 * Map a split refraction field key to its formatted display value.
 */
export function getSplitRefractionFieldValue(key, visionData = {}) {
  const od = visionData?.od || {};
  const os = visionData?.os || {};
  const pd = visionData?.pd || '';

  const map = {
    refr_od_sph: od.sph || '-',
    refr_od_cyl: od.cyl || '-',
    refr_od_axis: od.axis ? (String(od.axis).includes('°') ? od.axis : `${od.axis}°`) : '-',
    refr_od_va: od.va || '-',
    refr_od_iop: od.iop || '-',
    refr_od_add: od.add || '-',
    refr_os_sph: os.sph || '-',
    refr_os_cyl: os.cyl || '-',
    refr_os_axis: os.axis ? (String(os.axis).includes('°') ? os.axis : `${os.axis}°`) : '-',
    refr_os_va: os.va || '-',
    refr_os_iop: os.iop || '-',
    refr_os_add: os.add || '-',
    refr_pd: pd || '-',
  };

  return map[key] ?? '-';
}
