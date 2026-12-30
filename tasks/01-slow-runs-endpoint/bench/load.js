import http from "k6/http";
import { check } from "k6";

export const options = {
  vus: 20,
  duration: "20s",
};

const BASE_URL = __ENV.BASE_URL || "http://api:3001";

export default function () {
  const workspaceId = Math.floor(Math.random() * 200) + 1;
  const res = http.get(
    `${BASE_URL}/api/workspaces/${workspaceId}/runs?status=failed&limit=25`
  );

  check(res, {
    "status is 200": (r) => r.status === 200,
    "returns runs array": (r) => {
      try {
        const body = r.json();
        return Array.isArray(body.runs) && body.runs.length > 0;
      } catch {
        return false;
      }
    },
  });
}
