# Orbit

A mini social media platform for **CodeAlpha Full Stack Development · Task 2**. Orbit lets people create profiles, share photos or text, and keep up with posts from people they follow. It runs locally in a browser.

A fresh install includes **59 fictional profiles, 60 posts, 40 post photos and 140 distinct hashtags**. Open People to find creators, explore photos in the grid or select a topic such as #Travel. Use the theme switch to change the appearance on desktop or mobile.

## Updating an existing Orbit project

Stop the old server with Ctrl+C and keep the old folder as a backup. Extract this release to a separate location. To keep your account and posts, copy the old `orbit.db` next to the new `server.js` **before the first start**. Do not replace an existing destination database. Orbit adds the community content once to a database from the previous version. You may need to sign in again.

## Run locally

Use Node.js 22 or newer and npm. Tested on Node.js 24. No separate database installation is needed.

1. Extract the ZIP. Open the folder containing `package.json` and `server.js` in VS Code.
2. In the VS Code terminal, run the following commands.

```sh
npm install
npm start
```

3. Open [Orbit](http://127.0.0.1:3001/). Select **Join Orbit** and create a local account with a unique username and a demo-only password. You can browse without an account.
4. Stop the server with Ctrl+C. For automatic restarts during development, use `npm run dev`.

On Windows you can also double-click `Start-Orbit.cmd` to install missing packages and start the server. In PowerShell use `npm.cmd install` followed by `node server.js`. See [the Hinglish walkthrough](START-HERE.md) for a step-by-step tour.

## Features

| Feature | How it works |
| --- | --- |
| Accounts | Register, sign in and sign out using a username and password. |
| Profiles | Update the display name, bio and photo. View posts and follower lists on a profile. |
| Posts | Publish text with an optional JPG, PNG or WebP image up to 3 MB. Delete your own posts. |
| Comments | Open a thread, reply, and delete your own comments. |
| Likes | Double-tap a photo to like it or select the heart to toggle your like. |
| Following | Follow and unfollow people. The Following tab shows only their posts. |
| Discovery | Browse the Explore grid, search profiles and filter posts by hashtag. Pick suggested tags while writing a post. |
| Stories | Share a photo with an optional caption. Uploaded stories expire after 24 hours. Sample highlights from the demo feed stay visible. |
| Activity | Review likes, comments and follows on your account. |
| Bookmarks | Privately save posts to revisit. |

## Project structure

| File | Responsibility |
| --- | --- |
| `server.js` | Express endpoints, input checks, session authentication, ownership checks and image responses |
| `database.js` | SQLite schema, constraints and one-time sample content |
| `community.js` | Sample community upgrade, stories and demo interactions |
| `public/index.html` | Page structure, search, navigation and dialogs |
| `public/style.css`, `public/social.css`, `public/gallery.css` | Desktop and mobile layouts |
| `public/app.js`, `public/discover.js` | Rendering, hash navigation, image previews and API calls |
| `public/assets/` | Local fonts, licenses, sample photos and the Orbit icon |
| `test/orbit.test.js` | Automated tests using a fresh in-memory database |

## Data model

SQLite stores users, posts, comments, likes, follows, stories and bookmarks. A post and each comment reference their author. The two IDs in a like or follow pair form a composite primary key. This prevents duplicate likes and follows. Deleting a post also removes its comments, likes and bookmarks.

`GET /api/feed` returns the posts, profiles, follow relationships and the current user's own reactions and bookmarks. Images load separately. Write requests use JSON and the `X-Orbit` header. Express identifies the signed-in user from the session. User passwords are stored as bcrypt hashes.

## Test

```sh
npm test
```

Tests cover guest access, registration, login, duplicate usernames, profile edits, two-account interactions, private bookmarks, photo retrieval, permission checks, sample data counts, story expiry and deletion. Tests do not write to your normal database.

## Local demo scope

- On first run, Orbit creates `orbit.db` beside `server.js`. Demo profiles are fictional and cannot sign in. Create your own local account to interact. Photos and portraits for the sample content are AI-generated.
- Registration, posts, uploaded photos, comments, bookmarks and follow relationships persist across restarts. Sessions are held in memory, so sign in again after restarting.
- All posts and profiles can be read by anyone who can reach the local server. Bookmarks are per account. Use sample data and photos you have permission to share.
- The server listens on the loopback interface. Copied post links work on the same computer while the app is running. Use refresh to see updates from another browser session.
- Keep the database, environment files and `node_modules` out of Git. For a public deployment, plan for HTTPS, persistent sessions, request limits, image validation and moderation, and feed pagination.

Bricolage Grotesque and DM Sans are bundled with license texts in `public/assets`.
