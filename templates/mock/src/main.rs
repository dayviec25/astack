use axum::{
    Json, Router,
    body::Bytes,
    extract::{Query, State},
    http::{HeaderMap, Method, StatusCode, Uri},
    response::{IntoResponse, Response},
    routing::{get, post},
};
use clap::Parser;
use rusqlite::{Connection, functions::FunctionFlags, types::ValueRef};
use serde::Deserialize;
use serde_json::{Map, Value, json};
use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
    sync::{
        Arc, Mutex, MutexGuard,
        atomic::{AtomicI64, Ordering},
    },
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};

const JOURNAL_CAP: usize = 1000;

#[derive(Parser)]
#[command(name = "astack-mock", about = "Scenario-driven mock API on in-memory SQLite")]
struct Args {
    #[arg(long, default_value = "mock", help = "Directory holding openapi.yaml and scenarios/")]
    dir: PathBuf,
    #[arg(long, default_value_t = 8787)]
    port: u16,
    #[arg(long, default_value = "default")]
    scenario: String,
    #[arg(long, help = "Frozen clock start (RFC 3339). Advances 1s before each write")]
    now: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Route {
    method: String,
    path: String,
    sql: Option<String>,
    #[serde(default)]
    one: bool,
    status: Option<u16>,
    body: Option<Value>,
    #[serde(default)]
    delay_ms: u64,
}

struct Scenario {
    db: Connection,
    routes: Vec<Route>,
    clock: Arc<Clock>,
}

#[derive(Default)]
struct Mock {
    active: String,
    scenarios: HashMap<String, Scenario>,
    journal: Vec<Value>,
    seq: u64,
}

struct Clock(Option<AtomicI64>);

impl Clock {
    fn now(&self) -> i64 {
        let wall = || SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_secs() as i64);
        self.0.as_ref().map_or_else(wall, |frozen| frozen.load(Ordering::SeqCst))
    }
}

#[derive(Clone)]
struct App {
    dir: PathBuf,
    mock: Arc<Mutex<Mock>>,
    frozen_at: Option<i64>,
}

impl App {
    fn lock(&self) -> MutexGuard<'_, Mock> {
        self.mock.lock().unwrap_or_else(|poisoned| poisoned.into_inner())
    }

    fn load(&self, name: &str) -> Result<Scenario, String> {
        let valid = !name.is_empty() && name.chars().all(|c| c.is_ascii_alphanumeric() || "-_@".contains(c));
        let root = self.dir.join("scenarios").join(name.split('@').next().unwrap_or_default());
        if !valid || !root.is_dir() {
            return Err(format!("unknown scenario {name}"));
        }
        let db = Connection::open_in_memory().map_err(|e| e.to_string())?;
        let clock = Arc::new(Clock(self.frozen_at.map(AtomicI64::new)));
        let now = clock.clone();
        db.create_scalar_function("mock_now", 0, FunctionFlags::SQLITE_UTF8, move |_| Ok(rfc3339(now.now())))
            .map_err(|e| e.to_string())?;
        for sql in [self.dir.join("schema.sql"), root.join("seed.sql")] {
            if let Ok(text) = fs::read_to_string(&sql) {
                db.execute_batch(&text).map_err(|e| format!("{}: {e}", sql.display()))?;
            }
        }
        let routes = match read_routes(&root)? {
            Some(routes) => routes,
            None => read_routes(&self.dir.join("scenarios/default"))?.unwrap_or_default(),
        };
        Ok(Scenario { db, routes, clock })
    }

    fn ensure(&self, mock: &mut Mock, name: &str) -> Result<(), String> {
        if !mock.scenarios.contains_key(name) {
            mock.scenarios.insert(name.to_string(), self.load(name)?);
        }
        Ok(())
    }
}

fn read_routes(root: &Path) -> Result<Option<Vec<Route>>, String> {
    let Ok(text) = fs::read_to_string(root.join("routes.json")) else { return Ok(None) };
    serde_json::from_str(&text).map(Some).map_err(|e| format!("{}/routes.json: {e}", root.display()))
}

// Days-to-civil-date conversion from Howard Hinnant's chrono-compatible algorithms.
fn rfc3339(secs: i64) -> String {
    let (days, rem) = (secs.div_euclid(86_400), secs.rem_euclid(86_400));
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let day = doy - (153 * mp + 2) / 5 + 1;
    let month = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = yoe + era * 400 + i64::from(month <= 2);
    format!("{year:04}-{month:02}-{day:02}T{:02}:{:02}:{:02}Z", rem / 3600, rem % 3600 / 60, rem % 60)
}

