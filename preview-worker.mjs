import nextWorker from "./.open-next/worker.js";
import { servePreviewPublicDocument } from "./workers/preview-public-documents.mjs";
import { recordLanding } from "./workers/preview-landing-metrics.mjs";
export { PreviewLandingCounter } from "./workers/preview-landing-counter.mjs";

export { PreviewRateLimiter } from "./workers/preview-rate-limiter.mjs";
export { PreviewPropertyInterest } from "./workers/preview-property-interest.mjs";

export default {
  async fetch(request, env, context) {
    const response = await servePreviewPublicDocument(
      request,
      env.AWAED_PREVIEW_VERSION?.id,
      caches.default,
      context,
      () => nextWorker.fetch(request, env, context),
    );
    recordLanding(request,response,env,context);
    return response;
  },
};
