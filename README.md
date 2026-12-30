# GraphQL profile

A dashboard for your [Reboot01](https://learn.reboot01.com) learning data: XP, audits, grades and projects, with four charts drawn in plain SVG. No framework, no chart library and no build step.

**[Open the live site](https://nothemo.github.io/graphql/)** (you need a Reboot01 account to sign in)

![Dashboard showing sample data](docs/dashboard.png)

*Screenshot uses sample data.*

## What it shows

- Name, login, email and user ID
- Total XP, audit ratio, projects completed and average grade
- Ten most recent projects
- Four charts: XP over time, audits done vs received, XP by project, and pass/fail ratio

## How it works

1. You sign in with a username or email. The app sends the credentials to the Reboot01 sign-in endpoint and gets a JWT back.
2. The token is kept in the browser's local storage. Expired or rejected tokens send you back to the login page.
3. The profile page runs five GraphQL queries in parallel, then draws the charts from the results.

XP history is fetched in pages of 1,000, because a fixed limit silently drops the oldest entries on accounts with a lot of activity.

| Route | View |
| --- | --- |
| `#/login` | Sign-in form |
| `#/profile` | Dashboard, only when signed in |
| `#/error?message=...` | Shown when data fails to load |
| anything else | 404 page |

## Run it locally

ES modules need a web server, so opening `index.html` directly will not work.

```sh
git clone https://github.com/NotHemo/graphql.git
cd graphql
python -m http.server 8000
```

Then open http://localhost:8000. To use another platform with the same API, change `rebootdomain` in `js/config.js`.

## Code layout

```
index.html            page shell
404.html              sends unknown GitHub Pages URLs to the app's 404 view
js/app.js             route table
js/router.js          small hash router
js/config.js          API domain and storage keys
js/auth/auth.js       sign-in, JWT handling, logout
js/api/graphql.js     GraphQL client and queries
js/graphs/svgGraphs.js  chart drawing
js/pages/             login, profile, error and 404 views
styles/               CSS
```

## Author

Mohammed Sami
