/** Returns a required public environment variable. */
function required(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name]?.trim();
  if (!value) throw new Error(`Environment variable ${name} is required.`);
  return value;
}

/** Public runtime configuration for the browser. */
export const ENV = {
  API_URL: required('VITE_API_URL').replace(/\/$/, ''),
} as const;
