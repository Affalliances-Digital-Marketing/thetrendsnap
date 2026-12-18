# Deployment

`.github/workflows/deploy.yml` builds on GitHub's runner and copies finished
files to the VPS (`72.60.221.29`, Ubuntu 24.04, Node 24). Nothing is built,
installed or run in development mode on the server.

```
push to main (or Actions -> Deploy -> Run workflow)
  plan   deploy the app whose folder changed; both on a manual run or a workflow change
  api    npm ci --omit=dev into release/, load check
         rsync release/ -> /srv/trendsnap-api/release/
         sudo -n /usr/local/bin/deploy-reload-trendsnap-api
         wait for 200 from http://127.0.0.1:9000/api/health (on the server)
  site   npm ci, npm run build (sitemap, tsc, vite build)
         rsync dist/ -> /srv/thetrendsnap/release/   (nginx serves it, SPA fallback to /index.html)
         check https://thetrendsnap.com/ (warning only)
```

## Server prerequisites

- User `deploy-trendsnap` (no root, no other sudo rights), with the CI public
  key in its `authorized_keys`, able to write `/srv/trendsnap-api/release/` and
  `/srv/thetrendsnap/release/`.
- `/usr/local/bin/deploy-reload-trendsnap-api`, owned by root, takes no
  arguments, allowed to `deploy-trendsnap` by sudoers with NOPASSWD. It starts
  or reloads the API as `node server.js` with `/srv/trendsnap-api/release` as
  the working directory, `NODE_ENV=production`, and the API's environment
  (`MONGO_URI`, `JWT_SECRET`, ... see `admin.thetrendsnap.com/.env.example`)
  from a file outside `release/`, which every deploy replaces.
- The API listens on `127.0.0.1:9000`; nginx proxies `admin.thetrendsnap.com`
  to it.

## GitHub secrets

| Name | Value |
| --- | --- |
| `DEPLOY_SSH_KEY` | the deploy key's OpenSSH private key, BEGIN/END lines included |
| `DEPLOY_KNOWN_HOSTS` | the server's host key line(s), e.g. from `ssh-keyscan 72.60.221.29`, checked against the server |

The site's `VITE_*` values are public and set in the workflow.

## First admin

`node create-admin.js <email> <password> [name]` from the release folder, with
the API's environment loaded. Further admins are added from the admin panel's
Settings page by a signed-in superadmin.