fn match_path(pattern: &str, path: &str) -> Option<Map<String, Value>> {
    let mut params = Map::new();
    let mut want = pattern.trim_matches('/').split('/');
    let mut got = path.trim_matches('/').split('/');
    loop {
        match (want.next(), got.next()) {
            (Some("*"), _) | (None, None) => return Some(params),
            (Some(w), Some(g)) if w.starts_with(':') => {
                params.insert(w[1..].to_string(), scalar(g));
            }
            (Some(w), Some(g)) if w == g => {}
            _ => return None,
        }
    }
}

fn scalar(raw: &str) -> Value {
    raw.parse::<i64>().map_or_else(|_| Value::String(raw.to_string()), Value::from)
}

fn run_sql(db: &Connection, sql: &str, params: &Map<String, Value>) -> rusqlite::Result<Vec<Value>> {
    let mut stmt = db.prepare(sql)?;
    for i in 1..=stmt.parameter_count() {
        let name = stmt.parameter_name(i).unwrap_or_default().trim_start_matches([':', '@', '$']);
        match params.get(name).unwrap_or(&Value::Null) {
            Value::Null => stmt.raw_bind_parameter(i, rusqlite::types::Null)?,
            Value::Bool(b) => stmt.raw_bind_parameter(i, b)?,
            Value::Number(n) if n.is_i64() => stmt.raw_bind_parameter(i, n.as_i64())?,
            Value::Number(n) => stmt.raw_bind_parameter(i, n.as_f64())?,
            Value::String(s) => stmt.raw_bind_parameter(i, s)?,
            other => stmt.raw_bind_parameter(i, other.to_string())?,
        }
    }
    let columns: Vec<String> = stmt.column_names().into_iter().map(String::from).collect();
    let mut rows = stmt.raw_query();
    let mut out = Vec::new();
    while let Some(row) = rows.next()? {
        let mut obj = Map::new();
        for (i, column) in columns.iter().enumerate() {
            let value = match row.get_ref(i)? {
                ValueRef::Null => Value::Null,
                ValueRef::Integer(n) => n.into(),
                ValueRef::Real(f) => f.into(),
                ValueRef::Text(t) | ValueRef::Blob(t) => String::from_utf8_lossy(t).into(),
            };
            obj.insert(column.clone(), value);
        }
        out.push(Value::Object(obj));
    }
    Ok(out)
}

fn reply(status: u16, body: Value) -> Response {
    let status = StatusCode::from_u16(status).unwrap_or(StatusCode::INTERNAL_SERVER_ERROR);
    if body.is_null() || status == StatusCode::NO_CONTENT {
        status.into_response()
    } else {
        (status, Json(body)).into_response()
    }
}

fn scenario_header(headers: &HeaderMap) -> Option<String> {
    headers.get("x-mock-scenario").and_then(|v| v.to_str().ok()).map(String::from)
}

fn resolve(scenario: &Scenario, method: &Method, path: &str, params: Map<String, Value>) -> (u16, Value, u64) {
    for route in &scenario.routes {
        if route.method != "*" && !route.method.eq_ignore_ascii_case(method.as_str()) {
            continue;
        }
        let Some(captures) = match_path(&route.path, path) else { continue };
        let Some(sql) = &route.sql else {
            let body = route.body.clone().unwrap_or(Value::Null);
            return (route.status.unwrap_or(200), body, route.delay_ms);
        };
        let mut all = params;
        all.extend(captures);
        if let (Some(frozen), false) = (&scenario.clock.0, *method == Method::GET) {
            frozen.fetch_add(1, Ordering::SeqCst);
        }
        let result = run_sql(&scenario.db, sql, &all);
        let (status, body) = match result {
            Ok(rows) if route.one => match rows.into_iter().next() {
                Some(row) => (route.status.unwrap_or(200), row),
                None => (404, json!({ "error": "not found" })),
            },
            Ok(rows) => (route.status.unwrap_or(200), Value::Array(rows)),
            Err(e) => (500, json!({ "error": e.to_string() })),
        };
        return (status, body, route.delay_ms);
    }
    (404, json!({ "error": "no route", "method": method.as_str(), "path": path }), 0)
}

fn parse_body(body: &Bytes) -> Value {
    if body.is_empty() {
        return Value::Null;
    }
    serde_json::from_slice(body).unwrap_or_else(|_| String::from_utf8_lossy(body).into())
}

