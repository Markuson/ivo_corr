import { config } from '@keystatic/core';

export default config({
  // Use 'local' in development to avoid consuming GitHub API quota.
  // In production (Vercel), this will be overridden to 'github' via env vars.
  storage: {
    kind: 'local',
  },

  // Collections will be defined in subsequent stories (1.2 and 1.3)
  collections: {},
  singletons: {},
});
