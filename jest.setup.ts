import '@testing-library/jest-dom';

// jsdom doesn't implement scrolling; the app scrolls to top on step changes.
// (Server tests run in the node environment, where there is no window.)
if (typeof window !== 'undefined') {
  window.scrollTo = jest.fn() as unknown as typeof window.scrollTo;
}
