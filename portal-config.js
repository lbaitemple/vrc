// Set this to your deployed, domain-restricted Apps Script /exec URL. It is NOT a secret.
export const PORTAL_URL='';
export function portalLink(){
 return /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(PORTAL_URL)?PORTAL_URL:'';
}
