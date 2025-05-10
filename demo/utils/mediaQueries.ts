// https://www.radix-ui.com/themes/docs/theme/breakpoints

export const mediaQueriesBreakpoints = {
  xs: '520px',
  sm: '768px',
  md: '1024px',
  lg: '1280px',
  xl: '1640px',
};

export const mediaQueries = {
  xs: `@media (min-width: ${mediaQueriesBreakpoints.xs})`,
  sm: `@media (min-width: ${mediaQueriesBreakpoints.sm})`,
  md: `@media (min-width: ${mediaQueriesBreakpoints.md})`,
  lg: `@media (min-width: ${mediaQueriesBreakpoints.lg})`,
  xl: `@media (min-width: ${mediaQueriesBreakpoints.xl})`,
};
