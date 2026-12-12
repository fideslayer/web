import type { NextApiRequest, NextApiResponse } from "next";

export default function healthz(_: NextApiRequest, response: NextApiResponse) {
  response.setHeader("Content-Type", "text/plain");
  response.status(200).send("ok\n");
}
