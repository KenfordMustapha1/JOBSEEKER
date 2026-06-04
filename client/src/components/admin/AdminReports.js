import React, { useCallback, useEffect, useState } from 'react';
import { adminRegistrationApi } from '../../api';
import { downloadCsv, filterLabel, printReport, reportToCsv } from '../../utils/reportExport';

const REPORT_TYPES = [
  { value: 'summary', label: 'Summary overview', desc: 'Totals, gender, employment, monthly trend' },
  { value: 'applicant_list', label: 'Applicant listing', desc: 'Detailed row per applicant (export-friendly)' },
  { value: 'demographics', label: 'Demographics', desc: 'Gender, age groups, barangay' },
  { value: 'employment', label: 'Employment & unemployment', desc: 'Status, reasons, work locations' },
  { value: 'education_skills', label: 'Education & skills', desc: 'Attainment, occupations, skills' },
];

const DEFAULT_COLUMNS = [
  'fullName',
  'email',
  'contact',
  'sex',
  'age',
  'barangay',
  'employmentStatus',
  'applicationStatus',
  'submittedAt',
];

const defaultFilters = {
  reportType: 'summary',
  status: 'all',
  sex: 'all',
  employment: 'all',
  barangay: 'all',
  from: '',
  to: '',
  search: '',
};

