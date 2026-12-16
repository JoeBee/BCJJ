# BCJJ.com — Application Portal

Plain vanilla HTML, CSS, and JavaScript Progressive Web App (PWA) portal linking Joseph Beyer's web applications.

## URLs
- **GitHub Pages (without custom domain):** https://joebee.github.io/BCJJ/
- **GitHub Repository:** https://github.com/JoeBee/BCJJ
- **Pages Settings:** https://github.com/JoeBee/BCJJ/settings/pages
- **Target Custom Domain:** https://BCJJ.com

## Firebase & Google Analytics (Free Spark Tier)
- **Firebase Project:** `BCJJ` (`bcjj-portal`) — https://console.firebase.google.com/project/bcjj-portal/overview
- **Web App:** `BCJJ.com` (`1:54997503577:web:e57e9aa4909c11229cab48`)
- **Contact Form Storage:** Cloud Firestore collection `bcjj_contact_messages` (write-only public rules in `firestore.rules`; view messages at https://console.firebase.google.com/project/bcjj-portal/firestore/databases/-default-/data)
- **Google Analytics (GA4):** Account `BCJJ` (`421155390`), Property `bcjj-portal` (`570524256`), Measurement ID `G-MTY1YGSY4Y` (tracks page views plus `bcjj_app_click`, `bcjj_filter_select`, `bcjj_theme_toggle`, and `bcjj_contact_submit` events)

## Local Preview
Serve this folder on localhost:

```powershell
py -m http.server 4200
```
