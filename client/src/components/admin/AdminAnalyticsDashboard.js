import React, { useCallback, useEffect, useState } from 'react';
import { adminRegistrationApi } from '../../api';
import {
  BarChartHorizontal,
  BarChartVertical,
  LineChartSimple,
  PieChartSimple,
  prepBarData,
  prepPieData,
} from './SimpleCharts';

function ChartCard({ title, icon, children, className = '' }) {
  return (
    <section className={`analytics-chart-card panel ${className}`}>
      <h3>
        <span className="chart-icon" aria-hidden="true">
          {icon}
        </span>
        {title}
      </h3>
      <div className="chart-body">{children}</div>
    </section>
  );
}

function EmptyChart({ message = 'No data for current filters' }) {
  return <p className="chart-empty">{message}</p>;
}

const defaultFilters = {
  status: 'all',
  sex: 'all',
  employment: 'all',
  barangay: 'all',
  from: '',
  to: '',
  search: '',
};

export default function AdminAnalyticsDashboard() {
  const [filters, setFilters] = useState(defaultFilters);
  const [searchInput, setSearchInput] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const result = await adminRegistrationApi.analytics(activeFilters);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      load({ ...filters, search: searchInput });
    }, 350);
    return () => clearTimeout(t);
  }, [filters, searchInput, load]);

  const analytics = data?.analytics;
  const filterOptions = data?.filterOptions;
  const summary = analytics?.summary;

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSearchInput('');
  };

  return (
    <div className="admin-analytics">
      <div className="analytics-toolbar panel">
        <div className="toolbar-row">
          <div className="search-box">
            <label htmlFor="analytics-search">Search</label>
            <input
              id="analytics-search"
              type="search"
              className="form-input"
              placeholder="Name, email, barangay, city…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label htmlFor="filter-status">Status</label>
            <select
              id="filter-status"
              className="form-input"
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="denied">Denied</option>
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="filter-sex">Gender</label>
            <select
              id="filter-sex"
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
            <label htmlFor="filter-employment">Employment</label>
            <select
              id="filter-employment"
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
            <label htmlFor="filter-barangay">Barangay</label>
            <select
              id="filter-barangay"
              className="form-input"
              value={filters.barangay}
              onChange={(e) => setFilters((f) => ({ ...f, barangay: e.target.value }))}
            >
              <option value="all">All barangays</option>
              {(filterOptions?.barangays || []).map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="toolbar-row">
          <div className="filter-group">
            <label htmlFor="filter-from">From date</label>
            <input
              id="filter-from"
              type="date"
              className="form-input"
              value={filters.from}
              onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))}
            />
          </div>
          <div className="filter-group">
            <label htmlFor="filter-to">To date</label>
            <input
              id="filter-to"
              type="date"
              className="form-input"
              value={filters.to}
              onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))}
            />
          </div>
          <button type="button" className="btn btn-outline" onClick={resetFilters}>
            Clear filters
          </button>
          {data?.matchCount != null && (
            <p className="match-count">
              Showing <strong>{data.matchCount}</strong> registration(s)
            </p>
          )}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading && (
        <div className="loading-screen analytics-loading">
          <div className="spinner" />
          <p>Loading analytics…</p>
        </div>
      )}

      {!loading && analytics && (
        <>
          <div className="analytics-summary stats-grid">
            <div className="stat-card">
              <span className="stat-value">{summary.total}</span>
              <span className="stat-label">Total (filtered)</span>
            </div>
            <div className="stat-card stat-card-warn">
              <span className="stat-value">{summary.pending}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{summary.approved}</span>
              <span className="stat-label">Approved</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{summary.denied}</span>
              <span className="stat-label">Denied</span>
            </div>
          </div>

          <div className="analytics-grid">
            <ChartCard title="Monthly Registration Trend" icon="📈" className="span-2">
              {analytics.monthlyTrend.length === 0 ? (
                <EmptyChart />
              ) : (
                <LineChartSimple data={analytics.monthlyTrend} />
              )}
            </ChartCard>

            <ChartCard title="Gender Distribution" icon="🥧">
              {analytics.genderDistribution.length === 0 ? (
                <EmptyChart />
              ) : (
                <PieChartSimple data={prepPieData(analytics.genderDistribution)} />
              )}
            </ChartCard>

            <ChartCard title="Employment Status" icon="🥧">
              {analytics.employmentStatus.length === 0 ? (
                <EmptyChart />
              ) : (
                <PieChartSimple data={prepPieData(analytics.employmentStatus)} donut />
              )}
            </ChartCard>

            <ChartCard title="Educational Attainment" icon="📊">
              {analytics.educationalAttainment.length === 0 ? (
                <EmptyChart />
              ) : (
                <BarChartHorizontal
                  data={prepBarData(analytics.educationalAttainment)}
                  color="#1a3d66"
                />
              )}
            </ChartCard>

            <ChartCard title="Top Preferred Occupations" icon="📊">
              {analytics.topOccupations.length === 0 ? (
                <EmptyChart />
              ) : (
                <BarChartVertical
                  data={prepBarData(analytics.topOccupations)}
                  color="#c9a227"
                />
              )}
            </ChartCard>

            <ChartCard title="Top Skills" icon="📊">
              {analytics.topSkills.length === 0 ? (
                <EmptyChart />
              ) : (
                <BarChartVertical data={prepBarData(analytics.topSkills)} color="#1a7f4e" />
              )}
            </ChartCard>

            <ChartCard title="Barangay Distribution" icon="📊">
              {analytics.barangayDistribution.length === 0 ? (
                <EmptyChart />
              ) : (
                <BarChartVertical
                  data={prepBarData(analytics.barangayDistribution)}
                  color="#132f52"
                />
              )}
            </ChartCard>

            <ChartCard title="Age Distribution" icon="📊">
              {analytics.ageDistribution.every((a) => a.count === 0) ? (
                <EmptyChart />
              ) : (
                <BarChartVertical data={analytics.ageDistribution} color="#3d4f63" />
              )}
            </ChartCard>

            <ChartCard title="Preferred Work Locations (Local vs Overseas)" icon="🌍">
              {analytics.workLocations.every((w) => w.count === 0) ? (
                <EmptyChart />
              ) : (
                <BarChartVertical data={analytics.workLocations} color="#0c2340" />
              )}
            </ChartCard>

            <ChartCard title="Unemployment Reasons" icon="📊" className="span-2">
              {analytics.unemploymentReasons.length === 0 ? (
                <EmptyChart message="No unemployed applicants in current filter" />
              ) : (
                <BarChartHorizontal
                  data={prepBarData(analytics.unemploymentReasons)}
                  color="#9b1c1c"
                />
              )}
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
