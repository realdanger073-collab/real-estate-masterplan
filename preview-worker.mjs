import nextWorker from "./.open-next/worker.js";
import { servePreviewPublicDocument } from "./workers/preview-public-documents.mjs";

export { PreviewRateLimiter } from "./workers/preview-rate-limiter.mjs";
export { PreviewPropertyInterest } from "./workers/preview-property-interest.mjs";

export default {
  fetch(request, env, context) {
    return servePreviewPublicDocument(
      request,
      env.AWAED_PREVIEW_VERSION?.id,
      caches.default,
      context,
      () => nextWorker.fetch(request, env, context),
    );
  },
};
