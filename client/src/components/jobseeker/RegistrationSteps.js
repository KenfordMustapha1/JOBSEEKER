import React from 'react';
import {
  Field,
  TextInput,
  TextArea,
  CheckboxGroup,
  RadioGroup,
  AddressFields,
} from './FormFields';
import { EDUCATION_LEVELS } from './initialFormState';

export function StepPersonal({ form, setForm }) {
  const p = form.personal;
  const setP = (key, val) => setForm((f) => ({ ...f, personal: { ...f.personal, [key]: val } }));

  return (
    <div className="form-step-content">
      <p className="step-intro">
        Section I — Personal information. Fields marked with <span className="required-mark">*</span>{' '}
        are required.
      </p>
      <div className="form-grid-2">
        <Field label="Surname" required>
          <TextInput value={p.surname} onChange={(v) => setP('surname', v)} />
        </Field>
        <Field label="First name" required>
          <TextInput value={p.firstName} onChange={(v) => setP('firstName', v)} />
        </Field>
        <Field label="Middle name">
          <TextInput value={p.middleName} onChange={(v) => setP('middleName', v)} />
        </Field>
        <Field label="Suffix (Jr., III, etc.)">
          <TextInput value={p.suffix} onChange={(v) => setP('suffix', v)} />
        </Field>
        <Field label="Date of birth" required hint="mm/dd/yyyy">
          <TextInput type="date" value={p.dateOfBirth} onChange={(v) => setP('dateOfBirth', v)} />
        </Field>
        <Field label="Sex" required>
          <RadioGroup
            name="sex"
            inline
            value={p.sex}
            onChange={(v) => setP('sex', v)}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
        </Field>
        <Field label="Religion">
          <TextInput value={p.religion} onChange={(v) => setP('religion', v)} />
        </Field>
        <Field label="Civil status" required>
          <RadioGroup
            name="civilStatus"
            value={p.civilStatus}
            onChange={(v) => setP('civilStatus', v)}
            options={[
              { value: 'single', label: 'Single' },
              { value: 'married', label: 'Married' },
              { value: 'widow', label: 'Widow/er' },
            ]}
          />
        </Field>
        <Field label="Type of government ID">
          <TextInput value={p.govIdType} onChange={(v) => setP('govIdType', v)} />
        </Field>
        <Field label="ID number">
          <TextInput value={p.govIdNo} onChange={(v) => setP('govIdNo', v)} />
        </Field>
        <Field label="Height (ft.)">
          <TextInput value={p.heightFt} onChange={(v) => setP('heightFt', v)} />
        </Field>
        <Field label="Contact number(s)" required>
          <TextInput value={p.contactNumbers} onChange={(v) => setP('contactNumbers', v)} />
        </Field>
        <Field label="E-mail" required className="span-2">
          <TextInput type="email" value={p.email} onChange={(v) => setP('email', v)} />
        </Field>
      </div>
      <Field label="Disability (check all that apply)">
        <CheckboxGroup
          value={p.disabilities}
          onChange={(v) => setP('disabilities', v)}
          options={[
            { value: 'visual', label: 'Visual' },
            { value: 'hearing', label: 'Hearing' },
            { value: 'speech', label: 'Speech' },
            { value: 'physical', label: 'Physical' },
            { value: 'mental', label: 'Mental' },
            { value: 'others', label: 'Others' },
          ]}
        />
        {p.disabilities.includes('others') && (
          <TextInput
            placeholder="Specify other disability"
            value={p.disabilityOther}
            onChange={(v) => setP('disabilityOther', v)}
          />
        )}
      </Field>
    </div>
  );
}

