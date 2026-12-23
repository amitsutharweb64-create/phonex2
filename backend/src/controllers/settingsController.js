import CompanySettings from "../models/CompanySettings.js";
import { HttpError } from "../utils/httpError.js";
import { toList, toText } from "../utils/text.js";

const KEY = { key: "company" };

export async function getSettings(req, res) {
  res.json((await CompanySettings.findOne(KEY)) || new CompanySettings(KEY));
}

function readUrl(value, label) {
  const url = toText(value, 500);
  if (url && !/^https?:\/\//i.test(url))
    throw new HttpError(400, `${label} must start with http:// or https://`);
  return url;
}

export async function updateSettings(req, res) {
  const body = req.body || {};
  const whatsapp = toText(body.whatsapp, 30).replace(/\D/g, "");
  if (whatsapp && (whatsapp.length < 10 || whatsapp.length > 15)) {
    throw new HttpError(
      400,
      "Enter the WhatsApp number with its country code, for example 919876543210",
    );
  }
  const update = {
    companyName: toText(body.companyName, 100) || "Phoenix Mouldings",
    tagline: toText(body.tagline, 160),
    about: toText(body.about, 2000),
    phones: toList(body.phones, 5),
    whatsapp,
    email: toText(body.email, 150),
    address: toText(body.address, 300),
    mapUrl: readUrl(body.mapUrl, "Map link"),
    socialUrl: readUrl(body.socialUrl, "Social link"),
  };
  res.json(
    await CompanySettings.findOneAndUpdate(KEY, update, {
      new: true,
      upsert: true,
    }),
  );
}
