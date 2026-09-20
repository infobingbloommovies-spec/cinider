export const MELLOWTEL_CONSENT_KEY = "cinider-mellowtel-consent";
export const MELLOWTEL_CONSENT_EVENT = "cinider-mellowtel-consent-updated";
export const MELLOWTEL_OPEN_EVENT = "cinider-mellowtel-open-consent";
export const MELLOWTEL_INVITE_URL = "https://cdn.mellow.tel/redirect?invite_id=4uc237xp2rm";

export type MellowTelConsent = "accepted" | "declined" | null;

export function getMellowTelConsent(): MellowTelConsent {
  try {
    const value = window.localStorage.getItem(MELLOWTEL_CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null;
  }
}

export function setMellowTelConsent(value: Exclude<MellowTelConsent, null>) {
  try {
    window.localStorage.setItem(MELLOWTEL_CONSENT_KEY, value);
  } catch {
    // Continue without persistence when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent(MELLOWTEL_CONSENT_EVENT, { detail: value }));
}

export function openMellowTelConsent() {
  window.dispatchEvent(new CustomEvent(MELLOWTEL_OPEN_EVENT));
}