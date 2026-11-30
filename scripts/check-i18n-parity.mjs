import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LOCALES_DIR = path.resolve(__dirname, '../src/i18n/locales');

function getAllKeys(obj, prefix = '') {
  let keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys = keys.concat(getAllKeys(value, fullKey));
    } else {
      keys.push({ key: fullKey, value });
    }
  }
  return keys;
}

function extractPlaceholders(str) {
  if (typeof str !== 'string') return [];
  const matches = str.match(/\{\{([^}]+)\}\}/g) || [];
  return matches.map((m) => m.replace(/[{}]/g, '').trim()).sort();
}

function checkParity() {
  console.log('🔍 Checking i18n parity between ar and en...');
  let hasErrors = false;

  const arDir = path.join(LOCALES_DIR, 'ar');
  const enDir = path.join(LOCALES_DIR, 'en');

  if (!fs.existsSync(arDir) || !fs.existsSync(enDir)) {
    console.error('❌ Missing ar or en locale directories!');
    process.exit(1);
  }

  const arFiles = fs.readdirSync(arDir).filter((f) => f.endsWith('.json'));
  const enFiles = fs.readdirSync(enDir).filter((f) => f.endsWith('.json'));

  // 1. File Parity Check
  const allFiles = Array.from(new Set([...arFiles, ...enFiles]));
  for (const file of allFiles) {
    if (!arFiles.includes(file)) {
      console.error(`❌ File ${file} missing in locales/ar/`);
      hasErrors = true;
    }
    if (!enFiles.includes(file)) {
      console.error(`❌ File ${file} missing in locales/en/`);
      hasErrors = true;
    }
  }

  // 2. Deep Key & Placeholder Parity Check
  for (const file of allFiles) {
    if (!arFiles.includes(file) || !enFiles.includes(file)) continue;

    const arContent = JSON.parse(fs.readFileSync(path.join(arDir, file), 'utf-8'));
    const enContent = JSON.parse(fs.readFileSync(path.join(enDir, file), 'utf-8'));

    const arEntries = getAllKeys(arContent);
    const enEntries = getAllKeys(enContent);

    const arMap = new Map(arEntries.map((e) => [e.key, e.value]));
    const enMap = new Map(enEntries.map((e) => [e.key, e.value]));

    // Check keys in AR missing from EN
    for (const [key, arVal] of arMap.entries()) {
      if (!enMap.has(key)) {
        console.error(`❌ [${file}] Key "${key}" present in "ar" but missing in "en"`);
        hasErrors = true;
      } else {
        const enVal = enMap.get(key);
        // Non-empty check
        if (typeof arVal === 'string' && arVal.trim() === '') {
          console.error(`⚠️ [${file}] Key "${key}" in "ar" has an empty value`);
          hasErrors = true;
        }
        if (typeof enVal === 'string' && enVal.trim() === '') {
          console.error(`⚠️ [${file}] Key "${key}" in "en" has an empty value`);
          hasErrors = true;
        }

        // Placeholders check
        const arPlaceholders = extractPlaceholders(arVal);
        const enPlaceholders = extractPlaceholders(enVal);
        if (arPlaceholders.join(',') !== enPlaceholders.join(',')) {
          console.error(
            `❌ [${file}] Placeholder mismatch for key "${key}":\n   ar: [${arPlaceholders.join(
              ', '
            )}]\n   en: [${enPlaceholders.join(', ')}]`
          );
          hasErrors = true;
        }
      }
    }

    // Check keys in EN missing from AR
    for (const [key] of enMap.entries()) {
      if (!arMap.has(key)) {
        console.error(`❌ [${file}] Key "${key}" present in "en" but missing in "ar"`);
        hasErrors = true;
      }
    }
  }

  if (hasErrors) {
    console.error('\n❌ i18n parity check FAILED! Please fix the errors listed above.\n');
    process.exit(1);
  } else {
    console.log(`\n✅ 100% i18n parity confirmed across ${allFiles.length} namespaces with matching placeholders!\n`);
  }
}

checkParity();
