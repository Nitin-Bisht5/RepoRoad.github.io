# REPOROAD

**Community-Driven Road Hazard Reporting & Tracking System**

REPOROAD is a web-based platform that lets citizens report road hazards (potholes, waterlogging, road damage, broken streetlights and open manholes), confirm reports made by others, and follow each report until it is repaired.

This project was developed as part of the *Innovation and Design Thinking* course at Mahatma Gandhi Mission's College of Engineering and Technology, Noida (Academic Session 2026-27).

> **Project status: prototype.** The registration page and the interface design for nine screens are ready. The map, reporting, profile and database parts are still being integrated. The prototype uses demo data and is not a working reporting service.

---

## The Problem

People who notice road hazards usually cannot report them easily, cannot see whether a complaint was received, and cannot tell if others have already reported the same hazard. Authorities, in turn, receive scattered and repeated complaints with little verified information.

## Features

- **Photo and location reporting:** submit a report with a photo, an automatically captured location, a category and a short description.
- **Map view:** see all reported hazards on an interactive map, filtered by category or status.
- **Duplicate detection:** reports of the same category within a short distance (30 m by default) trigger a duplicate warning.
- **Community verification:** upvote reports (one vote per user) and add comments. A report becomes *Verified* after enough confirmations.
- **Progress tracking:** follow a report through Reported, Verified, In Progress and Resolved, with before-and-after photos.
- **Three roles:** citizens (report), community members (verify) and authorities (update status).

## Hazard Categories

Pothole, Waterlogging, Road Damage, Streetlight, Manhole

## Tech Stack

| Layer | Technology |
|---|---|
| Structure | HTML |
| Styling | CSS (responsive, mobile and desktop) |
| Behaviour | JavaScript |
| Map | Leaflet with OpenStreetMap tiles |
| Location | Browser Geolocation API |
| Data (planned) | Backend with a database (e.g. PostgreSQL) |

## Screens

1. Landing page
2. Map view
3. Report a hazard
4. Report details
5. Community verification
6. Track progress
7. Before / after view
8. User profile
9. Mobile view

## Getting Started

1. Clone or download this repository.
2. Open `index.html` in a browser, or serve the folder locally (for example with the VS Code *Live Server* extension).
3. Location capture works only on **HTTPS** pages or on **localhost**. If permission is denied, you can place the marker manually on the map.

No installation or build step is needed. Leaflet is loaded from a CDN, so an internet connection is required to see the map.

## Report Workflow

1. **Capture:** photo, location, category and description.
2. **Duplicate check:** nearby reports of the same category are compared.
3. **Publication:** the report appears on the map as *Reported*.
4. **Verification:** after enough upvotes it becomes *Verified*.
5. **Action:** an authority sets it to *In Progress*.
6. **Resolution:** the authority marks it *Resolved* and uploads an "after" photo.

## Planned Data Entities

Users, Reports, Votes, Comments, Status Updates

## Limitations

- Uses demo data. There is no backend or database yet.
- Votes and reports can be abused, so moderation and account verification are needed.
- Photos may show people or number plates, so image blurring or review is needed.
- GPS accuracy varies, so users must be able to correct the location.
- The authority features depend on real cooperation from road authorities.
- REPOROAD supports communication between citizens and authorities. It does not replace official complaint channels, emergency services or engineering inspection.

## Future Scope

- Backend and database integration
- Secure login and role-based access
- Face and number-plate blurring
- Automatic hazard detection using image analysis or phone sensors
- Email, SMS and app notifications
- Mobile or installable web app
- Heat maps and analytics for authorities
- Hindi and other regional languages
- Pilot with a local municipal authority

## Team: Group Nine

| Name | Roll No. |
|---|---|
| Nitin Bisht | 07 |
| Navneet Kumar | 04 |
| Rahul Rai | 18 |
| Mukesh Chandra | 01 |

**Supervisor:** Mr. Ravindra Ram, Assistant Professor
**Institution:** MGM College of Engineering and Technology, Noida, U.P., India

## Acknowledgements

- [Leaflet](https://leafletjs.com) for the interactive map
- [OpenStreetMap](https://www.openstreetmap.org) contributors for the map data
- [MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API) for the Geolocation API
- Inspired by [FixMyStreet](https://www.fixmystreet.com) (mySociety)
