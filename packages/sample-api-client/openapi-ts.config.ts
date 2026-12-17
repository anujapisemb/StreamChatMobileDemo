import { defineConfig } from '@hey-api/openapi-ts';

export default defineConfig({
  input: './openapi.json',
  output: './src/generated',
  // baseUrl: false stops the spec's server URL becoming a silent default. The app must set its own.
  plugins: [{ name: '@hey-api/client-axios', baseUrl: false }],
});
