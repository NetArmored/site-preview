import { handleRoldanSubmit } from '../lib/roldan.js';

export function onRequest(context) {
  return handleRoldanSubmit(context.request, context.env);
}
