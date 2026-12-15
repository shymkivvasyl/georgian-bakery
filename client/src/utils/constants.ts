// Main address of the site (change it when we get our own domain)
export const SITE_URL = 'https://georgian-bakery.vercel.app';

export const SITE_NAME = 'Грузинська Випічка';


// Pickup time rules (later: hours from the database)
export const OPEN_HOUR = 7;          // first slot 7:00
export const CLOSE_HOUR = 21;        // last slot 21:00
export const SLOT_MINUTES = 15;      // step between slots
export const MIN_LEAD_MINUTES = 9;  // slot must be at least 9 min from now (≈ "order until :05 → get :15")