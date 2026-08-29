use rusqlite::{params, Connection, Result};
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::Mutex;

#[derive(Debug, Serialize, Deserialize)]
pub struct GraphNodeRecord {
    pub id: String,
    pub node_type: String,
    pub title: String,
    pub content: String,
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
    pub z_index: i64,
    pub raw_json: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GraphLinkRecord {
    pub source_id: String,
    pub target_id: String,
    pub link_type: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SearchResult {
    pub node_id: String,
    pub title: String,
    pub snippet: String,
    pub node_type: String,
}

pub struct StorageManager {
    conn: Mutex<Connection>,
}

impl StorageManager {
    pub fn new() -> Result<Self> {
        let db_path = Self::get_db_path();
        if let Some(parent) = db_path.parent() {
            let _ = std::fs::create_dir_all(parent);
        }

        let conn = Connection::open(&db_path)?;

        // Enable WAL mode for high-concurrency local performance
        conn.execute_batch(
            "PRAGMA journal_mode = WAL;
             PRAGMA synchronous = NORMAL;
             PRAGMA foreign_keys = ON;

             CREATE TABLE IF NOT EXISTS workspaces (
                 id TEXT PRIMARY KEY,
                 name TEXT NOT NULL,
                 created_at INTEGER NOT NULL
             );

             CREATE TABLE IF NOT EXISTS graph_nodes (
                 id TEXT PRIMARY KEY,
                 workspace_id TEXT NOT NULL,
                 node_type TEXT NOT NULL,
                 title TEXT,
                 content TEXT,
                 x REAL NOT NULL,
                 y REAL NOT NULL,
                 width REAL NOT NULL,
                 height REAL NOT NULL,
                 z_index INTEGER NOT NULL,
                 raw_json TEXT NOT NULL,
                 updated_at INTEGER NOT NULL
             );

             CREATE TABLE IF NOT EXISTS graph_links (
                 source_id TEXT NOT NULL,
                 target_id TEXT NOT NULL,
                 link_type TEXT NOT NULL,
                 created_at INTEGER NOT NULL,
                 PRIMARY KEY (source_id, target_id)
             );

             CREATE VIRTUAL TABLE IF NOT EXISTS graph_nodes_fts USING fts5(
                 node_id UNINDEXED,
                 title,
                 content,
                 tokenize = 'porter unicode61'
             );",
        )?;

        Ok(Self {
            conn: Mutex::new(conn),
        })
    }

    fn get_db_path() -> PathBuf {
        let home = std::env::var_os("USERPROFILE")
            .or_else(|| std::env::var_os("HOME"))
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from("."));
        let mut path = home;
        path.push(".omnigraph");
        path.push("omnigraph.db");
        path
    }

    pub fn save_nodes(&self, workspace_id: &str, nodes: &[GraphNodeRecord]) -> Result<()> {
        let mut conn = self.conn.lock().unwrap();
        let tx = conn.transaction()?;

        tx.execute(
            "DELETE FROM graph_nodes_fts WHERE node_id IN (SELECT id FROM graph_nodes WHERE workspace_id = ?1)",
            params![workspace_id],
        )?;
        tx.execute(
            "DELETE FROM graph_nodes WHERE workspace_id = ?1",
            params![workspace_id],
        )?;

        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs() as i64;

        for node in nodes {
            tx.execute(
                "INSERT INTO graph_nodes (id, workspace_id, node_type, title, content, x, y, width, height, z_index, raw_json, updated_at)
                 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
                params![
                    node.id,
                    workspace_id,
                    node.node_type,
                    node.title,
                    node.content,
                    node.x,
                    node.y,
                    node.width,
                    node.height,
                    node.z_index,
                    node.raw_json,
                    now
                ],
            )?;

            tx.execute(
                "INSERT INTO graph_nodes_fts (node_id, title, content) VALUES (?1, ?2, ?3)",
                params![node.id, node.title, node.content],
            )?;
        }

        tx.commit()?;
        Ok(())
    }

    pub fn load_nodes(&self, workspace_id: &str) -> Result<Vec<GraphNodeRecord>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, node_type, title, content, x, y, width, height, z_index, raw_json
             FROM graph_nodes WHERE workspace_id = ?1 ORDER BY z_index ASC",
        )?;

        let rows = stmt.query_map(params![workspace_id], |row| {
            Ok(GraphNodeRecord {
                id: row.get(0)?,
                node_type: row.get(1)?,
                title: row.get(2).unwrap_or_default(),
                content: row.get(3).unwrap_or_default(),
                x: row.get(4)?,
                y: row.get(5)?,
                width: row.get(6)?,
                height: row.get(7)?,
                z_index: row.get(8)?,
                raw_json: row.get(9)?,
            })
        })?;

        let mut result = Vec::new();
        for r in rows {
            result.push(r?);
        }
        Ok(result)
    }

    pub fn save_links(&self, links: &[GraphLinkRecord]) -> Result<()> {
        let mut conn = self.conn.lock().unwrap();
        let tx = conn.transaction()?;

        let now = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs() as i64;

        for link in links {
            tx.execute(
                "INSERT OR REPLACE INTO graph_links (source_id, target_id, link_type, created_at)
                 VALUES (?1, ?2, ?3, ?4)",
                params![link.source_id, link.target_id, link.link_type, now],
            )?;
        }

        tx.commit()?;
        Ok(())
    }

    pub fn get_all_links(&self) -> Result<Vec<GraphLinkRecord>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare("SELECT source_id, target_id, link_type FROM graph_links")?;
        let rows = stmt.query_map([], |row| {
            Ok(GraphLinkRecord {
                source_id: row.get(0)?,
                target_id: row.get(1)?,
                link_type: row.get(2)?,
            })
        })?;

        let mut results = Vec::new();
        for r in rows {
            results.push(r?);
        }
        Ok(results)
    }

    pub fn search_fts(&self, query: &str) -> Result<Vec<SearchResult>> {
        let conn = self.conn.lock().unwrap();
        let formatted_query = format!("{}*", query.trim());
        let mut stmt = conn.prepare(
            "SELECT f.node_id, f.title, snippet(graph_nodes_fts, 2, '<b>', '</b>', '...', 10), g.node_type
             FROM graph_nodes_fts f
             JOIN graph_nodes g ON f.node_id = g.id
             WHERE graph_nodes_fts MATCH ?1
             ORDER BY rank LIMIT 20",
        )?;

        let rows = stmt.query_map(params![formatted_query], |row| {
            Ok(SearchResult {
                node_id: row.get(0)?,
                title: row.get(1)?,
                snippet: row.get(2)?,
                node_type: row.get(3)?,
            })
        })?;

        let mut results = Vec::new();
        for r in rows {
            results.push(r?);
        }
        Ok(results)
    }
}
