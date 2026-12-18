import type { NextApiRequest, NextApiResponse } from "next";
import {
  readRuntimeClientConfig,
  runtimeConfigScript,
} from "../../src/runtime/runtime-config";

/** Serves /config.js so one image takes its public settings from container env. */
export default function runtimeConfig(
  _: NextApiRequest,
  response: NextApiResponse,
) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "text/javascript; charset=utf-8");
  response
    .status(200)
    .send(runtimeConfigScript(readRuntimeClientConfig(process.env)));
}
