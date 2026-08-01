/**
 * Single source of truth for backend route paths. Feature modules should
 * import from here rather than hard-coding strings, so the surface of
 * the backend contract stays discoverable and renameable in one place.
 */
export const endpoints = {
  system: {
    health: "/system/health",
    status: "/system/status",
  },
  auth: {
    register: "/auth/register",
    session: "/auth/session",
    login: "/auth/login",
    logout: "/auth/logout",
  },
  twin: {
    layers: "/twin/layers",
    regions: "/twin/regions",
    districts: "/twin/districts",
    cities: "/twin/cities",
    locationSearch: "/twin/locations/search",
    projects: "/twin/projects",
    simulations: {
      scenarios: "/twin/simulations/scenarios",
      run: (scenarioId: string) => `/twin/simulations/scenarios/${scenarioId}/run`,
      history: "/twin/simulations/history",
      metrics: "/twin/simulations/metrics",
      interventions: "/twin/simulations/interventions",
    },
  },
  alerts: {
    list: "/alerts",
    byId: (id: string) => `/alerts/${id}`,
  },
} as const;
