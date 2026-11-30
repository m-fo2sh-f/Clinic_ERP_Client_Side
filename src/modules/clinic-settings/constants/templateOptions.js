import {
  Heart,
  Stethoscope,
  Eye,
  Baby,
  Activity,
  Sparkles,
  FileText,
  Image as ImageIcon,
  HeartPulse,
  QrCode,
  Contrast,
  Printer,
  Glasses,
  Square,
  PaintBucket,
} from 'lucide-react';

/**
 * Prescription printing mode options.
 */
export const PRESCRIPTION_MODES = [
  {
    id: 'builtin',
    titleKey: 'settings:prescription.modes.builtin.title',
    badgeKey: 'settings:prescription.modes.builtin.badge',
    descKey: 'settings:prescription.modes.builtin.desc',
    icon: Sparkles,
    accent: 'border-emerald-500 bg-emerald-50/50 text-emerald-900',
    ring: 'ring-2 ring-emerald-500',
  },
  {
    id: 'letterhead',
    titleKey: 'settings:prescription.modes.letterhead.title',
    badgeKey: 'settings:prescription.modes.letterhead.badge',
    descKey: 'settings:prescription.modes.letterhead.desc',
    icon: FileText,
    accent: 'border-blue-500 bg-blue-50/50 text-blue-900',
    ring: 'ring-2 ring-blue-500',
  },
  {
    id: 'custom_image',
    titleKey: 'settings:prescription.modes.custom_image.title',
    badgeKey: 'settings:prescription.modes.custom_image.badge',
    descKey: 'settings:prescription.modes.custom_image.desc',
    icon: ImageIcon,
    accent: 'border-purple-500 bg-purple-50/50 text-purple-900',
    ring: 'ring-2 ring-purple-500',
  },
];

/**
 * Built-in clinical specialty templates.
 */
export const BUILTIN_TEMPLATES = [
  {
    id: 'egyptian_clinic',
    titleKey: 'settings:prescription.templates.egyptian_clinic.title',
    descKey: 'settings:prescription.templates.egyptian_clinic.desc',
    badgeKey: 'settings:prescription.templates.egyptian_clinic.badge',
    icon: Heart,
    accent: 'border-red-300 bg-red-50/40',
  },
  {
    id: 'internal_medicine',
    titleKey: 'settings:prescription.templates.internal_medicine.title',
    descKey: 'settings:prescription.templates.internal_medicine.desc',
    badgeKey: 'settings:prescription.templates.internal_medicine.badge',
    icon: Stethoscope,
    accent: 'border-sky-300 bg-sky-50/40',
  },
  {
    id: 'ophthalmology',
    titleKey: 'settings:prescription.templates.ophthalmology.title',
    descKey: 'settings:prescription.templates.ophthalmology.desc',
    badgeKey: 'settings:prescription.templates.ophthalmology.badge',
    icon: Eye,
    accent: 'border-teal-300 bg-teal-50/40',
  },
  {
    id: 'pediatrics',
    titleKey: 'settings:prescription.templates.pediatrics.title',
    descKey: 'settings:prescription.templates.pediatrics.desc',
    badgeKey: 'settings:prescription.templates.pediatrics.badge',
    icon: Baby,
    accent: 'border-amber-300 bg-amber-50/40',
  },
  {
    id: 'dermatology',
    titleKey: 'settings:prescription.templates.dermatology.title',
    descKey: 'settings:prescription.templates.dermatology.desc',
    badgeKey: 'settings:prescription.templates.dermatology.badge',
    icon: Activity,
    accent: 'border-purple-300 bg-purple-50/40',
  },
];

/**
 * Clinical display toggle switches.
 * defaultValue specifies how undefined/null settings values should be interpreted.
 */
export const CLINICAL_TOGGLES = [
  {
    key: 'show_diagnosis',
    labelKey: 'settings:prescription.toggles.show_diagnosis.label',
    descKey: 'settings:prescription.toggles.show_diagnosis.desc',
    icon: FileText,
    defaultValue: true,
  },
  {
    key: 'show_vitals',
    labelKey: 'settings:prescription.toggles.show_vitals.label',
    descKey: 'settings:prescription.toggles.show_vitals.desc',
    icon: HeartPulse,
    defaultValue: true,
  },
  {
    key: 'show_refraction',
    labelKey: 'settings:prescription.toggles.show_refraction.label',
    descKey: 'settings:prescription.toggles.show_refraction.desc',
    icon: Glasses,
    defaultValue: true,
  },
  {
    key: 'show_borders',
    labelKey: 'settings:prescription.toggles.show_borders.label',
    descKey: 'settings:prescription.toggles.show_borders.desc',
    icon: Square,
    defaultValue: true,
  },
  {
    key: 'show_element_backgrounds',
    labelKey: 'settings:prescription.toggles.show_element_backgrounds.label',
    descKey: 'settings:prescription.toggles.show_element_backgrounds.desc',
    icon: PaintBucket,
    defaultValue: false,
  },
  {
    key: 'show_qr',
    labelKey: 'settings:prescription.toggles.show_qr.label',
    descKey: 'settings:prescription.toggles.show_qr.desc',
    icon: QrCode,
    defaultValue: true,
  },
  {
    key: 'show_rx_code',
    labelKey: 'settings:prescription.toggles.show_rx_code.label',
    descKey: 'settings:prescription.toggles.show_rx_code.desc',
    icon: Sparkles,
    defaultValue: true,
  },
  {
    key: 'laser_contrast_opt',
    labelKey: 'settings:prescription.toggles.laser_contrast_opt.label',
    descKey: 'settings:prescription.toggles.laser_contrast_opt.desc',
    icon: Contrast,
    defaultValue: true,
  },
  {
    key: 'auto_print',
    labelKey: 'settings:prescription.toggles.auto_print.label',
    descKey: 'settings:prescription.toggles.auto_print.desc',
    icon: Printer,
    defaultValue: false,
  },
];
