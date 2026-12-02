<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 450" width="100%" height="100%">
  <defs>
    <style>
      .bg { fill: #0d1117; }
      .box { fill: #161b22; stroke: #30363d; stroke-width: 1.5; rx: 8; ry: 8; }
      .box-accent { fill: #161b22; stroke: #3fb950; stroke-width: 1.5; rx: 8; ry: 8; }
      .box-warn { fill: #161b22; stroke: #d29922; stroke-width: 1.5; rx: 8; ry: 8; }
      .box-danger { fill: #161b22; stroke: #f85149; stroke-width: 1.5; rx: 8; ry: 8; }
      .box-info { fill: #161b22; stroke: #58a6ff; stroke-width: 1.5; rx: 8; ry: 8; }
      .title { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 600; fill: #f0f6fc; text-anchor: middle; }
      .subtitle { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 11px; fill: #8b949e; text-anchor: middle; }
      .edge { stroke: #8b949e; stroke-width: 1.5; fill: none; }
      .edge-label { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 10.5px; fill: #8b949e; text-anchor: middle; }
    </style>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#8b949e" />
    </marker>
  </defs>

  <!-- Canvas Background -->
  <rect width="820" height="450" class="bg" rx="12" ry="12" />

  <!-- Nodes -->
  <!-- Presentation Layer -->
  <rect x="60" y="25" width="230" height="58" class="box-info" />
  <text x="175" y="50" class="title">React + TypeScript UI</text>
  <text x="175" y="68" class="subtitle">Presentation Layer</text>

  <!-- FastAPI Server -->
  <rect x="60" y="135" width="230" height="66" class="box-accent" />
  <text x="175" y="162" class="title">FastAPI Server</text>
  <text x="175" y="180" class="subtitle">Routers, Auth (JWT/Argon2), Schemas</text>

  <!-- PostgreSQL Database -->
  <rect x="490" y="135" width="250" height="66" class="box-info" />
  <text x="615" y="162" class="title">PostgreSQL Database</text>
  <text x="615" y="180" class="subtitle">SQLAlchemy ORM + Alembic Migrations</text>

  <!-- Redis + RQ Queue -->
  <rect x="60" y="255" width="230" height="66" class="box-warn" />
  <text x="175" y="282" class="title">Redis + RQ Queue</text>
  <text x="175" y="300" class="subtitle">Async Jobs, Retries &amp; Failed Registry</text>

  <!-- RQ Worker -->
  <rect x="490" y="255" width="250" height="66" class="box-accent" />
  <text x="615" y="282" class="title">RQ Worker</text>
  <text x="615" y="300" class="subtitle">Judge Service &amp; Code Executor</text>

  <!-- Failed-Job CLI Tool -->
  <rect x="60" y="365" width="230" height="58" class="box" />
  <text x="175" y="390" class="title">Failed-Job CLI Tool</text>
  <text x="175" y="408" class="subtitle">Operator Inspection &amp; Requeue</text>

  <!-- Docker Sandbox -->
  <rect x="490" y="365" width="250" height="58" class="box-danger" />
  <text x="615" y="390" class="title">Docker Sandbox (python:3.12)</text>
  <text x="615" y="408" class="subtitle">Isolated, No-Net, CPU/Mem/PID Limits</text>

  <!-- Edges & Labels -->
  <!-- UI -> FastAPI -->
  <line x1="175" y1="83" x2="175" y2="131" class="edge" marker-end="url(#arrow)" />
  <text x="242" y="111" class="edge-label">HTTP / JSON (JWT)</text>

  <!-- FastAPI -> PostgreSQL -->
  <line x1="290" y1="168" x2="486" y2="168" class="edge" marker-end="url(#arrow)" />
  <text x="388" y="160" class="edge-label">CRUD &amp; Pending State</text>

  <!-- FastAPI -> Redis -->
  <line x1="175" y1="201" x2="175" y2="251" class="edge" marker-end="url(#arrow)" />
  <text x="218" y="230" class="edge-label">Enqueue Job</text>

  <!-- Redis -> Worker -->
  <line x1="290" y1="288" x2="486" y2="288" class="edge" marker-end="url(#arrow)" />
  <text x="388" y="280" class="edge-label">Dequeue Job</text>

  <!-- Worker -> PostgreSQL -->
  <line x1="615" y1="255" x2="615" y2="205" class="edge" marker-end="url(#arrow)" />
  <text x="682" y="233" class="edge-label">Persist Verdict &amp; Metrics</text>

  <!-- CLI -> Redis -->
  <line x1="175" y1="365" x2="175" y2="325" class="edge" marker-end="url(#arrow)" />
  <text x="228" y="348" class="edge-label">Inspect / Requeue</text>

  <!-- Worker -> Docker -->
  <line x1="615" y1="321" x2="615" y2="361" class="edge" marker-end="url(#arrow)" />
  <text x="652" y="345" class="edge-label">docker run</text>
</svg>