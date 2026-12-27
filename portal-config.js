// Set this to your deployed, domain-restricted Apps Script /exec URL. It is NOT a secret.
export const PORTAL_URL='https://script.google.com/macros/s/AKfycbxojV3VbEhGqDmAASmotVXMIBLSwvhhz82To85DCCKb_pRvM0sCmxohQxclYTGdORv2HQ/exec';
export function portalLink(){
 return /^https:\/\/script\.google\.com\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(PORTAL_URL)?PORTAL_URL:'';
}
