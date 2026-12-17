/**
 * services/index.ts
 *
 * API service layer barrel, used from ViewModels and Redux thunks, never from Views.
 *  - Endpoints in the API spec: the generated functions, e.g. `listExamples()`.
 *  - Anything else: `ApiClient` with a path from `Endpoints`.
 */
import './configureApi';

export * from './ApiClient';
export * from './client';
export * from './Endpoints';
