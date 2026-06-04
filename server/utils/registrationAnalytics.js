const EDUCATION_ORDER = [
  'elementary',
  'secondaryNonK12',
  'secondaryK12',
  'tertiary',
  'graduate',
];

const EDUCATION_LABELS = {
  elementary: 'Elementary',
  secondaryNonK12: 'Secondary (Non-K12)',
  secondaryK12: 'Secondary (K-12)',
  tertiary: 'Tertiary',
  graduate: 'Graduate / Post-graduate',
  none: 'Not specified',
};

const UNEMPLOYMENT_LABELS = {
  fresh_grad: 'New entrant / Fresh graduate',
  finished_contract: 'Finished contract',
  resigned: 'Resigned',
  retired: 'Retired',
  laid_off_local: 'Terminated / Laid off (local)',
  laid_off_abroad: 'Terminated / Laid off (abroad)',
  calamity: 'Laid off due to calamity',
  others: 'Others',
};

const AGE_BUCKETS = [
  { key: '15-19', min: 15, max: 19 },
  { key: '20-24', min: 20, max: 24 },
  { key: '25-29', min: 25, max: 29 },
  { key: '30-34', min: 30, max: 34 },
  { key: '35-39', min: 35, max: 39 },
  { key: '40-44', min: 40, max: 44 },
  { key: '45-49', min: 45, max: 49 },
  { key: '50+', min: 50, max: 120 },
];

