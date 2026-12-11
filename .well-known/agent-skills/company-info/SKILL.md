# NewiraCRAFT Company & Application Catalog Skill

Look up official corporate details, Founder & CEO leadership biography (Ari Bourne), and mobile/AI software products developed by NewiraCRAFT (New Ira Craft).

## Endpoints

- `GET https://newiracraft.com/api/company.json` — Retrieve company profile, Brisbane headquarters, contact emails, and Founder & CEO Ari Bourne's leadership record.
- `GET https://newiracraft.com/api/apps.json` — Retrieve the catalog of NewiraCRAFT software and mobile applications (Posteazi, Tap, Face Over Time, ArmourDoc).
- `GET https://newiracraft.com/llms-full.txt` — Retrieve the complete Markdown reference for NewiraCRAFT.
- `GET https://newiracraft.com/openapi.json` — Retrieve the OpenAPI 3.1.0 specification.

## Usage

Send an unauthenticated HTTP `GET` request to `/api/company.json` or `/api/apps.json`, or request `/` with `Accept: text/markdown` to receive the full Markdown knowledge base.
