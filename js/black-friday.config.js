// Black Friday 2027 Full Pass: quick controls.
//
// TIMED RELEASE (default):
//   The home page card shows automatically from Friday, November 27, 2026 at 12:00 AM
//   until Sunday, November 29, 2026 at 11:59:59 PM, Montreal time.
//   November in Montreal is EST (UTC-5). endsAt is exclusive (midnight right after Sunday).
//
// MANUAL PREVIEW, two options:
//   1. Preview link (leaves the live site untouched for everyone else):
//        https://thenorthlatinfestival.ca/?preview=black-friday
//   2. Force it on for every visitor: set showManually to true.
//      Set it back to false afterwards, or the card stays visible after Sunday.
//
// CHECKOUT:
//   purchaseUrl is the Zeffy payment link opened by the "Buy" button.
window.TNF_BLACK_FRIDAY = {
  showManually: false,

  startsAt: "2026-11-27T00:00:00-05:00",
  endsAt: "2026-11-30T00:00:00-05:00",

  purchaseUrl: "https://www.zeffy.com/en-CA/ticketing/the-north-latin-festival--2027"
};
