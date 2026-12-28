# MessMate BD frontend

React + Vite + Tailwind CSS + React Router + Axios + Context API + Lucide React.

## Run
1. Start the backend from the repository root using its existing instructions.
2. `cd frontend && npm install && cp .env.example .env`
3. Set the Cloudinary unsigned upload URL and preset in `.env` if you want listing-photo upload.
4. `npm run dev` and open http://localhost:5173.

The Vite dev server proxies `/api` and `/health` to `http://localhost:5000`. Set `VITE_API_BASE_URL` to your deployed API base (for example `https://example.com/api`) for production.

## Integration notes
- API wrappers are grouped by backend module in `src/services/endpoints.js`.
- Auth token is stored as `messmate_access_token` and attached as a Bearer token. Refresh is attempted on 401.
- The supplied backend currently mounts `/api/listing` (singular), so the frontend intentionally uses that exact path.
- The profile photo route exists in the backend under `src/modules/users/user.routes.ts`, but it must be mounted in `src/app.ts` as `/api/users` before profile upload works. Admin routes also need mounting at `/api/admin` before admin client calls can be used.
- The supplied backend does not currently expose a dedicated listing-image upload API. Listing media upload uses a Cloudinary unsigned upload preset and sends `{url, publicId}` objects to the existing listing create endpoint. Configure a restricted unsigned preset in Cloudinary.
