import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Photo uploads go through a Server Action, whose request body defaults to
      // a 1 MB cap — far too small for a real photo, which rejects the upload
      // with a 413 before our own 12 MB-per-file check ever runs. Raise it to
      // fit one large photo or a small batch of normal ones. `saveUpload` still
      // enforces the per-file limit and re-encodes each image.
      bodySizeLimit: "30mb",
    },
    // middleware.ts matches /admin/:path*, so uploads to /admin/rooms/[id] are
    // also buffered by middleware, which has its own 10 MB default cap separate
    // from serverActions.bodySizeLimit above. Raise it to match, or multi-photo
    // uploads get truncated mid-request ("Unexpected end of form").
    middlewareClientMaxBodySize: "30mb",
  },
};

export default nextConfig;