export function StepAddress({ form, setForm }) {
  const setParents = (key, val) =>
    setForm((f) => ({ ...f, parents: { ...f.parents, [key]: val } }));

  const copyPresentToPermanent = (checked) => {
    setForm((f) => ({
      ...f,
      sameAsPresent: checked,
      permanentAddress: checked ? { ...f.presentAddress } : f.permanentAddress,
    }));
  };

  return (
    <div className="form-step-content">
      <AddressFields
        title="Present address *"
        address={form.presentAddress}
        onChange={(addr) => setForm((f) => ({ ...f, presentAddress: addr }))}
      />
      <label className="same-address-check">
        <input
          type="checkbox"
          checked={form.sameAsPresent}
          onChange={(e) => copyPresentToPermanent(e.target.checked)}
        />
        Permanent address is the same as present address
      </label>
      {!form.sameAsPresent && (
        <AddressFields
          title="Permanent address *"
          address={form.permanentAddress}
          onChange={(addr) => setForm((f) => ({ ...f, permanentAddress: addr }))}
        />
      )}
      <fieldset className="form-section">
        <legend>Parents&apos; information</legend>
        <div className="form-grid-2">
          <Field label="Father's name">
            <TextInput
              value={form.parents.fatherName}
              onChange={(v) => setParents('fatherName', v)}
            />
          </Field>
          <Field label="Mother's name">
            <TextInput
              value={form.parents.motherName}
              onChange={(v) => setParents('motherName', v)}
            />
          </Field>
          <Field label="Father's occupation">
            <TextInput
              value={form.parents.fatherOccupation}
              onChange={(v) => setParents('fatherOccupation', v)}
            />
          </Field>
          <Field label="Mother's occupation">
            <TextInput
              value={form.parents.motherOccupation}
              onChange={(v) => setParents('motherOccupation', v)}
            />
          </Field>
          <Field label="Father's contact">
            <TextInput
              value={form.parents.fatherContact}
              onChange={(v) => setParents('fatherContact', v)}
            />
          </Field>
          <Field label="Mother's contact">
            <TextInput
              value={form.parents.motherContact}
              onChange={(v) => setParents('motherContact', v)}
            />
          </Field>
        </div>
        <Field label="Parent(s) civil status">
          <CheckboxGroup
            value={form.parents.civilStatus}
            onChange={(v) => setParents('civilStatus', v)}
            options={[
              { value: 'living_together', label: 'Living together' },
              { value: 'solo_parent', label: 'Solo parent' },
              { value: 'separated', label: 'Separated' },
            ]}
          />
        </Field>
        <Field label="Parent(s) other info">
          <CheckboxGroup
            columns={3}
            value={form.parents.otherInfo}
            onChange={(v) => setParents('otherInfo', v)}
            options={[
              { value: 'pwd', label: 'PWD' },
              { value: 'senior', label: 'Senior citizen' },
              { value: 'sugar_worker', label: 'Sugar plantation worker' },
              { value: 'indigent', label: 'Indigent' },
              { value: '4ps', label: "4P's beneficiary" },
              { value: 'armed_conflict', label: 'Victim of armed conflict' },
            ]}
          />
        </Field>
      </fieldset>
    </div>
  );
}

