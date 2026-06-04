const mongoose = require('mongoose');

const addressSchema = {
  houseStreet: String,
  village: String,
  barangay: String,
  city: String,
  province: String,
};

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'denied'],
      default: 'pending',
      index: true,
    },
    personal: {
      surname: { type: String, required: true, trim: true },
      firstName: { type: String, required: true, trim: true },
      middleName: { type: String, trim: true },
      suffix: { type: String, trim: true },
      dateOfBirth: { type: String, required: true },
      sex: { type: String, enum: ['male', 'female'], required: true },
      religion: String,
      civilStatus: {
        type: String,
        enum: ['single', 'married', 'widow'],
        required: true,
      },
      govIdType: String,
      govIdNo: String,
      heightFt: String,
      disabilities: [String],
      disabilityOther: String,
      contactNumbers: { type: String, required: true },
      email: { type: String, required: true, trim: true, lowercase: true },
    },
    presentAddress: addressSchema,
    permanentAddress: addressSchema,
    sameAsPresent: { type: Boolean, default: false },
    parents: {
      fatherName: String,
      motherName: String,
      fatherOccupation: String,
      motherOccupation: String,
      fatherContact: String,
      motherContact: String,
      civilStatus: [String],
      otherInfo: [String],
      unemploymentType: [String],
    },
    employment: {
      status: { type: String, enum: ['employed', 'unemployed'], required: true },
      employedType: String,
      selfEmployedType: String,
      selfEmployedOther: String,
      unemployedMonths: String,
      unemploymentReasons: [String],
      unemploymentOther: String,
      isOfw: { type: Boolean, default: false },
      ofwCountry: String,
      isFormerOfw: { type: Boolean, default: false },
      formerOfwCountry: String,
      formerOfwReturnDate: String,
      is4ps: { type: Boolean, default: false },
      householdId: String,
    },
    jobPreference: {
      workType: { type: String, enum: ['part-time', 'full-time', ''] },
      occupations: [String],
      localLocations: [String],
      overseasCountries: [String],
    },
    languages: [String],
    languageOther: String,
    education: {
      status: [String],
      levels: [
        {
          level: String,
          course: String,
          yearGraduated: String,
          levelReached: String,
          yearLastAttended: String,
          seniorHighStrand: String,
        },
      ],
    },
    training: [
      {
        course: String,
        hours: String,
        institution: String,
        skills: String,
        certificates: String,
      },
    ],
    eligibility: [
      {
        civilService: String,
        dateTaken: String,
        prcLicense: String,
        validUntil: String,
      },
    ],
    workExperience: [
      {
        company: String,
        address: String,
        position: String,
        months: String,
        status: String,
      },
    ],
    otherSkills: String,
    spesGip: {
      availments: [String],
      entries: [{ period: String, idNo: String }],
    },
    certification: {
      agreed: { type: Boolean, default: false },
      signatureName: String,
      date: String,
    },
    adminReview: {
      referredTo: [String],
      referredToOther: String,
      assessorName: String,
      assessorDate: String,
      denialReason: String,
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
  },
  { timestamps: true }
);

registrationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model('JobseekerRegistration', registrationSchema);
