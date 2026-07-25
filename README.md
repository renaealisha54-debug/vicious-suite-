# Vicious Suite

A single Capacitor-wrapped Android app combining seven previously separate
AI/dev-tool projects into one APK, organized as tabs/modules under one shell.
No relay, no WebSocket, no companion server — every AI call is a direct
HTTPS request (Gemini via Genkit, or Groq) made from inside the compiled app.

Consolidates: **Vicious Suite** (Æther, Spark, Script), **Vicious Archi**,
**Vicious Droit (DroitForge)**, **Vicious Vex**, **Vicious Offline**, and
**Vix Plugin** (folded in as an internal fallback module, not its own repo).

> This repo replaces the older standalone **Vicious-suite--main** and
> **vicious-suite-master** repos, both now folded into this one.

## Modules

### Æther
Local project/save vault. Not AI-powered — organized local storage only.
- Save/load projects by Project ID, Name, Version
- Everything persists in-app (`ViciousSuite_Aether_<projectId>`); no cloud
  sync (Baserow sync removed by design)

### Spark
UI component generator, powered by Groq.
- Paste a Groq API key once in ⚙ Settings (stored on-device only, never sent
  anywhere but Groq)
- Describe a component in plain English → generate code
- Shows a real rendered **Preview** (iframe) alongside the raw **Code**
- **💾 Save to Æther** writes the result into Æther's vault

### Script
Code generation & error explanation, powered by Groq.
- Same Settings panel as Spark (separate key entry)
- Paste code/errors → **Explain Error**, or describe what you want →
  **Generate Code**
- **💾 Save to Æther** same as Spark

Æther, Spark, and Script are real screens in one WebView (via `<iframe>`),
not separate apps — tapping a tab, or a nav pill inside any screen, switches
instantly. No Android intents, no manifest schemes, no "is the other app
installed" risk.

### Archi — Code Dissector & Doc Workbench
- Paste a raw code blob → structured file tree in real time
- Framework detection (Next.js, React, Vue, Express, etc.)
- Dependency extraction from imports
- Scaffold generator (`package.json`, `tsconfig.json`)
- AI README synthesis via Gemini 2.5 Flash (Genkit)
- ZIP export of the dissected project
- Interactive split-pane file explorer

### DroitForge — APK Manifest & Build Config Tool
- Drag-and-drop source asset upload (`.java`, `.kt`, `.xml`, `.gradle`)
- Project metadata config (app name, package ID, version, target SDK)
- AI Permission Analyst — scans source, suggests `AndroidManifest.xml`
  permissions via Gemini
- Dependency registry (25+ popular Android libraries)
- Virtual build pipeline console (AAPT2 → R8 → D8 → zipalign) with
  downloadable manifest bundle

### Vex — AI Code Editor / IDE
- Syntax highlighting for Java, Kotlin, TypeScript, XML, and more
- AI code completion (up to 3 context-aware suggestions via Genkit)
- AI error explanation + suggested fix
- AI snippet generation from natural language
- File/project management (create, open, save, delete, organize)
- Integrated build console with real-time log output
- Resizable, dockable panel layout

### Offline — AI Text Workspace
- Markdown/plain-text editor with auto-save
- AI summarize / explain selected content (Gemini)
- Auto language detection
- Export as `.txt` or `.md`
- Multiple local draft snapshots, no account required

### Vix (internal fallback lib, not a tab)
Drop-in AI fallback used by any module above: if a module's primary AI flow
returns nothing, Vix answers via Groq/LLaMA instead. Lives at
`/lib/vix-fallback`, shared across modules instead of shipping as its own
plugin/repo.

## Architecture

- Each module was originally its own Next.js app; each is built as a static
  export and served as a route inside one Capacitor shell (`www/`)
- One `MainActivity` / Capacitor config for the whole suite
- One shared AI service layer (Genkit + Gemini, Groq for Spark/Vix) — no
  server actions, no relay, no WebSocket anywhere
- Shared shadcn/ui + Tailwind design system across all modules

## Project structure

```
vicious-suite/
├── www/                  ← built Capacitor shell (what ships in the APK)
│   ├── index.html          ← tab shell (loads Æther/Spark/Script as iframes)
│   ├── aether.html         ← Æther screen
│   ├── spark.html          ← Spark screen
│   └── script.html         ← Script screen
├── modules/               ← source for each Next.js module
│   ├── archi/                ← Archi source
│   ├── droit/                ← DroitForge source
│   ├── offline/              ← Offline source
│   ├── vex/                  ← Vex source
│   ├── script.html           ← Script module source
│   └── spark.html            ← Spark module source
├── lib/
│   └── vix-fallback/       ← shared Groq/LLaMA fallback used by all modules
├── android/                ← Capacitor-generated native project
├── capacitor.config.json
└── package.json
```

## Tech Stack

- Next.js (App Router), static export per module
- Capacitor (Android)
- Genkit + Gemini 2.5 Flash
- Groq (Spark, Script, Vix fallback)
- Tailwind CSS + shadcn/ui + Radix UI
- TypeScript

## Requirements

- Node.js and npm/yarn
- Android SDK / Gradle (Termux or Android Studio)

## Building (Termux)

```bash
export JAVA_HOME=/data/data/com.termux/files/usr/lib/jvm/java-21-openjdk
cd vicious-suite/android
./gradlew assembleDebug
```

The built APK will be under `android/app/build/outputs/apk/debug/`.
