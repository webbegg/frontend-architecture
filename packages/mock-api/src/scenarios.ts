import { HttpResponse, delay } from "msw";

import type { ApiErrorBody } from "@repo/contracts/shared/api-error";

// ?mock= convention — triggerable from either app's URL bar (§9).
//   ?mock=404     → not_found envelope
//   ?mock=500     → internal envelope
//   ?mock=network → connection failure
//   ?mock=timeout → hang forever (lets ky's own timeout fire)
function mockParam(request: Request): string | null {
  const direct = new URL(request.url).searchParams.get("mock");
  if (direct !== null) return direct;
  // Browser-URL triggering: the service worker sees the page URL (with its
  // ?mock=…) as the API request's referrer.
  try {
    return request.referrer
      ? new URL(request.referrer).searchParams.get("mock")
      : null;
  } catch {
    return null;
  }
}

export async function scenarioResponse(
  request: Request,
): Promise<Response | undefined> {
  const mock = mockParam(request);
  switch (mock) {
    case "404": {
      const body: ApiErrorBody = {
        code: "not_found",
        message: "Mocked not-found response",
      };
      return HttpResponse.json(body, { status: 404 });
    }
    case "500": {
      const body: ApiErrorBody = {
        code: "internal",
        message: "Mocked internal error",
      };
      return HttpResponse.json(body, { status: 500 });
    }
    case "network":
      return HttpResponse.error();
    case "timeout":
      await delay("infinite");
      return undefined;
    default:
      return undefined;
  }
}
