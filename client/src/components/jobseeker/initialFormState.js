export const EDUCATION_LEVELS = [
  { key: 'elementary', label: 'Elementary' },
  { key: 'secondaryNonK12', label: 'Secondary (Non-K12)' },
  { key: 'secondaryK12', label: 'Secondary (K-12)' },
  { key: 'tertiary', label: 'Tertiary' },
  { key: 'graduate', label: 'Graduate Studies / Post-graduate' },
];

export const emptyAddress = () => ({
  houseStreet: '',
  village: '',
  barangay: '',
  city: '',
  province: '',
});

export const emptyTraining = () => ({
  course: '',
  hours: '',
  institution: '',
  skills: '',
  certificates: '',
});

export const emptyEligibility = () => ({
  civilService: '',
  dateTaken: '',
  prcLicense: '',
  validUntil: '',
});

export const emptyWork = () => ({
  company: '',
  address: '',
  position: '',
  months: '',
  status: '',
});

export function createInitialFormState(userEmail = '') {
  return {
    personal: {
      surname: '',
      firstName: '',
      middleName: '',
      suffix: '',
      dateOfBirth: '',
      sex: '',
      religion: '',
      civilStatus: '',
      govIdType: '',
      govIdNo: '',
      heightFt: '',
      disabilities: [],
      disabilityOther: '',
      contactNumbers: '',
      email: userEmail,
    },
    presentAddress: emptyAddress(),
    permanentAddress: emptyAddress(),
    sameAsPresent: false,
    parents: {
      fatherName: '',
      motherName: '',
      fatherOccupation: '',
      motherOccupation: '',
      fatherContact: '',
      motherContact: '',
      civilStatus: [],
      otherInfo: [],
      unemploymentType: [],
    },
    employment: {
      status: '',
      employedType: '',
      selfEmployedType: '',
      selfEmployedOther: '',
      unemployedMonths: '',
      unemploymentReasons: [],
      unemploymentOther: '',
      isOfw: false,
      ofwCountry: '',
      isFormerOfw: false,
      formerOfwCountry: '',
      formerOfwReturnDate: '',
      is4ps: false,
      householdId: '',
    },
    jobPreference: {
      workType: '',
      occupations: ['', '', ''],
      localLocations: ['', '', ''],
      overseasCountries: ['', '', ''],
    },
    languages: [],
    languageOther: '',
    education: {
      status: [],
      levels: EDUCATION_LEVELS.map((l) => ({
        level: l.key,
        course: '',
        yearGraduated: '',
        levelReached: '',
        yearLastAttended: '',
        seniorHighStrand: '',
      })),
    },
    training: [emptyTraining(), emptyTraining(), emptyTraining()],
    eligibility: [emptyEligibility(), emptyEligibility()],
    workExperience: [emptyWork(), emptyWork(), emptyWork()],
    otherSkills: '',
    spesGip: {
      availments: [],
      entries: [
        { period: '', idNo: '' },
        { period: '', idNo: '' },
        { period: '', idNo: '' },
        { period: '', idNo: '' },
      ],
    },
    certification: {
      agreed: false,
      signatureName: '',
      date: new Date().toISOString().slice(0, 10),
    },
  };
}

export const FORM_STEPS = [
  { id: 'personal', title: 'Personal info', short: 'Personal' },
  { id: 'address', title: 'Address & parents', short: 'Address' },
  { id: 'employment', title: 'Employment status', short: 'Employment' },
  { id: 'preferences', title: 'Job preferences', short: 'Preferences' },
  { id: 'education', title: 'Education', short: 'Education' },
  { id: 'experience', title: 'Training & work', short: 'Experience' },
  { id: 'review', title: 'Review & submit', short: 'Review' },
];
