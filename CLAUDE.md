# papercups75

Maintained fork of Papercups — open-source live customer-chat (Elixir/Phoenix + React).
Stack: Erlang/OTP 27.3, Elixir 1.18.4, Node 22 (build), PostgreSQL 16. See `README.md`.

## Where your changes appear (CI/CD)

This repo **auto-deploys to production** with GitHub Actions only.

| You push to | What happens | Live URL |
|---|---|---|
| `master` | `Papercups` workflow: checks -> public image `ghcr.io/kl42dev/papercups75:<sha>` -> deploy | https://app.papercups75.com |

- A **red check** means the change did **not** deploy. Fix CI first.
- The deploy dumps the database, runs the Ecto migrations when the container starts, and waits until
  the app is healthy. If it is not, the job fails and the previous image is started again.
  Migrations are not rolled back, so keep them backward compatible.
- Pull requests run the checks only. They never publish an image or deploy.
- **Test on https://app.papercups75.com. Do NOT SSH to the server or deploy manually.**

The compose file, server setup and DNS records live in the private ops repo, not here.