function buildFilter(query) {
  const filter = {};

  if (query.status && query.status !== 'all') {
    filter.status = query.status;
  }

  if (query.sex && query.sex !== 'all') {
    filter['personal.sex'] = query.sex;
  }

  if (query.employment && query.employment !== 'all') {
    filter['employment.status'] = query.employment;
  }

  if (query.barangay && query.barangay !== 'all') {
    filter.$or = [
      { 'presentAddress.barangay': new RegExp(`^${escapeRegex(query.barangay)}$`, 'i') },
      { 'permanentAddress.barangay': new RegExp(`^${escapeRegex(query.barangay)}$`, 'i') },
    ];
  }

  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) {
      const end = new Date(query.to);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (query.search?.trim()) {
    const re = new RegExp(escapeRegex(query.search.trim()), 'i');
    const searchOr = [
      { 'personal.firstName': re },
      { 'personal.surname': re },
      { 'personal.middleName': re },
      { 'personal.email': re },
      { 'presentAddress.barangay': re },
      { 'presentAddress.city': re },
      { 'permanentAddress.barangay': re },
      { 'permanentAddress.city': re },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  return filter;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function calcAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

function getHighestEducation(reg) {
  const levels = reg.education?.levels || [];
  let highest = null;
  for (const levelKey of EDUCATION_ORDER) {
    const row = levels.find((l) => l.level === levelKey);
    if (row && (row.yearGraduated?.trim() || row.levelReached?.trim())) {
      highest = levelKey;
    }
  }
  return highest || 'none';
}

function countMapToSortedArray(map, labelFn, limit = 10) {
  return [...map.entries()]
    .map(([key, count]) => ({
      name: labelFn ? labelFn(key) : key,
      key,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function increment(map, key, amount = 1) {
  if (!key) return;
  map.set(key, (map.get(key) || 0) + amount);
}

function computeAnalytics(registrations) {
  const monthlyMap = new Map();
  const genderMap = new Map();
  const employmentMap = new Map();
  const educationMap = new Map();
  const occupationMap = new Map();
  const skillsMap = new Map();
  const barangayMap = new Map();
  const ageMap = new Map(AGE_BUCKETS.map((b) => [b.key, 0]));
  const workLocation = { local: 0, overseas: 0, both: 0, neither: 0 };
  const unemploymentMap = new Map();

  for (const reg of registrations) {
    const created = new Date(reg.createdAt);
    const monthKey = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
    increment(monthlyMap, monthKey);

    increment(genderMap, reg.personal?.sex || 'unknown');

    const emp = reg.employment?.status || 'unknown';
    increment(employmentMap, emp);

    const edu = getHighestEducation(reg);
    increment(educationMap, edu);

    (reg.jobPreference?.occupations || []).forEach((occ) => {
      const t = occ?.trim();
      if (t) increment(occupationMap, t);
    });

    (reg.training || []).forEach((t) => {
      const raw = t.skills?.trim();
      if (!raw) return;
      raw.split(/[,;|/]+/).forEach((s) => {
        const skill = s.trim();
        if (skill.length > 1) increment(skillsMap, skill);
      });
    });
    if (reg.otherSkills?.trim()) {
      reg.otherSkills.split(/[,;|/]+/).forEach((s) => {
        const skill = s.trim();
        if (skill.length > 1) increment(skillsMap, skill);
      });
    }

    const barangay =
      reg.presentAddress?.barangay?.trim() ||
      reg.permanentAddress?.barangay?.trim() ||
      'Unspecified';
    increment(barangayMap, barangay);

    const age = calcAge(reg.personal?.dateOfBirth);
    if (age != null) {
      const bucket = AGE_BUCKETS.find((b) => age >= b.min && age <= b.max);
      if (bucket) increment(ageMap, bucket.key);
    }

    const hasLocal = (reg.jobPreference?.localLocations || []).some((l) => l?.trim());
    const hasOverseas = (reg.jobPreference?.overseasCountries || []).some((c) => c?.trim());
    if (hasLocal && hasOverseas) workLocation.both++;
    else if (hasLocal) workLocation.local++;
    else if (hasOverseas) workLocation.overseas++;
    else workLocation.neither++;

    if (reg.employment?.status === 'unemployed') {
      (reg.employment.unemploymentReasons || []).forEach((r) => increment(unemploymentMap, r));
    }
  }

  const monthlyTrend = [...monthlyMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  return {
    summary: {
      total: registrations.length,
      pending: registrations.filter((r) => r.status === 'pending').length,
      approved: registrations.filter((r) => r.status === 'approved').length,
      denied: registrations.filter((r) => r.status === 'denied').length,
    },
    monthlyTrend,
    genderDistribution: countMapToSortedArray(genderMap, (k) =>
      k === 'male' ? 'Male' : k === 'female' ? 'Female' : 'Unknown'
    ),
    employmentStatus: countMapToSortedArray(employmentMap, (k) =>
      k === 'employed' ? 'Employed' : k === 'unemployed' ? 'Unemployed' : 'Unknown'
    ),
    educationalAttainment: countMapToSortedArray(
      educationMap,
      (k) => EDUCATION_LABELS[k] || k,
      15
    ),
    topOccupations: countMapToSortedArray(occupationMap, null, 10),
    topSkills: countMapToSortedArray(skillsMap, null, 10),
    barangayDistribution: countMapToSortedArray(barangayMap, null, 12),
    ageDistribution: AGE_BUCKETS.map((b) => ({
      name: b.key,
      count: ageMap.get(b.key) || 0,
    })),
    workLocations: [
      { name: 'Local only', count: workLocation.local },
      { name: 'Overseas only', count: workLocation.overseas },
      { name: 'Both', count: workLocation.both },
      { name: 'Not specified', count: workLocation.neither },
    ],
    unemploymentReasons: countMapToSortedArray(
      unemploymentMap,
      (k) => UNEMPLOYMENT_LABELS[k] || k,
      12
    ),
  };
}

function extractFilterOptions(registrations) {
  const barangays = new Set();
  for (const reg of registrations) {
    const b1 = reg.presentAddress?.barangay?.trim();
    const b2 = reg.permanentAddress?.barangay?.trim();
    if (b1) barangays.add(b1);
    if (b2) barangays.add(b2);
  }
  return {
    barangays: [...barangays].sort((a, b) => a.localeCompare(b)),
  };
}

module.exports = {
  buildFilter,
  computeAnalytics,
  extractFilterOptions,
};
