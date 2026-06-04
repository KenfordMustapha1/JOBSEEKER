const {
  buildFilter,
  computeAnalytics,
  extractFilterOptions,
} = require('./registrationAnalytics');

function calcAge(dateOfBirth) {
  if (!dateOfBirth) return '';
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

function fullName(reg) {
  const p = reg.personal || {};
  return [p.firstName, p.middleName, p.surname, p.suffix].filter(Boolean).join(' ');
}

function flattenApplicant(reg) {
  const p = reg.personal || {};
  const occ = (reg.jobPreference?.occupations || []).filter(Boolean).join('; ');
  const local = (reg.jobPreference?.localLocations || []).filter(Boolean).join('; ');
  const overseas = (reg.jobPreference?.overseasCountries || []).filter(Boolean).join('; ');

  return {
    id: reg._id?.toString(),
    fullName: fullName(reg),
    surname: p.surname || '',
    firstName: p.firstName || '',
    email: p.email || '',
    contact: p.contactNumbers || '',
    sex: p.sex || '',
    age: calcAge(p.dateOfBirth),
    dateOfBirth: p.dateOfBirth || '',
    civilStatus: p.civilStatus || '',
    barangay:
      reg.presentAddress?.barangay?.trim() ||
      reg.permanentAddress?.barangay?.trim() ||
      '',
    city:
      reg.presentAddress?.city?.trim() || reg.permanentAddress?.city?.trim() || '',
    province:
      reg.presentAddress?.province?.trim() ||
      reg.permanentAddress?.province?.trim() ||
      '',
    employmentStatus: reg.employment?.status || '',
    applicationStatus: reg.status || '',
    submittedAt: reg.createdAt ? new Date(reg.createdAt).toISOString().slice(0, 10) : '',
    preferredOccupations: occ,
    localLocations: local,
    overseasCountries: overseas,
    workType: reg.jobPreference?.workType || '',
    otherSkills: reg.otherSkills || '',
  };
}

function tableSection(title, headers, rows) {
  return { title, headers, rows };
}

function analyticsToRows(items, labelKey = 'name') {
  return (items || []).map((i) => [i[labelKey] ?? i.name ?? '', String(i.count)]);
}

function buildSummaryReport(analytics, filters) {
  const s = analytics.summary;
  return {
    sections: [
      tableSection('Application status overview', ['Metric', 'Count'], [
        ['Total applications', String(s.total)],
        ['Pending', String(s.pending)],
        ['Approved', String(s.approved)],
        ['Denied', String(s.denied)],
      ]),
      tableSection('Gender distribution', ['Gender', 'Count'], analyticsToRows(analytics.genderDistribution)),
      tableSection('Employment status', ['Status', 'Count'], analyticsToRows(analytics.employmentStatus)),
      tableSection('Monthly registration trend', ['Month', 'Registrations'], analyticsToRows(analytics.monthlyTrend, 'month')),
    ],
    filters,
  };
}

function buildDemographicsReport(analytics) {
  return {
    sections: [
      tableSection('Gender distribution', ['Gender', 'Count'], analyticsToRows(analytics.genderDistribution)),
      tableSection('Age distribution', ['Age group', 'Count'], analyticsToRows(analytics.ageDistribution)),
      tableSection('Barangay distribution', ['Barangay', 'Count'], analyticsToRows(analytics.barangayDistribution)),
    ],
  };
}

function buildEmploymentReport(analytics) {
  return {
    sections: [
      tableSection('Employment status', ['Status', 'Count'], analyticsToRows(analytics.employmentStatus)),
      tableSection(
        'Unemployment reasons',
        ['Reason', 'Count'],
        analyticsToRows(analytics.unemploymentReasons)
      ),
      tableSection(
        'Preferred work locations',
        ['Category', 'Count'],
        analyticsToRows(analytics.workLocations)
      ),
    ],
  };
}

function buildEducationSkillsReport(analytics) {
  return {
    sections: [
      tableSection(
        'Educational attainment',
        ['Level', 'Count'],
        analyticsToRows(analytics.educationalAttainment)
      ),
      tableSection(
        'Top preferred occupations',
        ['Occupation', 'Count'],
        analyticsToRows(analytics.topOccupations)
      ),
      tableSection('Top skills', ['Skill', 'Count'], analyticsToRows(analytics.topSkills)),
    ],
  };
}

const APPLICANT_COLUMNS = {
  fullName: { header: 'Full name', key: 'fullName' },
  email: { header: 'Email', key: 'email' },
  contact: { header: 'Contact', key: 'contact' },
  sex: { header: 'Sex', key: 'sex' },
  age: { header: 'Age', key: 'age' },
  barangay: { header: 'Barangay', key: 'barangay' },
  city: { header: 'City', key: 'city' },
  employmentStatus: { header: 'Employment', key: 'employmentStatus' },
  applicationStatus: { header: 'Application status', key: 'applicationStatus' },
  submittedAt: { header: 'Date submitted', key: 'submittedAt' },
  preferredOccupations: { header: 'Preferred occupations', key: 'preferredOccupations' },
  localLocations: { header: 'Local locations', key: 'localLocations' },
  overseasCountries: { header: 'Overseas countries', key: 'overseasCountries' },
};

function buildApplicantListReport(registrations, columns) {
  const selected =
    columns?.length > 0
      ? columns.filter((c) => APPLICANT_COLUMNS[c])
      : Object.keys(APPLICANT_COLUMNS);

  const headers = selected.map((c) => APPLICANT_COLUMNS[c].header);
  const records = registrations.map(flattenApplicant);
  const rows = records.map((rec) => selected.map((c) => rec[APPLICANT_COLUMNS[c].key] ?? ''));

  return {
    sections: [tableSection('Applicant listing', headers, rows)],
    records,
    columns: selected,
    columnDefs: selected.map((c) => ({ id: c, ...APPLICANT_COLUMNS[c] })),
  };
}

function buildReport(query, registrations, filterOptions) {
  const reportType = query.reportType || 'summary';
  const analytics = computeAnalytics(registrations);
  const filters = {
    reportType,
    status: query.status || 'all',
    sex: query.sex || 'all',
    employment: query.employment || 'all',
    barangay: query.barangay || 'all',
    from: query.from || '',
    to: query.to || '',
    search: query.search || '',
  };

  let payload = { sections: [], records: [], columns: [] };

  switch (reportType) {
    case 'applicant_list':
      payload = buildApplicantListReport(
        registrations,
        query.columns ? query.columns.split(',').map((s) => s.trim()) : null
      );
      break;
    case 'demographics':
      payload = buildDemographicsReport(analytics);
      break;
    case 'employment':
      payload = buildEmploymentReport(analytics);
      break;
    case 'education_skills':
      payload = buildEducationSkillsReport(analytics);
      break;
    case 'summary':
    default:
      payload = buildSummaryReport(analytics, filters);
      break;
  }

  return {
    reportType,
    title: reportTitle(reportType),
    generatedAt: new Date().toISOString(),
    filters,
    filterOptions,
    matchCount: registrations.length,
    summary: analytics.summary,
    ...payload,
    availableColumns: Object.entries(APPLICANT_COLUMNS).map(([id, def]) => ({
      id,
      header: def.header,
    })),
  };
}

function reportTitle(type) {
  const titles = {
    summary: 'Jobseeker Registration Summary Report',
    applicant_list: 'Applicant Listing Report',
    demographics: 'Demographics Report',
    employment: 'Employment & Unemployment Report',
    education_skills: 'Education & Skills Report',
  };
  return titles[type] || 'Registration Report';
}

module.exports = {
  buildReport,
  flattenApplicant,
  APPLICANT_COLUMNS,
};
