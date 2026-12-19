import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_BASE } from "./data/dataset.js";
import { buildGraph } from "./core/graph.js";
import { runCase } from "./core/dfs.js";
import { clamp, fmtInt, parseSizes, tick } from "./utils/format.js";

import Navbar from "./components/Navbar.jsx";
import SiteFooter from "./components/SiteFooter.jsx";
import Toast from "./components/Toast.jsx";
import HomePage from "./pages/HomePage.jsx";
import TestingPage from "./pages/TestingPage.jsx";
import AnalysisPage from "./pages/AnalysisPage.jsx";

const DEFAULT_SIZES = "1, 10, 20, 50, 100, 250, 500, 1000, 2500, 5000, 10000";
const BOOT_SIZES = "1, 10, 20, 50, 100, 250, 500, 1000, 2500";

const VALID_ROUTES = new Set(["/", "/testing", "/analisis"]);

function readRoute() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return VALID_ROUTES.has(path) ? path : "/";
}

export default function App() {
  const [route, setRoute] = useState(readRoute);

  // Control states
  const [algo, setAlgo] = useState("both");
  const [nValue, setNValue] = useState(String(SAMPLE_BASE.length));
  const [scenario, setScenario] = useState("avg");
  const [startBase, setStartBase] = useState(0);
  const [radiusKm, setRadiusKm] = useState("15");
  const [k, setK] = useState("5");
  const [reps, setReps] = useState("5");
  const [sizesText, setSizesText] = useState(DEFAULT_SIZES);

  // Results & current run state
  const [results, setResults] = useState([]);
  const [currentRun, setCurrentRun] = useState({
    graph: null,
    order: [],
    rank: null,
    row: null,
  });

  // UI state
  const [focus, setFocus] = useState(true);
  const [animState, setAnimState] = useState({ id: 0, animate: false });
  const [running, setRunning] = useState(false);
  const [isBenching, setIsBenching] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busyText, setBusyText] = useState("");
  const [resizeVersion, setResizeVersion] = useState(0);

  // Chart state
  const [chartScenario, setChartScenario] = useState("avg");
  const [chartMetric, setChartMetric] = useState("time");
  const [chartLog, setChartLog] = useState(false);

  // Toast state
  const [toast, setToast] = useState({ message: "", bad: false, show: false });
  const toastTimerRef = useRef(null);

  // Refs to prevent stale closures & manage async runs
  const runningRef = useRef(false);
  const stopRef = useRef(false);
  const bootedRef = useRef(false);

  const navigate = useCallback((to) => {
    const target = VALID_ROUTES.has(to) ? to : "/";
    if (window.location.pathname !== target) {
      window.history.pushState({}, "", target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(readRoute());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const showToast = useCallback((message, bad = false) => {
    setToast({ message, bad, show: true });
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((t) => ({ ...t, show: false }));
    }, 5200);
  }, []);

  const upsertResult = useCallback((newRow) => {
    setResults((prev) => {
      const idx = prev.findIndex(
        (r) => r.scenario === newRow.scenario && r.n === newRow.n
      );
      if (idx >= 0) {
        const copy = prev.slice();
        copy[idx] = newRow;
        return copy;
      }
      return [...prev, newRow];
    });
  }, []);

  const currentParams = useCallback(
    (overrides = {}) => ({
      n: clamp(overrides.nValue ?? nValue, 1, 10000, 42),
      radiusKm: clamp(overrides.radiusKm ?? radiusKm, 1, 200, 15),
      k: clamp(overrides.k ?? k, 1, 8, 5),
      reps: clamp(overrides.reps ?? reps, 1, 15, 5),
      scenario: overrides.scenario ?? scenario,
      algo: overrides.algo ?? algo,
      startBase: overrides.startBase ?? startBase,
    }),
    [nValue, radiusKm, k, reps, scenario, algo, startBase]
  );

  const executeSingle = useCallback(
    async (overrides = {}) => {
      if (runningRef.current) return;
      const p = currentParams(overrides);
      runningRef.current = true;
      setRunning(true);
      setIsBenching(false);
      setBusyText("Menyusun graf dan mengukur…");
      await tick();
      try {
        const g = buildGraph({
          base: SAMPLE_BASE,
          n: Math.max(p.n, 1),
          scenario: p.scenario,
          startBase: p.startBase,
          radiusKm: p.radiusKm,
          k: p.k,
        });
        const { row, order } = runCase(g, p.algo, p.reps);
        upsertResult(row);
        const rank = new Int32Array(g.n).fill(-1);
        order.forEach((v, i) => {
          rank[v] = i;
        });
        setCurrentRun({ graph: g, order, rank, row });
        setAnimState((s) => ({ id: s.id + 1, animate: false }));
      } catch (e) {
        showToast(e.message || String(e), true);
      } finally {
        runningRef.current = false;
        setRunning(false);
        setProgress(0);
      }
    },
    [currentParams, upsertResult, showToast]
  );

  const executeBench = useCallback(
    async (customSizesText) => {
      if (runningRef.current) return;
      const p = currentParams();
      const sizes = parseSizes(customSizesText ?? sizesText);
      if (!sizes.length) {
        showToast(
          "Isi daftar ukuran dengan angka 1 sampai 10000, dipisah koma.",
          true
        );
        return;
      }
      stopRef.current = false;
      runningRef.current = true;
      setRunning(true);
      setIsBenching(true);
      setProgress(0);
      setBusyText("");
      try {
        for (let i = 0; i < sizes.length; i++) {
          if (stopRef.current) break;
          setProgress((i / sizes.length) * 100);
          setBusyText(
            `Mengukur n = ${fmtInt(sizes[i])} (${i + 1} dari ${sizes.length})`
          );
          await tick();
          try {
            const g = buildGraph({
              base: SAMPLE_BASE,
              n: Math.max(sizes[i], 1),
              scenario: p.scenario,
              startBase: p.startBase,
              radiusKm: p.radiusKm,
              k: p.k,
            });
            const { row } = runCase(g, p.algo, p.reps);
            upsertResult(row);
          } catch (e) {
            showToast(e.message || String(e), true);
            break;
          }
        }
        setProgress(100);
      } finally {
        runningRef.current = false;
        setRunning(false);
        setIsBenching(false);
        setProgress(0);
      }
    },
    [currentParams, sizesText, upsertResult, showToast]
  );

  // Lazy-boot testing benchmark the first time /testing is visited
  useEffect(() => {
    if (route !== "/testing") return;
    if (bootedRef.current) {
      setResizeVersion((v) => v + 1);
      return;
    }
    bootedRef.current = true;
    (async () => {
      await executeSingle({ nValue: String(SAMPLE_BASE.length) });
      await executeBench(BOOT_SIZES);
    })();
  }, [route, executeSingle, executeBench]);

  // Window resize listener
  useEffect(() => {
    let rt;
    const onResize = () => {
      clearTimeout(rt);
      rt = setTimeout(() => setResizeVersion((v) => v + 1), 120);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(rt);
    };
  }, []);

  const handleScenarioChange = (nextScenario) => {
    setScenario(nextScenario);
    setChartScenario(nextScenario);
    executeSingle({ scenario: nextScenario });
  };

  const handleStartChange = (nextStart) => {
    setStartBase(nextStart);
    executeSingle({ startBase: nextStart });
  };

  const handleSelectCityFromHome = (firstBaseIdx) => {
    setStartBase(firstBaseIdx);
    setScenario("avg");
    setChartScenario("avg");
    setNValue(String(SAMPLE_BASE.length));
    navigate("/testing");
    if (bootedRef.current) {
      executeSingle({
        nValue: String(SAMPLE_BASE.length),
        scenario: "avg",
        startBase: firstBaseIdx,
      });
    } else {
      bootedRef.current = true;
      (async () => {
        await executeSingle({
          nValue: String(SAMPLE_BASE.length),
          scenario: "avg",
          startBase: firstBaseIdx,
        });
        await executeBench(BOOT_SIZES);
      })();
    }
  };

  return (
    <div className="app-shell">
      <Navbar route={route} onNavigate={navigate} />

      <main className="app-main">
        {route === "/" && (
          <HomePage
            onNavigate={navigate}
            onSelectCity={handleSelectCityFromHome}
          />
        )}

        {route === "/testing" && (
          <TestingPage
            onNavigate={navigate}
            controlProps={{
              algo,
              onAlgoChange: setAlgo,
              nValue,
              onNChange: setNValue,
              scenario,
              onScenarioChange: handleScenarioChange,
              startBase,
              onStartChange: handleStartChange,
              base: SAMPLE_BASE,
              radiusKm,
              onRadiusChange: setRadiusKm,
              k,
              onKChange: setK,
              reps,
              onRepsChange: setReps,
              sizesText,
              onSizesChange: setSizesText,
              running,
              isBenching,
              progress,
              busyText,
              onRunSingle: () => executeSingle(),
              onRunBench: () => executeBench(),
              onStopBench: () => {
                stopRef.current = true;
              },
            }}
            mapProps={{
              graph: currentRun.graph,
              order: currentRun.order,
              rank: currentRun.rank,
              row: currentRun.row,
              focus,
              onToggleFocus: () => setFocus((f) => !f),
              animState,
              onReplayAnim: () =>
                setAnimState((s) => ({ id: s.id + 1, animate: true })),
              onPickStart: handleStartChange,
              onToast: showToast,
              resizeVersion,
            }}
            currentRun={currentRun}
            reps={reps}
            results={results}
            onClearResults={() => setResults([])}
            onToast={showToast}
            chartScenario={chartScenario}
            onChartScenarioChange={setChartScenario}
            chartMetric={chartMetric}
            onChartMetricChange={setChartMetric}
            chartLog={chartLog}
            onChartLogChange={setChartLog}
            resizeVersion={resizeVersion}
          />
        )}

        {route === "/analisis" && <AnalysisPage onNavigate={navigate} />}
      </main>

      <SiteFooter onNavigate={navigate} />

      <Toast message={toast.message} bad={toast.bad} show={toast.show} />
    </div>
  );
}
