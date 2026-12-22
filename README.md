# EcoScan — Clothing Carbon Footprint Scanner

> **Understand your wardrobe. Make better choices.**

EcoScan is a full-stack sustainability prototype that helps users explore the estimated environmental footprint of clothing. A user uploads or captures a garment photograph, receives an itemised **Impact Receipt**, chooses a circular wardrobe action, earns illustrative eco-points, and explores a demonstration rewards marketplace.

The application was developed as a full-stack engineering take-home assignment. It focuses on image upload and recognition, backend-owned carbon calculations, rewards logic, security-conscious file handling, testing, and clear documentation.

> **Important:** Carbon footprints and action factors in this prototype are illustrative assumptions. They are not verified product-level Life-Cycle Assessment (LCA) results, and EcoScan's demo reward vouchers are not redeemable with external merchants.

---

## Table of contents

- [Features](#features)
- [Technology stack](#technology-stack)
- [Architecture and request flow](#architecture-and-request-flow)
- [Project structure](#project-structure)
- [Environment configuration](#environment-configuration)
- [Run locally](#run-locally)
- [Run with Docker Compose](#run-with-docker-compose)
- [API reference](#api-reference)
- [Carbon and rewards methodology](#carbon-and-rewards-methodology)
- [Testing](#testing)
- [Security, privacy, and limitations](#security-privacy-and-limitations)
- [Future product improvements](#future-product-improvements)
- [Future technical scaling](#future-technical-scaling)

---

## Features

### Dashboard

- Displays the current demo-wallet points balance, completed scans, and accumulated estimated avoided emissions.
- Shows recent scan and redemption activity from the in-memory backend.
- Clearly labels the sample sustainability calculation as illustrative when no scans have been recorded.

### Clothing scanner

- Supports drag-and-drop, file selection, webcam capture, and mobile camera capture.
- Accepts JPG, JPEG, PNG, and WEBP images up to 5 MB.
- Validates uploads in the browser and again on the server.
- Shows an image preview, upload progress, loading state, and clear error messages.
- Allows the user to replace or remove a selected image.

### Garment recognition

EcoScan uses a provider-based recognition service:

- **Groq Vision:** When `GROQ_API_KEY` is configured, the backend sends the uploaded image to Groq's API for garment identification. The configured model is read from `GROQ_VISION_MODEL`.
- **Demo Recognition:** When the Groq key is absent, EcoScan uses a deterministic mock provider. Demo results are clearly labelled and are not genuine computer vision.

The configured model is `qwen/qwen3.8-27b`. Groq currently labels it as Preview, so availability and limits may change. The model accepts text and image inputs and supports JSON mode. The model weights are published under the Apache 2.0 licence; this application uses Groq-hosted inference rather than downloading or self-hosting the weights.

The vision model identifies garment metadata (category, description, model-reported confidence, and an optional material cue). It does **not** calculate carbon emissions or reward points.

### Impact Receipt

- Presents the recognised garment list and its category, description, model-reported confidence, optional material cue, and estimated reference footprint.
- Allows garment categories to be corrected before scoring.
- Supports adding and removing garment rows.
- Displays an itemised and combined estimated footprint.
- Identifies whether the result came from Groq Vision or Demo Recognition.

### Eco-savings calculator

- Lets the user explicitly choose one of four actions: bought second-hand, repaired and continued using, rewore an existing garment, or purchased new.
- Does not preselect an action.
- Shows the estimated footprint, illustrative avoided emissions, and eco-points separately.
- Disables the claim action until the user explicitly selects an action.
- Prevents the same scan from earning points more than once.

### Rewards marketplace

- Shows six sample partner offers with category filters and point requirements.
- Calculates eligibility from the current demo-wallet balance.
- Blocks redemption when the balance is insufficient.
- Prevents duplicate redemption of the same offer in the current demo wallet.
- Generates demonstration voucher codes. These codes cannot be redeemed with external merchants.

### Methodology and transparency

- Explains how recognition, reference carbon values, avoided-emissions estimates, and points work.
- Distinguishes assignment baseline values from additional prototype assumptions.
- Explains why the results are illustrative rather than verified LCA data.
- Includes a responsive presentation of the garment reference table.

---

## Technology stack

| Area | Technology | Purpose |
|---|---|---|
| Frontend | React 19, JavaScript, Vite | Component-based user interface and development/build tooling |
| Styling | Tailwind CSS | Responsive styling and design system |
| Navigation | React Router | Client-side page navigation |
| HTTP client | Axios | Frontend-to-backend API requests |
| Icons | Lucide React | Interface icons |
| Backend | Node.js, Express.js (ES modules) | REST API and application logic |
| File uploads | Multer | Multipart image upload handling in memory |
| Vision recognition | Groq API | Image-based garment identification |
| SDK compatibility | OpenAI Node SDK | Used as an OpenAI-compatible HTTP client for Groq; this project does not call an OpenAI model |
| Security | Helmet, CORS, express-rate-limit | Security headers, origin controls, and request rate limiting |
| Storage | JavaScript `Map` objects | Temporary scan, wallet, offer, and redemption state |
| Testing | Vitest, Supertest | Backend unit and API integration tests |
| Containerisation | Docker, Docker Compose, Nginx | Containerised backend and production frontend serving |

---

## Architecture and request flow

```text
                         Browser
                            |
                            v
                  React frontend (Vite)
                            |
                     Axios / REST API
                            |
                            v
                Express backend (Node.js)
                            |
          +-----------------+------------------+
          |                 |                  |
          v                 v                  v
    Upload middleware   API controllers   Error middleware
     (Multer memory)         |             (consistent errors)
          |                 |
          v                 v
    File validation    Recognition service
   (type, size, bytes)       |
                      +------+------+
                      |             |
                      v             v
                 Groq Vision   Demo provider
                 (hosted API)   (mock results)
                      |
                      v
                Garment metadata
                      |
                      v
             Carbon calculation service
                      |
             +--------+---------+
             |                  |
             v                  v
       Carbon reference     Eco-savings and
           values           reward points
             |                  |
             +--------+---------+
                      |
                      v
              In-memory Map stores
                      |
                      v
             JSON API response
                      |
                      v
                React interface
```

### Image analysis flow

1. `ScannerPage.jsx` validates the selected file and creates a temporary browser preview.
2. Axios sends the image to `POST /api/analysis` as `multipart/form-data`.
3. Express applies the upload rate limiter and Multer middleware.
4. The backend checks the file's declared type and binary signature.
5. `recognitionService.js` selects Groq Vision when credentials are configured; otherwise it selects Demo Recognition.
6. The selected provider returns garment metadata.
7. `carbonService.js` validates the categories and enriches each garment with the backend's reference carbon value.
8. The backend stores the scan metadata (not the original uploaded image) in `scanStore`.
9. The frontend displays the Impact Receipt.

### Reward calculation flow

1. The user reviews the recognised garment categories and chooses a sustainability action.
2. The frontend calls `POST /api/eco-score/preview` to display a calculation without changing the wallet.
3. When the user claims points, the frontend calls `POST /api/eco-score`.
4. The backend checks the scan ID and whether that scan has already been scored.
5. The backend recalculates the values, marks the scan as scored, and credits the in-memory wallet.
6. The updated wallet is returned to the frontend.

### Offer redemption flow

1. The frontend retrieves offers from `GET /api/offers`.
2. The backend calculates eligibility using the current wallet balance and redemption store.
3. `POST /api/redeem` validates the offer, checks the balance and duplicate-redemption state, deducts points, and generates a demonstration voucher code.

---

## Project structure

```text
ecoscan/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BrandLogo.jsx
│   │   │   ├── CameraModal.jsx
│   │   │   ├── ConfirmRedeemModal.jsx
│   │   │   ├── EcoSavingsCalculator.jsx
│   │   │   ├── ImpactReceipt.jsx
│   │   │   ├── MetricCard.jsx
│   │   │   └── StatusBanner.jsx
│   │   ├── context/
│   │   │   └── WalletContext.jsx
│   │   ├── hooks/
│   │   │   └── useModalAccessibility.js
│   │   ├── layouts/
│   │   │   └── AppLayout.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── HowItWorksPage.jsx
│   │   │   ├── RewardsPage.jsx
│   │   │   └── ScannerPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── vite.config.js
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   │   └── env.js
│   │   ├── controllers/
│   │   │   ├── analysisController.js
│   │   │   ├── ecoScoreController.js
│   │   │   ├── healthController.js
│   │   │   ├── offersController.js
│   │   │   └── walletController.js
│   │   ├── data/
│   │   │   ├── carbonFactors.js
│   │   │   └── offersData.js
│   │   ├── middleware/
│   │   │   ├── errorHandler.js
│   │   │   ├── rateLimiter.js
│   │   │   └── upload.js
│   │   ├── routes/
│   │   │   └── apiRoutes.js
│   │   ├── services/
│   │   │   ├── carbon/
│   │   │   │   └── carbonService.js
│   │   │   ├── recognition/
│   │   │   │   ├── demoVisionProvider.js
│   │   │   │   ├── groqVisionProvider.js
│   │   │   │   └── recognitionService.js
│   │   │   └── rewards/
│   │   │       └── rewardsService.js
│   │   ├── store/
│   │   │   ├── carbonStore.js
│   │   │   ├── offerStore.js
│   │   │   ├── redemptionStore.js
│   │   │   ├── resetAll.js
│   │   │   ├── scanStore.js
│   │   │   └── walletStore.js
│   │   ├── utils/
│   │   │   └── errors.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── api.test.js
│   │   ├── carbonFactors.test.js
│   │   └── recognition.test.js
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
│
├── compose.yaml
├── .env.example
├── .gitignore
├── README.md
└── package.json
```

The repository includes these Docker-related files:

```text
compose.yaml
server/Dockerfile
server/.dockerignore
client/Dockerfile
client/.dockerignore
client/nginx.conf
```

The Qwen 3.8 27B model is currently listed by Groq as a Preview model. Its availability, model identifier, and free-tier limits may change. Check the [Groq model page](https://console.groq.com/docs/model/qwen/qwen3.8-27b) and your [Groq Console limits](https://console.groq.com/docs/rate-limits) before a live demonstration.

---

## Environment configuration

The backend reads environment variables from `server/.env` first, then from a root `.env` file as a fallback.

1. Copy the example configuration into the server folder.
2. Add your Groq API key to `server/.env`.
3. Keep the real `.env` file out of Git.

**Windows PowerShell:**

```powershell
Copy-Item .env.example server/.env
```

**macOS / Linux:**

```bash
cp .env.example server/.env
```

Edit `server/.env`:

```env
PORT=4000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173

# Leave GROQ_API_KEY empty to use Demo Recognition.
GROQ_API_KEY=
GROQ_VISION_MODEL=qwen/qwen3.8-27b

# Leave empty in development; Vite proxies /api to the backend.
VITE_API_BASE_URL=
```

`GROQ_API_KEY` is only read by the backend. Do not create a `VITE_GROQ_API_KEY` variable and do not place the key in React code.

When the key is missing, the application uses the deterministic Demo Recognition provider. When it is present, the application selects Groq Vision. The health endpoint reports the configured recognition mode; it does not itself prove that a live Groq request will succeed.

**Groq data-use note:** Uploaded images are sent to Groq for hosted vision inference. Review Groq's current data-use and privacy terms before uploading personal, sensitive, or confidential images. Free-plan access is subject to organization-level model limits; see the [Groq rate limits](https://console.groq.com/docs/rate-limits) page and your account console for exact limits.

---

## Run locally

### Prerequisites

- Node.js 20 or later
- npm 10 or later

### 1. Install dependencies

From the project root:

```bash
npm run install:all
```

Alternatively:

```bash
cd server
npm install

cd ../client
npm install
```

### 2. Start the backend

Open a terminal at the project root:

```bash
npm run dev:server
```

The API listens on port `4000` by default:

```text
http://127.0.0.1:4000
```

### 3. Start the frontend

Open a second terminal at the project root:

```bash
npm run dev:client
```

Vite serves the frontend at:

```text
http://localhost:5173
```

During development, Vite proxies `/api` requests to the backend.

### 4. Build the frontend

```bash
npm run build
```

### 5. Run backend tests

```bash
npm test
```

---

## Run with Docker Compose

Docker Compose can run the Express API and the production React/Nginx frontend as separate containers. The backend container receives the Groq configuration through environment variables; the browser never receives the Groq API key.

### Prerequisites

- Docker Desktop (Windows or macOS), or Docker Engine with the Compose plugin (Linux).
- `server/.env` configured as described above.
- The Docker files listed in the [project structure](#project-structure).

### Build and start

From the project root:

```bash
docker compose up --build
```

To run in the background:

```bash
docker compose up --build -d
```

Check container status and published ports:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f api
docker compose logs -f client
```

With the supplied Compose port mapping (`8080:80`), open:

```text
http://localhost:8080
```

The API health endpoint is proxied through Nginx:

```text
http://localhost:8080/api/health
```

Stop the containers:

```bash
docker compose down
```

Rebuild after code or configuration changes:

```bash
docker compose up --build -d
```

> Confirm the actual frontend port in the `docker compose ps` output. A successful image build and a healthy API container confirm that the containers started, but a real image upload is still needed to verify the complete Groq request path.

---

## API reference

All backend routes are prefixed with `/api`.

### Standard error shape

Errors are returned using a consistent JSON structure:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation"
  }
}
```

### Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Returns API status, configured recognition mode, model name, and storage type |
| `GET` | `/api/carbon-factors` | Returns garment reference categories, action factors, points multiplier, and illustrative sample insight |
| `POST` | `/api/analysis` | Accepts a multipart image, validates it, runs recognition, creates a scan session, and returns garment metadata and footprint values |
| `POST` | `/api/eco-score/preview` | Calculates a score preview without changing wallet state |
| `POST` | `/api/eco-score` | Calculates and credits points for a scan once |
| `GET` | `/api/wallet` | Returns current demo-wallet balance, totals, and recent activity |
| `GET` | `/api/offers` | Returns offer details and eligibility based on the current wallet |
| `POST` | `/api/redeem` | Redeems an eligible offer and deducts points |

### `POST /api/analysis`

Content type: `multipart/form-data`

Required field:

- `image`: JPG, JPEG, PNG, or WEBP image (maximum 5 MB).

The endpoint returns a scan ID, recognition mode, recognition notice, recognised items, reference footprint values, and available categories/actions.

### `POST /api/eco-score/preview`

Example request:

```json
{
  "scanId": "your-scan-id",
  "selectedAction": "second_hand",
  "items": [
    { "id": "item-1", "name": "Graphic T-shirt", "category": "t-shirt" }
  ]
}
```

This endpoint uses the same backend calculation service as the scoring endpoint but does not mutate the wallet. If no action is selected, it returns the total footprint while `action`, `estimatedAvoidedEmissionsKg`, and `pointsEarned` remain `null`.

### `POST /api/eco-score`

Example request:

```json
{
  "scanId": "your-scan-id",
  "selectedAction": "second_hand",
  "items": [
    { "id": "item-1", "name": "Denim Jacket", "category": "jacket" },
    { "id": "item-2", "name": "Everyday Jeans", "category": "jeans" }
  ]
}
```

The backend validates and recalculates all categories and footprints. Client-supplied carbon values are not trusted. A scan that has already earned points is rejected with `409 DUPLICATE_SCAN_SCORE`.

### `POST /api/redeem`

Example request:

```json
{
  "offerId": "offer-repair-kit"
}
```

The backend validates the offer, checks the current wallet balance and redemption state, deducts points, and returns a demonstration voucher code.

---

## Carbon and rewards methodology

### Garment reference values

The following four values are the examples specified in the assignment. The additional categories are prototype assumptions.

| Garment category | Reference footprint | Classification |
|---|---:|---|
| T-shirt | 5 kg CO₂e | Assignment example |
| Jeans | 10 kg CO₂e | Assignment example |
| Jacket | 15 kg CO₂e | Assignment example |
| Shoes | 8 kg CO₂e | Assignment example |
| Shirt | 6 kg CO₂e | Prototype assumption |
| Dress | 12 kg CO₂e | Prototype assumption |
| Hoodie | 11 kg CO₂e | Prototype assumption |
| Sweater | 13 kg CO₂e | Prototype assumption |
| Shorts | 4 kg CO₂e | Prototype assumption |
| Skirt | 7 kg CO₂e | Prototype assumption |

These values are simplified category-level reference assumptions, not measured footprints for the specific uploaded garment.

### Action factors

| Selected action | Illustrative factor |
|---|---:|
| Bought second-hand | 0.70 |
| Repaired and continued using | 0.35 |
| Rewore an existing garment | 0.20 |
| Purchased new | 0.00 |

### Formulas

```text
totalFootprint = sum(item.carbonKg)

estimatedAvoidedEmissions =
  totalFootprint * selectedActionFactor

pointsAwarded =
  round(estimatedAvoidedEmissions * 10)
```

The backend applies these calculations in `server/src/services/carbon/carbonService.js` and the central reference data in `server/src/data/carbonFactors.js`.

Avoided emissions and points are illustrative programme rules. They are not proof that the selected action displaced a specific quantity of new production or emissions.

---

## Testing

Run the backend unit and API integration tests:

```bash
npm test
```

The test suite uses Vitest and Supertest. It does not require a live Groq API key for the automated backend tests.

The implemented test coverage includes:

- Carbon-factor lookup and category normalisation.
- Combined footprint calculations.
- Action-factor calculations.
- Reward point rounding.
- Unknown garment categories and invalid actions.
- Missing, unsupported, oversized, and signature-mismatched image uploads.
- Recognition-provider error handling and demo-provider behaviour.
- Scan category corrections.
- Duplicate scan scoring prevention.
- Offer eligibility and insufficient-balance handling.
- Successful and duplicate offer redemption.
- API error responses.

The live Groq service is external and is not proven by a passing unit test. To verify it, start the backend with a valid `GROQ_API_KEY`, upload a real clothing image through the UI, and confirm that the response reports `recognitionMode: "groq"` and contains model-generated garment descriptions.

---

## Security, privacy, and limitations

### Security measures

- Uploaded files are processed using Multer `memoryStorage`; the application does not write original uploads to its own disk.
- The server enforces a 5 MB upload limit and checks allowed extensions, MIME types, and image signatures.
- Groq credentials are read server-side from environment variables.
- Helmet adds security-related HTTP headers.
- CORS is configured with an origin allow-list.
- API requests are rate-limited.
- API responses use `Cache-Control: no-store` for dynamic data.
- Error middleware returns consistent, sanitised error responses.

### Privacy

- In Demo Recognition mode, images are processed by the demo provider and are not sent to an external AI provider.
- In Groq mode, the backend transmits the uploaded image to Groq's hosted vision API for garment recognition.
- EcoScan does not persist the original image to its own disk or database.
- Groq's handling of image inputs is governed by its applicable API terms and your account's service tier. Review those terms before uploading personal, sensitive, or confidential images.

### Prototype limitations

- Groq recognition can make mistakes. Users can correct garment categories before scoring.
- The model-reported confidence value is not an independently calibrated probability.
- Carbon values and action factors are illustrative assumptions, not product-specific LCA data.
- Scan sessions, wallet points, activity, and redemption records are held in process memory and reset when the backend restarts.
- There is one shared, unauthenticated demo wallet; there are no individual user accounts.
- Offer listings and voucher codes are demonstrations, not live merchant integrations.
- Docker Compose runs the application containers but does not make the in-memory data persistent.
- A single-process in-memory implementation is not suitable for horizontal scaling across multiple backend replicas.

---

## Future product improvements

The following are proposals, not implemented features:

1. **More detailed garment recognition:** Identify materials, garment construction, fibre blends, and garment condition where image evidence allows.
2. **Garment-level lifecycle estimates:** Incorporate garment weight, material composition, manufacturing location, transport, and use-phase assumptions.
3. **Brand sustainability profiles:** Connect to verified brand and supply-chain information.
4. **Wardrobe history:** Let users track repairs, wears, resale, and garment longevity over time.
5. **Real reward partnerships:** Integrate with verified repair, resale, and sustainable retail partners so vouchers can be issued and validated externally.
6. **User accounts:** Give each user a separate wardrobe, scan history, and points balance.

## Future technical scaling

The following are production-oriented proposals, not implemented features:

1. **Persistent data:** Replace in-memory `Map` stores with a database such as PostgreSQL and use transactions for points and redemption updates.
2. **Shared cache and rate limits:** Use Redis when running multiple backend instances.
3. **Background processing:** Move slower image analysis into a job queue and provide progress updates.
4. **Object storage:** If image history is introduced, use private object storage with short-lived access and retention policies.
5. **Horizontal scaling:** Make backend instances stateless and externalise scan, wallet, and redemption state before adding replicas.
6. **Observability:** Add structured logs, metrics, tracing, and alerts for recognition errors and quota limits.
7. **API contracts:** Add OpenAPI documentation and request-schema validation.
8. **Recognition improvements:** Evaluate specialist garment classifiers, segmentation models, and human-in-the-loop corrections.

---

## Acknowledgements and references

- [Groq API documentation](https://console.groq.com/docs/vision)
- [Groq API model list](https://console.groq.com/docs/vision/models)
- [Groq Console API keys](https://console.groq.com/keys)
- [Docker Compose documentation](https://docs.docker.com/compose/)
- [React documentation](https://react.dev/)
- [Express documentation](https://expressjs.com/)

---

**EcoScan — Understand your wardrobe. Make better choices.**
