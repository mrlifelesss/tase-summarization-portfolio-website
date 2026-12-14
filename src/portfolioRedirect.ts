import mergedReportPaths from './merged-report-paths.json';

const legacyHostname = 'main.dwvkt5nqn05vw.amplifyapp.com';
const mergedOrigin = 'https://main.dfwhu4l3em50s.amplifyapp.com';
const migratedReports = new Set(mergedReportPaths);
const portfolioPages = new Set(['/', '/reports', '/about']);
const reportPath = /^\/reports\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

export function redirectPortfolioOnLoad(): boolean {
  const { location, history } = window;
  if (location.hostname !== legacyHostname) {
    return false;
  }

  const fragmentPath = location.hash.slice(1);
  const incomingPath = fragmentPath || location.pathname;
  const oldPath = incomingPath.length > 1 ? incomingPath.replace(/\/$/, '') : incomingPath;
  if (reportPath.test(oldPath) && !migratedReports.has(oldPath)) {
    if (!fragmentPath) {
      // The original app reads report routes from the fragment.
      history.replaceState(history.state, '', `/${location.search}#${oldPath}`);
    }
    return false;
  }

  const destination = portfolioPages.has(oldPath) || migratedReports.has(oldPath) ? oldPath : '/';
  location.replace(mergedOrigin + destination);
  return true;
}
