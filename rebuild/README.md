# MELO · Phase 1

Discover. Connect. Experience.

This starter gives you one working path through MELO. Open the development page and React asks FastAPI whether it is running. Once you see **API connected**, you have a place to build and test the next feature.

**Start here on Windows.** The commands below use PowerShell. The downloaded ZIP contains the complete source for this phase. If you use the GitHub repository, its `rebuild` folder is the same project root. Run these instructions inside the rebuild when using that copy. The scripts at the top of the older repository start a different application.

| Read next | What it covers |
|---|---|
| [Architecture and project tree](docs/architecture.md) | The three layers, a request traced through them, current files, planned features and directories |
| [Database design](docs/database.md) | Proposed PostgreSQL tables, their purpose, relationships and safeguards |
| [API and deployment](docs/operations.md) | Health endpoint contract, environment settings and planned production topology |

## 1. Install the development tools

You need Python 3.12, Node.js 24 LTS (includes npm) and PowerShell. Git is for source control. VS Code is an optional editor. An existing Node.js 22 installation at version 22.12 or later in the 22.x line also works with the package configuration. Use the following commands for any tools you are missing.

Run each applicable line in PowerShell. WinGet downloads the named Windows package and launches its installer. Choose the Python launcher option if the installer offers it.

```powershell
# Installs the Python 3.12 interpreter and the Windows py launcher.
winget install --exact --id Python.Python.3.12
# Installs Git so you can track source changes.
winget install --exact --id Git.Git
# Optional. Installs the VS Code editor.
winget install --exact --id Microsoft.VisualStudioCode
```

To install Node.js, download the official Windows installer matching your processor and follow its wizard. Keep npm and the PATH option selected. These commands select the installer for 64-bit Intel/AMD or ARM Windows.

```powershell
$arch = if ($env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { 'arm64' } else { 'x64' }
$installer = Join-Path $env:TEMP "node-v24.22.3-$arch.msi"
Invoke-WebRequest -UseBasicParsing -Uri "https://nodejs.org/dist/v24.22.3/node-v24.22.3-$arch.msi" -OutFile $installer
Start-Process msiexec.exe -ArgumentList "/i `"$installer`"" -Wait
```

If PowerShell cannot find WinGet, install or update **App Installer** from the Microsoft Store. Reopen PowerShell after installing software so it can find the new commands. Check the versions before continuing.

```powershell
py -3.12 --version
node --version
npm.cmd --version
git --version
```

## 2. Open the starter in a fresh folder

Save the attached `MELO-phase1.zip` to Downloads. The ZIP contains the project files directly. This block creates a source folder if needed, extracts the project, and shows the files, including hidden ones. For a repeat run, go straight to the existing project directory. If your Downloads folder is redirected, set `$zip` to the actual file location.

```powershell
$zip = Join-Path $HOME 'Downloads\MELO-phase1.zip'
$source = Join-Path $HOME 'source'
$project = Join-Path $source 'MELO-phase1'
New-Item -ItemType Directory -Force -Path $source | Out-Null
if (Test-Path $project) { throw "Folder already exists: $project. Open it, or choose a fresh destination." }
Expand-Archive -LiteralPath $zip -DestinationPath $project -ErrorAction Stop
Set-Location $project
Get-ChildItem -Force
```

You should see `backend`, `frontend`, `docs`, `.gitignore` and this README. If you obtained the source from Git instead, substitute the full path of your checkout's `rebuild` folder for `$HOME\source\MELO-phase1` in the following steps.

## 3. Install and test the backend · terminal A

The virtual environment keeps Python packages for this project together. Calling its Python executable directly also works on machines where PowerShell restricts activation scripts.

```powershell
Set-Location "$HOME\source\MELO-phase1\backend"
py -3.12 -m venv .venv
# pip installs FastAPI, Pydantic and Uvicorn plus pytest and the test HTTP client.
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
# Checks the GET /api/v1/health response and its JSON type.
.\.venv\Scripts\python.exe -m pytest -q
# Starts the FastAPI server and reloads it when you save Python changes.
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Expect **1 passed** before the server starts. Leave this terminal running. Swagger UI is available at http://127.0.0.1:8000/docs and lets you send the health request interactively.

## 4. Install and build the frontend · terminal B

Open a second PowerShell window. React renders the page, TypeScript checks your code, Tailwind supplies its styles, and Vite runs the local development server. The browser uses the built-in Fetch API.

```powershell
Set-Location "$HOME\source\MELO-phase1\frontend"
# npm ci installs exactly the versions in package-lock.json.
npm.cmd ci
# Checks TypeScript and builds the browser assets into dist.
npm.cmd run build
# Starts Vite on port 5173 and forwards /api requests to the backend.
npm.cmd run dev
```

Leave terminal B running. Open http://127.0.0.1:5173 in your browser. The page should show **API connected**. Reload or choose **Check again** after restarting the backend.

## 5. Verify the connection · terminal C

With both servers running, open a third PowerShell window. The first request checks FastAPI directly. The second takes the same path through Vite that the page uses.

```powershell
Invoke-RestMethod http://127.0.0.1:8000/api/v1/health | ConvertTo-Json -Compress
Invoke-RestMethod http://127.0.0.1:5173/api/v1/health | ConvertTo-Json -Compress
```

Both commands should print `{"status":"ok"}`. To see the failure state, stop terminal A's server with Ctrl+C, then choose **Check again** on the page. Restart Uvicorn using the command in step 3 and choose **Check again** to recover. Ctrl+C stops each server when you finish.

**Your checkpoint.** Reply with the version lines, the pytest summary, the last lines of the Vite build, both JSON responses, and whether the page says **API connected**. If a step fails, share the command and its error message. Omit credentials and local environment file contents. Phase 2 begins after you confirm this checkpoint.

## Troubleshooting

| What you see | What to do |
|---|---|
| `py` or `node` is unrecognized | Reopen PowerShell. For Python, enable the launcher through the Python installer. For Node, check that its installer added the program to PATH. |
| `npm.ps1 cannot be loaded` | Use `npm.cmd` as shown above. |
| Missing requirements, package configuration or `app` module | Use `Get-Location` and check that you are in the backend directory for Python commands or the frontend directory for npm commands. |
| Vite reports an unsupported Node version | Run `node --version` in the same terminal. Use Node 24 or Node 22.12+ in the 22.x line, then run `npm.cmd ci` again. |
| Port 8000 or 5173 is already in use | Stop the previous MELO process in its own terminal with Ctrl+C. If another app needs port 8000, follow the alternate-port example in [API and deployment](docs/operations.md). |
| The page opens but the connection fails | Run the direct check in step 5. If that fails, read terminal A. If only the proxied request fails, check Vite's backend target and restart terminal B. |

## Phase record

| Phase | Deliverable | State |
|---|---|---|
| 1 | Project structure, development environment and connection check | Starter supplied. Awaiting your Windows verification |
| 2 | PostgreSQL connection, SQLAlchemy session and Alembic setup | Planned |
| 3–5 | Registration, login and logout, profiles and rated interests | Planned in this order |
| 6–8 | Activity CRUD and discovery, participation management, then social connections | Planned in this order |
| 9 | Explainable Smart Match inside the API | Planned |
| 10–11 | Notifications and messaging, then admin and safety | Planned in this order |
| 12 | Full-flow testing, debugging and deployment | Planned |

PostgreSQL, SQLAlchemy, Psycopg and Alembic first become dependencies in Phase 2. JWT and Argon2 arrive with authentication. React Router arrives with the first set of application routes. Postman is optional alongside Swagger. Docker and scikit-learn can be evaluated when deployment or consented model training requires them.
