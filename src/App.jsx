import { useEffect, useRef, useState } from 'react';
import shell from './shell.html?raw';

const fallbackStages = [
  'Multi-department hospital', 'Smart source segregation', 'QR / RFID traceability',
  'AI dispatch & collection', 'Controlled decontamination', 'CNN vision inspection',
  'NIR + robotic separation', 'Reprocessing & QC laboratory', 'Polymer product forge', 'Circular products & return'
];

const INITIAL_EXPORT = {
  open: false,
  status: 'idle',
  progress: 0,
  resolution: '1080p',
  message: '',
  error: '',
  videoUrl: '',
  fileName: '',
  sizeLabel: ''
};

// Vite serves everything inside /public as a static file. Passing a /public
// JavaScript path directly to FFmpeg makes its worker attempt a module import
// that Vite's import-analysis rejects. Fetch the static assets and hand FFmpeg
// same-origin Blob URLs instead (the same strategy used by @ffmpeg/util).
async function publicAssetToBlobURL(path, mimeType, label) {
  let response;
  try {
    response = await fetch(path, { cache: 'no-store' });
  } catch (error) {
    throw new Error(`Could not fetch the local ${label}: ${error?.message || String(error)}`);
  }
  if (!response.ok) {
    throw new Error(`Could not load ${label} (${response.status}). Restart the app using start-windows.bat so the FFmpeg assets are copied into public/ffmpeg.`);
  }
  const bytes = await response.arrayBuffer();
  if (!bytes.byteLength) throw new Error(`The local ${label} is empty. Run npm install and restart the app.`);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

function revokeExportAssetURLs(job) {
  if (!job?.assetUrls?.length) return;
  for (const url of job.assetUrls) URL.revokeObjectURL(url);
  job.assetUrls.length = 0;
}

function ExportDialog({ data, onResolution, onClose, onCancel, onStart }) {
  if (!data.open) return null;
  const busy = data.status === 'capturing' || data.status === 'encoding';
  const done = data.status === 'complete';
  const failed = data.status === 'error';
  const cancelled = data.status === 'cancelled';
  return (
    <div className="export-overlay" role="dialog" aria-modal="true" aria-labelledby="export-title">
      <div className="export-dialog">
        <div className="export-dialog-head">
          <div className="export-icon">◉</div>
          <div>
            <div className="export-eyebrow">CINEMATIC VIDEO EXPORT</div>
            <h2 id="export-title">Render the complete summit film</h2>
            <p>Capture the complete nine-stage process in chronological order, with deliberate transition time between departments.</p>
          </div>
          {!busy && <button className="export-close" onClick={onClose} aria-label="Close export window">×</button>}
        </div>

        {data.status === 'idle' && (
          <>
            <div className="export-spec-grid">
              <div><span>RUN TIME</span><strong>180 seconds</strong></div>
              <div><span>FRAME RATE</span><strong>30 FPS</strong></div>
              <div><span>FORMAT</span><strong>MP4 · H.264</strong></div>
            </div>
            <label className="export-select-label" htmlFor="export-resolution">Render resolution</label>
            <select id="export-resolution" className="export-select" value={data.resolution} onChange={(e) => onResolution(e.target.value)}>
              <option value="1080p">Full HD · 1920 × 1080 (recommended)</option>
              <option value="720p">HD · 1280 × 720 (faster render)</option>
            </select>
            <div className="export-notice"><span>✦</span><p>The full 180-second process will play in order. Capture follows rendered frames rather than wall-clock time, so a slower computer stretches the render instead of skipping process steps. Keep this tab open and visible.</p></div>
            <button className="export-primary" onClick={onStart}>Start full animation export <span>→</span></button>
          </>
        )}

        {busy && (
          <div className="export-progress-area">
            <div className="export-progress-copy">
              <div><span className="export-live-dot" />{data.status === 'capturing' ? 'CAPTURING 3D ANIMATION' : 'ENCODING H.264 MP4'}</div>
              <strong>{Math.round(data.progress)}%</strong>
            </div>
            <div className="export-progress-track"><i style={{ width: `${Math.max(2, Math.min(100, data.progress))}%` }} /></div>
            <p className="export-message">{data.message}</p>
            <div className="export-step-row">
              <span className={data.status === 'capturing' ? 'active' : 'done'}>01&nbsp; Capture scene</span>
              <span className={data.status === 'encoding' ? 'active' : ''}>02&nbsp; Encode MP4</span>
              <span>03&nbsp; Save file</span>
            </div>
            <button className="export-cancel" onClick={onCancel}>Cancel export</button>
          </div>
        )}

        {done && (
          <div className="export-complete-area">
            <div className="export-success-mark">✓</div>
            <h3>Your MP4 is ready</h3>
            <p>{data.fileName} · {data.sizeLabel} · {data.resolution} · 30 FPS</p>
            <video className="export-preview" src={data.videoUrl} controls playsInline />
            <a className="export-primary export-download-link" href={data.videoUrl} download={data.fileName || 'hospital-plastic-circularity-summit.mp4'}>Download MP4 <span>↓</span></a>
            <button className="export-secondary" onClick={onClose}>Return to 3D experience</button>
          </div>
        )}

        {failed && (
          <div className="export-error-area">
            <div className="export-error-mark">!</div>
            <h3>Export could not finish</h3>
            <p>{data.error}</p>
            <div className="export-notice"><span>↻</span><p>Try the 720p preset, keep the browser tab visible, and make sure the project is running from the Vite server. If MP4 encoding is blocked, check that the local FFmpeg assets were copied during startup.</p></div>
            <button className="export-primary" onClick={onClose}>Close</button>
          </div>
        )}

        {cancelled && (
          <div className="export-complete-area">
            <div className="export-error-mark">×</div>
            <h3>Export cancelled</h3>
            <p>The 3D experience has been restored to its previous playback position.</p>
            <button className="export-primary" onClick={onClose}>Back to experience</button>
          </div>
        )}
        <div className="export-footnote">VIDEO ONLY · NO AUDIO TRACK · H.264 / MP4 CONVERSION RUNS LOCALLY IN YOUR BROWSER</div>
      </div>
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState('loading');
  const [error, setError] = useState('');
  const [exportData, setExportData] = useState(INITIAL_EXPORT);
  const jobRef = useRef(null);
  const urlRef = useRef('');

  useEffect(() => {
    let live = true;
    const onWindowError = (event) => {
      if (!live || !event?.message) return;
      setError(event.message);
      setPhase('error');
    };
    const onUnhandled = (event) => {
      if (!live) return;
      setError(event?.reason?.stack || event?.reason?.message || String(event?.reason || 'Unhandled runtime error'));
      setPhase('error');
    };
    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandled);

    const timer = window.setTimeout(async () => {
      try {
        await import('./scene.js');
        if (live) {
          setPhase('ready');
          window.setTimeout(() => live && setPhase((p) => p === 'ready' ? 'hidden' : p), 900);
        }
      } catch (e) {
        if (live) {
          setError(e?.stack || e?.message || String(e));
          setPhase('error');
        }
      }
    }, 0);

    return () => {
      live = false;
      window.clearTimeout(timer);
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandled);
    };
  }, []);

  useEffect(() => {
    const button = document.getElementById('btn-export-mp4');
    if (!button) return undefined;
    const handleClick = () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = '';
      setExportData({ ...INITIAL_EXPORT, open: true });
    };
    button.addEventListener('click', handleClick);
    return () => button.removeEventListener('click', handleClick);
  }, []);

  useEffect(() => () => {
    if (jobRef.current?.recorder && jobRef.current.recorder.state !== 'inactive') {
      try { jobRef.current.recorder.stop(); } catch { /* already stopped */ }
    }
    jobRef.current?.ffmpeg?.terminate?.();
    revokeExportAssetURLs(jobRef.current);
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
  }, []);

  const startExport = async () => {
    if (jobRef.current) return;
    const scene = window.hospitalCircularityScene;
    if (!scene?.canvas?.captureStream) {
      setExportData((v) => ({ ...v, status: 'error', error: 'The 3D scene is not ready for capture. Reload the application and try again.' }));
      return;
    }
    if (!window.MediaRecorder) {
      setExportData((v) => ({ ...v, status: 'error', error: 'This browser does not support canvas video recording. Use the latest Chrome or Edge.' }));
      return;
    }
    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
      setExportData((v) => ({ ...v, status: 'error', error: 'No supported browser video recorder was found. Try an updated Chrome or Edge browser.' }));
      return;
    }

    const dimensions = exportData.resolution === '720p' ? { width: 1280, height: 720 } : { width: 1920, height: 1080 };
    let snapshot;
    let stream;
    let recorder;
    try {
      snapshot = scene.beginExport({ ...dimensions, duration: 180 });
      // Manual frame capture asks the browser to record only after Three.js has
      // rendered a new deterministic 30 FPS simulation frame.
      stream = scene.canvas.captureStream(0);
      const captureTrack = stream.getVideoTracks()[0];
      if (typeof captureTrack?.requestFrame === 'function') {
        scene.attachCaptureTrack(captureTrack);
      } else {
        stream.getTracks().forEach((track) => track.stop());
        stream = scene.canvas.captureStream(30);
        scene.attachCaptureTrack(null);
      }
      recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: exportData.resolution === '720p' ? 4500000 : 7000000 });
    } catch (e) {
      if (snapshot) scene.endExport(snapshot);
      setExportData((v) => ({ ...v, status: 'error', error: e?.message || 'The browser could not initialise the video recorder.' }));
      return;
    }

    const chunks = [];
    const job = { recorder, stream, snapshot, cancelled: false, ffmpeg: null, assetUrls: [], timer: null, completeHandler: null, finishScene: null };
    jobRef.current = job;
    setExportData((v) => ({ ...v, status: 'capturing', progress: 0, message: 'Playing the full 180-second, nine-stage process and capturing every rendered frame.' }));

    let sceneRestored = false;
    const finishScene = () => {
      if (sceneRestored) return;
      sceneRestored = true;
      if (job.timer) window.clearInterval(job.timer);
      window.removeEventListener('hospital-animation-complete', job.completeHandler);
      stream.getTracks().forEach((track) => track.stop());
      scene.endExport(snapshot);
    };
    job.finishScene = finishScene;

    job.completeHandler = () => {
      if (recorder.state !== 'inactive') recorder.stop();
    };
    window.addEventListener('hospital-animation-complete', job.completeHandler, { once: true });

    recorder.ondataavailable = (event) => {
      if (event.data?.size) chunks.push(event.data);
    };

    recorder.onerror = (event) => {
      job.cancelled = true;
      try { if (recorder.state !== 'inactive') recorder.stop(); } catch { /* ignore */ }
      finishScene();
      jobRef.current = null;
      setExportData((v) => ({ ...v, status: 'error', error: event?.error?.message || 'The browser stopped recording unexpectedly.' }));
    };

    recorder.onstop = async () => {
      finishScene();
      if (job.cancelled) {
        jobRef.current = null;
        return;
      }
      const webmBlob = new Blob(chunks, { type: mimeType });
      if (!webmBlob.size) {
        jobRef.current = null;
        setExportData((v) => ({ ...v, status: 'error', error: 'The recording was empty. Please retry with the 720p preset.' }));
        return;
      }
      setExportData((v) => ({ ...v, status: 'encoding', progress: 76, message: `Recording captured (${(webmBlob.size / 1048576).toFixed(1)} MB). Converting to H.264 MP4.` }));
      try {
        const { FFmpeg } = await import('@ffmpeg/ffmpeg');
        if (job.cancelled) return;
        const ffmpeg = new FFmpeg();
        job.ffmpeg = ffmpeg;
        ffmpeg.on('progress', ({ progress }) => {
          if (!job.cancelled) setExportData((v) => ({ ...v, progress: Math.max(v.progress, 82 + Math.min(1, Math.max(0, progress || 0)) * 15), message: 'Encoding video and preparing the MP4 for download.' }));
        });
        ffmpeg.on('log', ({ message }) => {
          const match = message.match(/time=(\d+):(\d+):([\d.]+)/);
          if (match && !job.cancelled) {
            const seconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
            const estimated = 82 + Math.min(1, seconds / 180) * 15;
            setExportData((v) => ({ ...v, progress: Math.max(v.progress, estimated), message: 'Encoding the complete process film into H.264 MP4.' }));
          }
        });
        const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
        const coreAsset = new URL(`${base}ffmpeg/ffmpeg-core.js`, window.location.href).toString();
        const wasmAsset = new URL(`${base}ffmpeg/ffmpeg-core.wasm`, window.location.href).toString();
        setExportData((v) => ({ ...v, progress: Math.max(v.progress, 78), message: 'Loading the local FFmpeg encoder and preparing the video file.' }));
        const assetResults = await Promise.allSettled([
          publicAssetToBlobURL(coreAsset, 'text/javascript', 'FFmpeg core module'),
          publicAssetToBlobURL(wasmAsset, 'application/wasm', 'FFmpeg WebAssembly binary')
        ]);
        for (const result of assetResults) {
          if (result.status === 'fulfilled') job.assetUrls.push(result.value);
        }
        const assetFailure = assetResults.find((result) => result.status === 'rejected');
        if (assetFailure) throw assetFailure.reason;
        const [coreURL, wasmURL] = job.assetUrls;
        await ffmpeg.load({ coreURL, wasmURL });
        setExportData((v) => ({ ...v, progress: Math.max(v.progress, 82), message: 'Converting the recorded animation to H.264 MP4.' }));
        if (job.cancelled) { ffmpeg.terminate(); revokeExportAssetURLs(job); return; }
        await ffmpeg.writeFile('summit-film.webm', new Uint8Array(await webmBlob.arrayBuffer()));
        const exitCode = await ffmpeg.exec([
          '-i', 'summit-film.webm',
          '-map', '0:v:0',
          '-an',
          '-vf', 'fps=30',
          '-c:v', 'libx264',
          '-preset', 'ultrafast',
          '-tune', 'fastdecode',
          '-crf', '22',
          '-threads', '1',
          '-pix_fmt', 'yuv420p',
          '-r', '30',
          '-movflags', '+faststart',
          '-metadata', 'title=From Red Bag to Resource — AI-Optimized Hospital Plastic Waste Circularity',
          '-metadata', 'artist=ITM Skills University · Global Summit 3D Experience',
          '-metadata', 'comment=Illustrative research process visualisation; verify all operating parameters against approved facility SOPs.',
          'hospital-plastic-circularity-summit.mp4'
        ]);
        if (exitCode !== 0) throw new Error(`FFmpeg exited with code ${exitCode}.`);
        if (job.cancelled) { ffmpeg.terminate(); return; }
        setExportData((v) => ({ ...v, progress: 98, message: 'Finalising the MP4 file and preparing the download.' }));
        const output = await ffmpeg.readFile('hospital-plastic-circularity-summit.mp4');
        const outputBytes = output instanceof Uint8Array ? output : new Uint8Array(output);
        if (outputBytes.length < 12 || String.fromCharCode(...outputBytes.slice(4, 8)) !== 'ftyp') {
          throw new Error('The encoder returned an invalid MP4 container. Please retry the export.');
        }
        // Copy into an owned ArrayBuffer so Blob creation is safe across browsers.
        const ownedBytes = new Uint8Array(outputBytes.length); ownedBytes.set(outputBytes);
        const mp4Blob = new Blob([ownedBytes.buffer], { type: 'video/mp4' });
        const url = URL.createObjectURL(mp4Blob);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        const fileName = 'hospital-plastic-circularity-summit.mp4';
        const sizeLabel = `${(mp4Blob.size / 1048576).toFixed(1)} MB`;
        ffmpeg.terminate();
        revokeExportAssetURLs(job);
        jobRef.current = null;
        setExportData((v) => ({ ...v, status: 'complete', progress: 100, message: 'MP4 export complete.', videoUrl: url, fileName, sizeLabel }));
      } catch (e) {
        if (job.cancelled) {
          try { job.ffmpeg?.terminate?.(); } catch { /* worker may already be terminated */ }
          revokeExportAssetURLs(job);
          if (jobRef.current === job) jobRef.current = null;
          return;
        }
        try { job.ffmpeg?.terminate?.(); } catch { /* worker may already be terminated */ }
        revokeExportAssetURLs(job);
        jobRef.current = null;
        setExportData((v) => ({ ...v, status: 'error', error: `MP4 conversion failed: ${e?.message || String(e)}. The recording is preserved only for this session; fix the FFmpeg worker/cache issue or retry at 720p.` }));
      }
    };

    job.timer = window.setInterval(() => {
      if (job.cancelled) return;
      const progress = scene.getProgress?.() ?? 0;
      setExportData((v) => ({ ...v, progress: Math.min(75, progress * 75), message: `Recording the complete process · ${Math.min(180, Math.floor(progress * 180))} seconds of timeline completed.` }));
    }, 500);
    try {
      recorder.start(1000);
    } catch (e) {
      job.cancelled = true;
      finishScene();
      jobRef.current = null;
      setExportData((v) => ({ ...v, status: 'error', error: e?.message || 'The browser could not begin recording.' }));
    }
  };

  const cancelExport = () => {
    const job = jobRef.current;
    if (!job) return;
    job.cancelled = true;
    if (job.recorder && job.recorder.state !== 'inactive') {
      try { job.recorder.stop(); } catch { /* already stopped */ }
    } else {
      job.finishScene?.();
      if (job.ffmpeg) job.ffmpeg.terminate();
      revokeExportAssetURLs(job);
      if (job.timer) window.clearInterval(job.timer);
      jobRef.current = null;
    }
    setExportData((v) => ({ ...v, status: 'cancelled', progress: 0, message: '' }));
  };

  const closeExport = () => {
    if (jobRef.current) return;
    setExportData((v) => ({ ...INITIAL_EXPORT, resolution: v.resolution }));
  };


  return (
    <>
      <div className="scene-shell" dangerouslySetInnerHTML={{ __html: shell }} />
      {phase !== 'hidden' && (
        <div className={`boot-overlay ${phase === 'ready' ? 'is-ready' : ''} ${phase === 'error' ? 'has-error' : ''}`} role="status" aria-live="polite">
          <div className="boot-card">
            {phase === 'error' ? (
              <>
                <h2>3D scene could not start</h2>
                <p>The application stayed visible rather than leaving you with a blank screen. This usually means WebGL is disabled or the graphics driver could not create a rendering context.</p>
                <div className="boot-error">{error || 'Unknown startup error'}</div>
                <div className="fallback-flow">{fallbackStages.map((stage) => <span key={stage}>{stage}</span>)}</div>
                <button className="boot-button" onClick={() => window.location.reload()}>Retry 3D scene</button>
              </>
            ) : (
              <>
                <h2>{phase === 'ready' ? '3D experience ready' : 'Preparing the Global Summit 3D experience'}</h2>
                <p>Loading the bundled Three.js scene, hospital campus, animated staff, smart bins, logistics, AI sorting, QC and circular manufacturing.</p>
                <div className="boot-progress"><i /></div>
              </>
            )}
          </div>
        </div>
      )}
      <ExportDialog
        data={exportData}
        onResolution={(resolution) => setExportData((v) => ({ ...v, resolution }))}
        onClose={closeExport}
        onCancel={cancelExport}
        onStart={startExport}
      />
    </>
  );
}
