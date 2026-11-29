// Runs Python (pandas, scikit-learn, statsmodels) inside the browser with Pyodide,
// off the main thread. The dataset is written to Pyodide's in-memory filesystem,
// so it never leaves the device.
//
// This file is deliberately NOT bundled by Next.js. Turbopack turns every
// `new Worker(...)` into a classic worker that loads its chunks with importScripts,
// even when `{ type: "module" }` is passed. Pyodide 314+ refuses to start in a
// classic worker ("Classic web workers are not supported"). So scripts/sync-python.mjs
// copies this file (and Comlink) to public/py/ as-is, and python.ts starts it as a
// real module worker.
import * as Comlink from "./comlink.mjs";

let pyodide = null;
let booting = null;
const sourceCache = new Map();

// Every asset this worker needs sits next to it in public/py/, so resolving
// against the worker's own URL works with or without a base path.
async function fetchText(path) {
  const cached = sourceCache.get(path);
  if (cached) return cached;
  const res = await fetch(new URL(path, import.meta.url));
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  const text = await res.text();
  sourceCache.set(path, text);
  return text;
}

async function boot(indexURL, onStatus) {
  onStatus?.("Downloading the Python runtime…");
  const mod = await import(`${indexURL}pyodide.mjs`);
  const py = await mod.loadPyodide({ indexURL });
  onStatus?.("Loading pandas, scikit-learn and statsmodels…");
  await py.loadPackage(["numpy", "pandas", "scikit-learn", "statsmodels"], {
    messageCallback: (m) => {
      if (/^Loading /.test(m)) onStatus?.(m.length > 80 ? `${m.slice(0, 77)}…` : m);
    },
  });
  py.FS.mkdirTree("/provlepsi/data");
  py.FS.writeFile("/provlepsi/provlepsi_runner.py", await fetchText("./provlepsi_runner.py"));
  py.runPython("import sys\nsys.path.insert(0, '/provlepsi')\nimport provlepsi_runner");
  pyodide = py;
  const versions = py.runPython(
    "import pandas, sklearn, sys; f'Python {sys.version.split()[0]} · pandas {pandas.__version__} · scikit-learn {sklearn.__version__}'",
  );
  onStatus?.("Python is ready");
  return versions;
}

const api = {
  async init(indexURL, onStatus) {
    if (!booting) {
      booting = boot(indexURL, onStatus).catch((e) => {
        booting = null;
        throw e;
      });
    }
    return booting;
  },

  async run(modelFile, csv, config) {
    if (!pyodide) throw new Error("Python is still loading.");
    const path = "/provlepsi/data/dataset.csv";
    pyodide.FS.writeFile(path, csv);
    const source = await fetchText(`./models/${modelFile}`);
    const runner = pyodide.pyimport("provlepsi_runner");
    return runner.run_model_json(source, JSON.stringify({ ...config, csv_path: path }), modelFile);
  },

  async predict(sessionId, entry) {
    if (!pyodide) throw new Error("Python is still loading.");
    return pyodide.pyimport("provlepsi_runner").predict_json(sessionId, JSON.stringify(entry));
  },
};

Comlink.expose(api);
