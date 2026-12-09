This section teaches you how to protect API keys and other secrets when developing and deploying applications, particularly Cloudflare Workers.

Let's break it down step by step.
1. What does keeping secrets safe mean?
Suppose your application connects to a Neon PostgreSQL database.

It needs a database connection URL:
NEON_URL=postgresql://user:password@host/database


This URL contains credentials. Anyone who obtains it might access your database.

Therefore, you must never:
- Hardcode API keys in your source code.
- Upload passwords or API keys to GitHub.
- Share secrets in public repositories.
- Expose secrets in frontend JavaScript.
2. Where does the API key go locally?
When developing on your computer, you store secrets in:

.dev.vars

Example:
.dev.vars
Local development

NEON_URL=your_neon_database_url



Your Cloudflare Worker can read this variable using:
export default {
  async fetch(request, env) {
    const databaseUrl = env.NEON_URL;
  }
};


Here:
- env is the environment object.
- NEON_URL is your secret variable.
- .dev.vars supplies the value when running locally.
3. Where does the API key go in production?
When you deploy your Worker to Cloudflare, you don't upload .dev.vars.

Instead, you configure the secret using the Wrangler CLI:
npx wrangler secret put NEON_URL


Wrangler prompts you to enter the secret value.
Cloudflare production environment
Production

npx wrangler secret put NEON_URL


Cloudflare securely stores the secret and makes it available to your Worker through env.NEON_URL.

Your application code remains exactly the same:
env.NEON_URL


The difference is where the value comes from.
4. How does Git know to ignore .dev.vars?
Git uses a file called .gitignore.

Inside your repository's .gitignore, you should find something like:
.dev.vars
.dev.vars.*
!.dev.vars.example


What do these lines mean?
Rule	Purpose
.dev.vars	Ignore local secrets
.dev.vars.*	Ignore variants of local secrets
!.dev.vars.example	Allow an example template to be committed

This means Git will not track your local secret files when they are untracked.

Important: .gitignore does not remove a file that Git is already tracking. If a secret was previously committed, additional action is required.
5. What happens if you accidentally push a real API key to GitHub?
Imagine you pushed your actual Neon database URL to a public GitHub repository one hour ago.
Security incident
Deleting the key from your source code or GitHub commit is NOT sufficient.

Someone may already have copied it.

Follow these steps immediately:

Step 1 — Revoke or rotate the exposed key

Go to the relevant provider (Neon, Cloudflare, OpenAI, etc.).
- Revoke the compromised credential.
- Generate a replacement credential.
- Update your production environment with the new secret.
Step 2 — Update your local secret

Update .dev.vars:
NEON_URL=your_new_database_url


Step 3 — Update production
npx wrangler secret put NEON_URL


Enter the replacement value.

Step 4 — Remove the exposed secret from Git history

Removing the line from the latest file is not enough. You may need to rewrite Git history using tools such as git-filter-repo, then force-push the cleaned history.

Coordinate with collaborators because rewriting history affects other clones.

Step 5 — Check for unauthorized access

Review database logs, access records and provider security logs for suspicious activity.

6. Your test — CCA learning check
Let's answer the exact questions from your lesson.
Question	Correct answer
Where does NEON_URL live locally?	.dev.vars
Where does it live in production?	Cloudflare Worker secrets
Which command stores it?	npx wrangler secret put NEON_URL
Which file prevents Git from tracking it?	.gitignore
What if you accidentally publish a real key?	Immediately revoke/rotate it, update deployments, and clean Git history.

7. Remember this simple rule
Local development

.dev.vars


Git protection

.gitignore


Production deployment

npx wrangler secret put SECRET_NAME


If exposed

Revoke → Rotate → Update → Clean Git history.