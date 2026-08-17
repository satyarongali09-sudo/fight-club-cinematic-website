import { serveMemberQr } from "../../server/routes/assetRoutes.js";

export default function memberQr(request, response) {
  request.params = { ...(request.params || {}), memberId: request.query.memberId };
  return serveMemberQr(request, response, (error) => {
    console.error("[member-qr:error]", error);
    response.status(500).send("Unable to generate membership QR code");
  });
}
