# Phoenix Mouldings

A standalone copy of the phonex1 project, based on commit 315319563fc1d5c35c92515869e0605571448260. Use a **new MongoDB database** to keep your earlier project separate. No deployment or push is required to run this copy.

## Windows quick start

Install Node.js 22.12+ or 24 with npm. Start MongoDB locally or create a separate Atlas database and database user. For Atlas, allow your computer's IP, copy the driver connection URI and include the database name before the query string. URL-encode any special characters in the credentials.

Extract the archive. Open the folder containing this README in VS Code. Run these commands in PowerShell.

1. Install both apps and create a new backend/.env with a random JWT secret. An existing .env stays untouched.

   ~~~powershell
   node setup.mjs
   ~~~

2. Edit backend/.env and save. Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD. Use a unique strong password of at least 10 characters. The default local URI is mongodb://127.0.0.1:27017/phoenix_mouldings. Use a different database name if that database already exists. Keep credentials out of Git.

3. Load the catalogue and run the compiled site with Express.

   ~~~powershell
   npm run seed
   npm start
   ~~~

4. Open http://localhost:5000 and http://localhost:5000/admin. Sign in with the email and password from step 2. If you skipped admin creation, set the values and run npm --prefix backend run admin. This command also resets an existing admin password. Remove the bootstrap password from the environment once the account is created.

## Development

Use two terminals in this folder after setup and seed.

~~~powershell
npm --prefix backend run dev
~~~

~~~powershell
npm --prefix frontend run dev
~~~

Visit http://localhost:5173. Vite sends /api requests to Express on port 5000. Set API_PROXY_TARGET in frontend/.env if the API runs elsewhere. If PowerShell blocks npm.ps1, use npm.cmd in place of npm.

Manual installation is also possible with npm ci in each of backend and frontend. Copy backend/.env.example to backend/.env, then generate a JWT secret with the Node command in that example. Never reuse the old project's example secret.

## Catalogue and admin

- backend/assets/catalogue.json contains the import data. backend/assets/products contains all 162 referenced files, including seven cached posters. npm run seed imports missing slugs, skips existing products with photos and repairs products with no photos. It can restore deleted seed products. Hide items in admin to keep them unpublished. Never use seed:fresh on a live database because it deletes products and categories.
- npm --prefix backend run manifest rebuilds assets/manifest.json. Check the file for missing metadata and unmapped files. assets/drive-review.json records the Drive review and raw OCR text. OCR can be wrong.
- To import new photos use npm --prefix backend run import -- "D:\PhoenixPhotos". Organise as Category/Product name/image.jpg or Category/Product name.jpg. New entries start hidden. Use up to eight JPG, PNG or WebP photos per product, each up to 5 MB. Check the product, fill in details and publish it in admin. Add verified colours in the colours field. For model variants, create a specification labelled **Available models** with comma-separated options.
- The four public pages are Home, Products, About Us and Contact Us. Old product URLs open the detail dialog. Cart and catalogue URLs remain compatible. The enquiry cart stores selections on this browser. Submission saves an enquiry before offering a WhatsApp draft. A chat link does not prove a message was sent.
- Admin > Company details controls WhatsApp, phone, location, map and contact links. Confirm them with the company before publishing. Admin > Website media accepts images or a catalogue PDF. Only upload trusted files. The most recent logo, banner and PDF are used. Uploaded hero slides or gallery photos override the corresponding built-in group. Delete overrides to restore defaults.
- npm --prefix backend run catalogue rebuilds the downloadable PDF from the bundled JSON and photos. It is a snapshot. After changing products in admin, upload an updated PDF using Website media.
- Products, enquiries, admins, settings and uploaded media persist in MongoDB. Files use GridFS. Back up the database including productImages.files and productImages.chunks.

## Build and deployment

Run npm run build to generate frontend/dist. For a single service, use the repository root, build with npm --prefix backend ci && npm --prefix frontend ci && npm run build and start with npm --prefix backend start. Express serves the SPA and API together.

For separate services use these settings.

1. Render web service with backend as root, npm ci as build command and npm start as start command. Set NODE_ENV=production, a new random JWT_SECRET, MONGODB_URI, CLIENT_URL for the exact HTTPS frontend origin and TRUST_PROXY=1 for one trusted reverse proxy. Allow the service outbound IP addresses in Atlas. Use the platform PORT.
2. Seed the intended Atlas database once from a trusted machine with backend/.env pointing to it. Bootstrap the admin there. Do not put credentials in frontend variables.
3. Replace REPLACE-WITH-YOUR-SERVICE in frontend/vercel.json with your Render service name. Deploy frontend to Vercel using npm ci, npm run build and dist. Keep the API rewrite ahead of the SPA rewrite so login cookies stay first-party. Check host upload limits for large files.
4. Update the public domain in robots.txt, sitemap.xml and index.html if it changes. Test sign-in, enquiry delivery, PDF downloads and all contact links on the final domain. Configure backups and review data retention before accepting real leads.

## Verification

npm test runs the local asset audit and production build. For an API smoke test, start the backend on port 5000 with a disposable, freshly seeded local database. In another terminal, from backend, run the following only against that test database.

~~~powershell
$env:RUN_LOCAL_QA="yes"
node --env-file=.env test-local.mjs
~~~

The smoke test signs in and creates then removes a temporary product and gallery entry. See REPORT.md for test coverage and content gaps.