export function StepEmployment({ form, setForm }) {
  const e = form.employment;
  const setE = (key, val) =>
    setForm((f) => ({ ...f, employment: { ...f.employment, [key]: val } }));

  return (
    <div className="form-step-content">
      <p className="step-intro">Section I (continued) — Employment status / type *</p>
      <Field label="Current status" required>
        <RadioGroup
          name="empStatus"
          value={e.status}
          onChange={(v) => setE('status', v)}
          options={[
            { value: 'employed', label: 'Employed' },
            { value: 'unemployed', label: 'Unemployed' },
          ]}
        />
      </Field>

      {e.status === 'employed' && (
        <>
          <Field label="Employment type">
            <RadioGroup
              name="employedType"
              value={e.employedType}
              onChange={(v) => setE('employedType', v)}
              options={[
                { value: 'wage', label: 'Wage employed' },
                { value: 'self', label: 'Self-employed' },
              ]}
            />
          </Field>
          {e.employedType === 'self' && (
            <Field label="Self-employed category">
              <RadioGroup
                name="selfType"
                value={e.selfEmployedType}
                onChange={(v) => setE('selfEmployedType', v)}
                options={[
                  { value: 'fisherman', label: 'Fisherman / Fisherfolk' },
                  { value: 'vendor', label: 'Vendor / Retailer' },
                  { value: 'home', label: 'Home-based worker' },
                  { value: 'transport', label: 'Transport' },
                  { value: 'domestic', label: 'Domestic worker' },
                  { value: 'freelancer', label: 'Freelancer' },
                  { value: 'artisan', label: 'Artisan / Craft worker' },
                  { value: 'others', label: 'Others' },
                ]}
              />
              {e.selfEmployedType === 'others' && (
                <TextInput
                  placeholder="Specify"
                  value={e.selfEmployedOther}
                  onChange={(v) => setE('selfEmployedOther', v)}
                />
              )}
            </Field>
          )}
        </>
      )}

      {e.status === 'unemployed' && (
        <>
          <Field label="How long looking for work? (months)">
            <TextInput
              value={e.unemployedMonths}
              onChange={(v) => setE('unemployedMonths', v)}
            />
          </Field>
          <Field label="Reason for unemployment">
            <CheckboxGroup
              columns={1}
              value={e.unemploymentReasons}
              onChange={(v) => setE('unemploymentReasons', v)}
              options={[
                { value: 'fresh_grad', label: 'New entrant / Fresh graduate' },
                { value: 'finished_contract', label: 'Finished contract' },
                { value: 'resigned', label: 'Resigned' },
                { value: 'retired', label: 'Retired' },
                { value: 'laid_off_local', label: 'Terminated / Laid off (local)' },
                { value: 'laid_off_abroad', label: 'Terminated / Laid off (abroad)' },
                { value: 'calamity', label: 'Laid off due to calamity' },
                { value: 'others', label: 'Others' },
              ]}
            />
          </Field>
        </>
      )}

      <div className="form-grid-2">
        <Field label="Are you an OFW?">
          <RadioGroup
            inline
            name="isOfw"
            value={e.isOfw ? 'yes' : 'no'}
            onChange={(v) => setE('isOfw', v === 'yes')}
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
          />
          {e.isOfw && (
            <TextInput
              placeholder="Country"
              value={e.ofwCountry}
              onChange={(v) => setE('ofwCountry', v)}
            />
          )}
        </Field>
        <Field label="Are you a former OFW?">
          <RadioGroup
            inline
            name="isFormerOfw"
            value={e.isFormerOfw ? 'yes' : 'no'}
            onChange={(v) => setE('isFormerOfw', v === 'yes')}
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
          />
          {e.isFormerOfw && (
            <>
              <TextInput
                placeholder="Latest country of deployment"
                value={e.formerOfwCountry}
                onChange={(v) => setE('formerOfwCountry', v)}
              />
              <TextInput
                type="month"
                value={e.formerOfwReturnDate}
                onChange={(v) => setE('formerOfwReturnDate', v)}
              />
            </>
          )}
        </Field>
        <Field label="Are you a 4Ps beneficiary?">
          <RadioGroup
            inline
            name="is4ps"
            value={e.is4ps ? 'yes' : 'no'}
            onChange={(v) => setE('is4ps', v === 'yes')}
            options={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
          />
          {e.is4ps && (
            <TextInput
              placeholder="Household ID No."
              value={e.householdId}
              onChange={(v) => setE('householdId', v)}
            />
          )}
        </Field>
      </div>
    </div>
  );
}

export function StepPreferences({ form, setForm }) {
  const jp = form.jobPreference;
  const setJp = (key, val) =>
    setForm((f) => ({ ...f, jobPreference: { ...f.jobPreference, [key]: val } }));

  const updateList = (key, index, val) => {
    const list = [...jp[key]];
    list[index] = val;
    setJp(key, list);
  };

  return (
    <div className="form-step-content">
      <p className="step-intro">Section II — Job preference & Section III — Languages</p>
      <Field label="Preferred work schedule">
        <RadioGroup
          inline
          name="workType"
          value={jp.workType}
          onChange={(v) => setJp('workType', v)}
          options={[
            { value: 'part-time', label: 'Part-time' },
            { value: 'full-time', label: 'Full-time' },
          ]}
        />
      </Field>
      <Field label="Preferred occupations (up to 3)">
        {[0, 1, 2].map((i) => (
          <TextInput
            key={i}
            placeholder={`Occupation ${i + 1}`}
            value={jp.occupations[i]}
            onChange={(v) => updateList('occupations', i, v)}
          />
        ))}
      </Field>
      <Field label="Preferred local locations (city/municipality)">
        {[0, 1, 2].map((i) => (
          <TextInput
            key={i}
            placeholder={`Location ${i + 1}`}
            value={jp.localLocations[i]}
            onChange={(v) => updateList('localLocations', i, v)}
          />
        ))}
      </Field>
      <Field label="Preferred overseas countries">
        {[0, 1, 2].map((i) => (
          <TextInput
            key={i}
            placeholder={`Country ${i + 1}`}
            value={jp.overseasCountries[i]}
            onChange={(v) => updateList('overseasCountries', i, v)}
          />
        ))}
      </Field>
      <Field label="Language / dialect proficiency">
        <CheckboxGroup
          value={form.languages}
          onChange={(v) => setForm((f) => ({ ...f, languages: v }))}
          options={[
            { value: 'filipino', label: 'Filipino' },
            { value: 'english', label: 'English' },
            { value: 'mandarin', label: 'Mandarin' },
            { value: 'others', label: 'Others' },
          ]}
        />
        {form.languages.includes('others') && (
          <TextInput
            placeholder="Specify other language"
            value={form.languageOther}
            onChange={(v) => setForm((f) => ({ ...f, languageOther: v }))}
          />
        )}
      </Field>
    </div>
  );
}

export function StepEducation({ form, setForm }) {
  const setLevel = (index, key, val) => {
    setForm((f) => {
      const levels = [...f.education.levels];
      levels[index] = { ...levels[index], [key]: val };
      return { ...f, education: { ...f.education, levels } };
    });
  };

  return (
    <div className="form-step-content">
      <p className="step-intro">Section IV — Educational background</p>
      <Field label="Education status">
        <CheckboxGroup
          value={form.education.status}
          onChange={(v) =>
            setForm((f) => ({ ...f, education: { ...f.education, status: v } }))
          }
          options={[
            { value: 'student', label: 'Student' },
            { value: 'als', label: 'ALS student' },
            { value: 'osy', label: 'Out-of-school (OSY)' },
          ]}
        />
      </Field>
      <div className="edu-table">
        <div className="edu-table-head">
          <span>Level</span>
          <span>Course</span>
          <span>Year graduated</span>
          <span>Level reached (if undergrad)</span>
          <span>Year last attended</span>
        </div>
        {EDUCATION_LEVELS.map((lvl, i) => {
          const row = form.education.levels[i];
          return (
            <div key={lvl.key} className="edu-table-row">
              <span className="edu-level-label">{lvl.label}</span>
              <TextInput value={row.course} onChange={(v) => setLevel(i, 'course', v)} />
              <TextInput
                value={row.yearGraduated}
                onChange={(v) => setLevel(i, 'yearGraduated', v)}
              />
              <TextInput
                value={row.levelReached}
                onChange={(v) => setLevel(i, 'levelReached', v)}
              />
              <TextInput
                value={row.yearLastAttended}
                onChange={(v) => setLevel(i, 'yearLastAttended', v)}
              />
              {lvl.key === 'secondaryK12' && (
                <div className="edu-strand span-all">
                  <label>Senior high strand</label>
                  <TextInput
                    value={row.seniorHighStrand}
                    onChange={(v) => setLevel(i, 'seniorHighStrand', v)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function StepExperience({ form, setForm }) {
  const updateArray = (key, index, field, val) => {
    setForm((f) => {
      const arr = [...f[key]];
      arr[index] = { ...arr[index], [field]: val };
      return { ...f, [key]: arr };
    });
  };

  return (
    <div className="form-step-content">
      <p className="step-intro">
        Sections V–IX — Training, eligibility, work experience, other skills, SPES/GIP
      </p>

      <fieldset className="form-section">
        <legend>Technical / vocational training</legend>
        {form.training.map((row, i) => (
          <div key={i} className="repeat-block">
            <h4>Training {i + 1}</h4>
            <div className="form-grid-2">
              <Field label="Course">
                <TextInput
                  value={row.course}
                  onChange={(v) => updateArray('training', i, 'course', v)}
                />
              </Field>
              <Field label="Hours">
                <TextInput
                  value={row.hours}
                  onChange={(v) => updateArray('training', i, 'hours', v)}
                />
              </Field>
              <Field label="Institution">
                <TextInput
                  value={row.institution}
                  onChange={(v) => updateArray('training', i, 'institution', v)}
                />
              </Field>
              <Field label="Skills acquired">
                <TextInput
                  value={row.skills}
                  onChange={(v) => updateArray('training', i, 'skills', v)}
                />
              </Field>
              <Field label="Certificates" className="span-2">
                <TextInput
                  value={row.certificates}
                  onChange={(v) => updateArray('training', i, 'certificates', v)}
                />
              </Field>
            </div>
          </div>
        ))}
      </fieldset>

      <fieldset className="form-section">
        <legend>Eligibility / professional license</legend>
        {form.eligibility.map((row, i) => (
          <div key={i} className="repeat-block">
            <div className="form-grid-2">
              <Field label="Civil service eligibility">
                <TextInput
                  value={row.civilService}
                  onChange={(v) => updateArray('eligibility', i, 'civilService', v)}
                />
              </Field>
              <Field label="Date taken">
                <TextInput
                  type="date"
                  value={row.dateTaken}
                  onChange={(v) => updateArray('eligibility', i, 'dateTaken', v)}
                />
              </Field>
              <Field label="PRC license">
                <TextInput
                  value={row.prcLicense}
                  onChange={(v) => updateArray('eligibility', i, 'prcLicense', v)}
                />
              </Field>
              <Field label="Valid until">
                <TextInput
                  type="date"
                  value={row.validUntil}
                  onChange={(v) => updateArray('eligibility', i, 'validUntil', v)}
                />
              </Field>
            </div>
          </div>
        ))}
      </fieldset>

      <fieldset className="form-section">
        <legend>Work experience (most recent first)</legend>
        {form.workExperience.map((row, i) => (
          <div key={i} className="repeat-block">
            <h4>Experience {i + 1}</h4>
            <div className="form-grid-2">
              <Field label="Company">
                <TextInput
                  value={row.company}
                  onChange={(v) => updateArray('workExperience', i, 'company', v)}
                />
              </Field>
              <Field label="City / municipality">
                <TextInput
                  value={row.address}
                  onChange={(v) => updateArray('workExperience', i, 'address', v)}
                />
              </Field>
              <Field label="Position">
                <TextInput
                  value={row.position}
                  onChange={(v) => updateArray('workExperience', i, 'position', v)}
                />
              </Field>
              <Field label="Months">
                <TextInput
                  value={row.months}
                  onChange={(v) => updateArray('workExperience', i, 'months', v)}
                />
              </Field>
              <Field label="Status" className="span-2">
                <TextInput
                  placeholder="Permanent, contractual, part-time, etc."
                  value={row.status}
                  onChange={(v) => updateArray('workExperience', i, 'status', v)}
                />
              </Field>
            </div>
          </div>
        ))}
      </fieldset>

      <Field label="Other skills (without certificate)">
        <TextArea
          value={form.otherSkills}
          onChange={(v) => setForm((f) => ({ ...f, otherSkills: v }))}
        />
      </Field>

      <fieldset className="form-section">
        <legend>SPES / GIP engagement history</legend>
        <CheckboxGroup
          value={form.spesGip.availments}
          onChange={(v) =>
            setForm((f) => ({
              ...f,
              spesGip: { ...f.spesGip, availments: v },
            }))
          }
          options={[
            { value: '1st', label: '1st availment' },
            { value: '2nd', label: '2nd availment' },
            { value: '3rd', label: '3rd availment' },
            { value: '4th', label: '4th availment' },
          ]}
        />
        {form.spesGip.entries.map((entry, i) => (
          <div key={i} className="form-grid-2">
            <Field label={`Period (${i + 1})`} hint="mmyyyy">
              <TextInput
                value={entry.period}
                onChange={(v) => {
                  setForm((f) => {
                    const entries = [...f.spesGip.entries];
                    entries[i] = { ...entries[i], period: v };
                    return { ...f, spesGip: { ...f.spesGip, entries } };
                  });
                }}
              />
            </Field>
            <Field label="SPES/GIP ID No.">
              <TextInput
                value={entry.idNo}
                onChange={(v) => {
                  setForm((f) => {
                    const entries = [...f.spesGip.entries];
                    entries[i] = { ...entries[i], idNo: v };
                    return { ...f, spesGip: { ...f.spesGip, entries } };
                  });
                }}
              />
            </Field>
          </div>
        ))}
      </fieldset>
    </div>
  );
}

export function StepReview({ form, setForm }) {
  const c = form.certification;
  const fullName = [form.personal.firstName, form.personal.middleName, form.personal.surname, form.personal.suffix]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="form-step-content">
      <p className="step-intro">Review your information before submitting to DOLE/PESO.</p>
      <div className="review-summary">
        <div>
          <strong>Name</strong>
          <p>{fullName || '—'}</p>
        </div>
        <div>
          <strong>Email</strong>
          <p>{form.personal.email}</p>
        </div>
        <div>
          <strong>Employment</strong>
          <p>{form.employment.status || '—'}</p>
        </div>
        <div>
          <strong>Preferred work</strong>
          <p>{form.jobPreference.workType || '—'}</p>
        </div>
      </div>

      <div className="certification-box">
        <p>
          I hereby certify that the information given above is true and correct. I authorize the
          Department of Labor and Employment to use my information in the PESO Employment
          Information System in accordance with R.A. No. 10173 (Data Privacy Act of 2012).
        </p>
        <label className="cert-check">
          <input
            type="checkbox"
            checked={c.agreed}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                certification: { ...f.certification, agreed: e.target.checked },
              }))
            }
          />
          <span>I agree to the certification above *</span>
        </label>
        <div className="form-grid-2">
          <Field label="Signature (printed name)" required>
            <TextInput
              value={c.signatureName}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  certification: { ...f.certification, signatureName: v },
                }))
              }
            />
          </Field>
          <Field label="Date">
            <TextInput
              type="date"
              value={c.date}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  certification: { ...f.certification, date: v },
                }))
              }
            />
          </Field>
        </div>
      </div>
    </div>
  );
}

export const STEP_COMPONENTS = [
  StepPersonal,
  StepAddress,
  StepEmployment,
  StepPreferences,
  StepEducation,
  StepExperience,
  StepReview,
];