export default function AdminReports() {
  const [filters, setFilters] = useState(defaultFilters);
  const [searchInput, setSearchInput] = useState('');
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [filterOptions, setFilterOptions] = useState({ barangays: [] });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    adminRegistrationApi
      .analytics({})
      .then((data) => setFilterOptions(data.filterOptions || { barangays: [] }))
      .catch(() => {});
  }, []);

  const generate = useCallback(async () => {
    if (filters.reportType === 'applicant_list' && columns.length === 0) {
      setError('Select at least one column for the applicant listing.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const params = {
        ...filters,
        search: searchInput,
        columns: filters.reportType === 'applicant_list' ? columns.join(',') : undefined,
      };
      const data = await adminRegistrationApi.report(params);
      setReport(data.report);
      setGenerated(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, searchInput, columns]);

  const toggleColumn = (id) => {
    setColumns((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSearchInput('');
    setColumns(DEFAULT_COLUMNS);
    setReport(null);
    setGenerated(false);
  };

  const handleExportCsv = () => {
    if (!report) return;
    const date = new Date().toISOString().slice(0, 10);
    const slug = report.reportType.replace(/_/g, '-');

    if (report.reportType === 'applicant_list' && report.records?.length) {
      const defs = report.columnDefs || [];
      const headers = defs.map((d) => d.header);
      const rows = report.records.map((rec) => defs.map((d) => rec[d.key] ?? ''));
      downloadCsv(`jobseeker-${slug}-${date}.csv`, headers, rows);
      return;
    }

    const { headers, rows } = reportToCsv(report);
    downloadCsv(`jobseeker-${slug}-${date}.csv`, headers, rows);
  };

  const activeFilterLabels = Object.entries(report?.filters || filters)
    .map(([k, v]) => filterLabel(k, v))
    .filter(Boolean);

  return (
    <div className="admin-reports">
      <div className="reports-config panel">
        <h2>Generate report</h2>
        <p className="step-intro">
          Choose a report type, apply filters, then generate a preview. Export as CSV or print
          to PDF.
        </p>

        <div className="report-type-grid">
          {REPORT_TYPES.map((rt) => (
            <label
              key={rt.value}
              className={`report-type-card ${filters.reportType === rt.value ? 'selected' : ''}`}
            >
              <input
                type="radio"
                name="reportType"
                value={rt.value}
                checked={filters.reportType === rt.value}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, reportType: e.target.value }))
                }
              />
              <strong>{rt.label}</strong>
              <span>{rt.desc}</span>
            </label>
          ))}
        </div>

        <div className="analytics-toolbar" style={{ marginTop: '1.25rem', padding: 0, boxShadow: 'none', border: 'none' }}>
          <div className="toolbar-row">
            <div className="search-box">
              <label htmlFor="report-search">Search</label>
              <input
                id="report-search"
                type="search"
                className="form-input"
                placeholder="Name, email, barangay, city…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="report-status">Application status</label>
              <select
                id="report-status"
                className="form-input"
                value={filters.status}
                onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="denied">Denied</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="report-sex">Gender</label>
              <select
                id="report-sex"
                className="form-input"
                value={filters.sex}
                onChange={(e) => setFilters((f) => ({ ...f, sex: e.target.value }))}
              >
                <option value="all">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="report-employment">Employment</label>
              <select
                id="report-employment"
                className="form-input"
                value={filters.employment}
                onChange={(e) => setFilters((f) => ({ ...f, employment: e.target.value }))}
              >
                <option value="all">All</option>
                <option value="employed">Employed</option>
                <option value="unemployed">Unemployed</option>
              </select>
            </div>
            <div className="filter-group">
              <label htmlFor="report-barangay">Barangay</label>
              <select
                id="report-barangay"
                className="form-input"
                value={filters.barangay}
                onChange={(e) => setFilters((f) => ({ ...f, barangay: e.target.value }))}
              >
                <option value="all">All barangays</option>
                {(filterOptions.barangays || []).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="toolbar-row">
            <div className="filter-group">
              <label htmlFor="report-from">Submitted from</label>
              <input
                id="report-from"
                type="date"
                className="form-input"
                value={filters.from}
                onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
              />
            </div>
            <div className="filter-group">
              <label htmlFor="report-to">Submitted to</label>
              <input
                id="report-to"
                type="date"
                className="form-input"
                value={filters.to}
                onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {filters.reportType === 'applicant_list' && (
          <fieldset className="form-section column-picker">
            <legend>Columns to include</legend>
            <div className="checkbox-grid cols-3">
              {(report?.availableColumns || []).length > 0
                ? report.availableColumns.map((col) => (
                    <label key={col.id} className="checkbox-pill">
                      <input
                        type="checkbox"
                        checked={columns.includes(col.id)}
                        onChange={() => toggleColumn(col.id)}
                      />
                      <span>{col.header}</span>
                    </label>
                  ))
                : [
                    { id: 'fullName', header: 'Full name' },
                    { id: 'email', header: 'Email' },
                    { id: 'contact', header: 'Contact' },
                    { id: 'sex', header: 'Sex' },
                    { id: 'age', header: 'Age' },
                    { id: 'barangay', header: 'Barangay' },
                    { id: 'city', header: 'City' },
                    { id: 'employmentStatus', header: 'Employment' },
                    { id: 'applicationStatus', header: 'Application status' },
                    { id: 'submittedAt', header: 'Date submitted' },
                    { id: 'preferredOccupations', header: 'Preferred occupations' },
                    { id: 'localLocations', header: 'Local locations' },
                    { id: 'overseasCountries', header: 'Overseas countries' },
                  ].map((col) => (
                    <label key={col.id} className="checkbox-pill">
                      <input
                        type="checkbox"
                        checked={columns.includes(col.id)}
                        onChange={() => toggleColumn(col.id)}
                      />
                      <span>{col.header}</span>
                    </label>
                  ))}
            </div>
          </fieldset>
        )}

        <div className="report-actions">
          <button type="button" className="btn btn-primary" disabled={loading} onClick={generate}>
            {loading ? 'Generating…' : 'Generate report'}
          </button>
          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {generated && report && (
        <div className="reports-output panel">
          <div className="report-output-header">
            <div>
              <h2>{report.title}</h2>
              <p className="report-meta">
                Generated {new Date(report.generatedAt).toLocaleString()} ·{' '}
                <strong>{report.matchCount}</strong> record(s) matched
              </p>
            </div>
            <div className="report-export-btns">
              <button type="button" className="btn btn-secondary" onClick={handleExportCsv}>
                Download CSV
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => printReport('report-print-area')}
              >
                Print / PDF
              </button>
            </div>
          </div>

          <div id="report-print-area" className="report-print-area">
            <h1>{report.title}</h1>
            <p className="meta">
              Government Services Portal · DOLE Jobseeker Registration ·{' '}
              {new Date(report.generatedAt).toLocaleString()}
            </p>
            {activeFilterLabels.length > 0 && (
              <div className="filters">
                <strong>Filters applied:</strong>{' '}
                {activeFilterLabels.join(' · ')}
              </div>
            )}
            <p className="meta">Total records: {report.matchCount}</p>

            {(report.sections || []).map((section, si) => (
              <div key={si}>
                <h2>{section.title}</h2>
                {section.rows?.length === 0 ? (
                  <p>No data in this section.</p>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        {section.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
          </div>

          <div className="table-wrap report-preview-table">
            {(report.sections || []).map((section, si) => (
              <div key={si} className="report-section-preview">
                <h3>{section.title}</h3>
                <table>
                  <thead>
                    <tr>
                      {section.headers.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.slice(0, 50).map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {section.rows.length > 50 && (
                  <p className="field-hint">
                    Showing first 50 of {section.rows.length} rows. Download CSV for full data.
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