async fn handle(
    State(app): State<App>,
    method: Method,
    uri: Uri,
    headers: HeaderMap,
    Query(query): Query<HashMap<String, String>>,
    body: Bytes,
) -> Response {
    let started = Instant::now();
    let path = uri.path().to_string();
    let body_json = parse_body(&body);
    let mut params: Map<String, Value> = query.iter().map(|(k, v)| (k.clone(), scalar(v))).collect();
    if let Value::Object(fields) = &body_json {
        params.extend(fields.clone());
    }
    let (scenario, (status, body, delay_ms)) = {
        let mut mock = app.lock();
        let name = scenario_header(&headers).unwrap_or_else(|| mock.active.clone());
        let outcome = match app.ensure(&mut mock, &name) {
            Ok(()) => resolve(&mock.scenarios[&name], &method, &path, params),
            Err(e) => (404, json!({ "error": e }), 0),
        };
        (name, outcome)
    };
    tokio::time::sleep(Duration::from_millis(delay_ms)).await;
    let mut mock = app.lock();
    mock.seq += 1;
    let entry = json!({
        "seq": mock.seq,
        "scenario": scenario,
        "method": method.as_str(),
        "path": path,
        "query": uri.query(),
        "status": status,
        "ms": started.elapsed().as_millis() as u64,
        "body": body_json,
    });
    mock.journal.push(entry);
    if mock.journal.len() > JOURNAL_CAP {
        mock.journal.remove(0);
    }
    reply(status, body)
}

async fn get_scenario(State(app): State<App>) -> Response {
    let mut available: Vec<String> = fs::read_dir(app.dir.join("scenarios"))
        .map(|entries| {
            entries
                .flatten()
                .filter(|e| e.path().is_dir())
                .map(|e| e.file_name().to_string_lossy().into_owned())
                .collect()
        })
        .unwrap_or_default();
    available.sort();
    reply(200, json!({ "active": app.lock().active, "available": available }))
}

async fn set_scenario(State(app): State<App>, Json(req): Json<Value>) -> Response {
    let name = req["name"].as_str().unwrap_or_default();
    reload(&app, name, true)
}

async fn reset(State(app): State<App>, headers: HeaderMap) -> Response {
    let name = scenario_header(&headers).unwrap_or_else(|| app.lock().active.clone());
    reload(&app, &name, false)
}

fn reload(app: &App, name: &str, activate: bool) -> Response {
    match app.load(name) {
        Ok(scenario) => {
            let mut mock = app.lock();
            mock.scenarios.insert(name.to_string(), scenario);
            if activate {
                mock.active = name.to_string();
            }
            reply(200, json!({ "active": mock.active, "seeded": name }))
        }
        Err(e) => reply(404, json!({ "error": e })),
    }
}

async fn list_requests(State(app): State<App>, Query(q): Query<HashMap<String, String>>) -> Response {
    let limit = q.get("limit").and_then(|l| l.parse().ok()).unwrap_or(50);
    let mock = app.lock();
    let start = mock.journal.len().saturating_sub(limit);
    reply(200, Value::Array(mock.journal[start..].to_vec()))
}

async fn clear_requests(State(app): State<App>) -> Response {
    app.lock().journal.clear();
    reply(200, json!({ "cleared": true }))
}

async fn query_db(State(app): State<App>, headers: HeaderMap, Query(q): Query<HashMap<String, String>>) -> Response {
    let mut mock = app.lock();
    let name = scenario_header(&headers).unwrap_or_else(|| mock.active.clone());
    if let Err(e) = app.ensure(&mut mock, &name) {
        return reply(404, json!({ "error": e }));
    }
    let tables = "SELECT name, sql FROM sqlite_schema WHERE type = 'table' ORDER BY name";
    match run_sql(&mock.scenarios[&name].db, q.get("sql").map_or(tables, String::as_str), &Map::new()) {
        Ok(rows) => reply(200, json!({ "scenario": name, "rows": rows })),
        Err(e) => reply(400, json!({ "error": e.to_string() })),
    }
}

#[tokio::main]
async fn main() {
    let args = Args::parse();
    let frozen_at = args.now.as_ref().map(|ts| {
        Connection::open_in_memory()
            .and_then(|db| db.query_row("SELECT unixepoch(?1)", [ts], |row| row.get::<_, Option<i64>>(0)))
            .ok()
            .flatten()
            .unwrap_or_else(|| panic!("--now {ts} is not RFC 3339"))
    });
    let app = App {
        dir: args.dir.clone(),
        mock: Arc::new(Mutex::new(Mock { active: args.scenario.clone(), ..Mock::default() })),
        frozen_at,
    };
    let initial = app.load(&args.scenario).unwrap_or_else(|e| panic!("{e}"));
    app.lock().scenarios.insert(args.scenario.clone(), initial);
    let router = Router::new()
        .route("/__mock/scenario", get(get_scenario).post(set_scenario))
        .route("/__mock/reset", post(reset))
        .route("/__mock/requests", get(list_requests).delete(clear_requests))
        .route("/__mock/db", get(query_db))
        .fallback(handle)
        .with_state(app);
    let addr = format!("127.0.0.1:{}", args.port);
    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap_or_else(|e| panic!("bind {addr}: {e}"));
    println!("astack-mock on http://{addr} scenario={} dir={}", args.scenario, args.dir.display());
    axum::serve(listener, router).await.unwrap_or_else(|e| panic!("serve: {e}"));
}
