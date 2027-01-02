use std::fs;
use std::path::{Path, PathBuf};

use rusqlite::Connection;

use super::{copy_data_once, CopyOutcome};

struct DataFolders {
    downloaded_app: PathBuf,
    store_app: PathBuf,
}

fn data_folders(test_name: &str) -> DataFolders {
    let parent = std::env::temp_dir().join(format!("{test_name}-{}", std::process::id()));
    let _ = fs::remove_dir_all(&parent);
    fs::create_dir_all(&parent).unwrap();
    DataFolders {
        downloaded_app: parent.join("com.mexboard"),
        store_app: parent.join("com.mexboard.store"),
    }
}

fn save_history_still_in_the_write_ahead_log(folder: &Path) -> Connection {
    fs::create_dir_all(folder.join("drawings")).unwrap();
    fs::write(folder.join("settings.json"), "{}").unwrap();
    fs::write(folder.join("drawings/plan.excalidraw"), "drawing").unwrap();
    let running_app = Connection::open(folder.join("clipboards.db")).unwrap();
    running_app
        .execute_batch(
            "PRAGMA journal_mode=WAL;
             PRAGMA wal_autocheckpoint=0;
             CREATE TABLE clipboards (content TEXT);
             INSERT INTO clipboards VALUES ('copied before the move');",
        )
        .unwrap();
    running_app
}

fn clips_in(folder: &Path) -> Vec<String> {
    let connection = Connection::open(folder.join("clipboards.db")).unwrap();
    let mut statement = connection
        .prepare("SELECT content FROM clipboards")
        .unwrap();
    let clips = statement.query_map([], |row| row.get(0)).unwrap();
    clips.map(Result::unwrap).collect()
}

#[test]
fn copies_history_settings_and_drawings_while_the_downloaded_app_runs() {
    let folders = data_folders("store-copies-all");
    let _running_app = save_history_still_in_the_write_ahead_log(&folders.downloaded_app);

    let outcome = copy_data_once(&folders.downloaded_app, &folders.store_app).unwrap();

    assert_eq!(outcome, CopyOutcome::Copied);
    assert_eq!(clips_in(&folders.store_app), ["copied before the move"]);
    for file in ["settings.json", "drawings/plan.excalidraw"] {
        assert!(folders.store_app.join(file).is_file(), "{file} is missing");
    }
}

#[test]
fn leaves_the_downloaded_apps_history_as_it_was() {
    let folders = data_folders("store-keeps-original");
    let _running_app = save_history_still_in_the_write_ahead_log(&folders.downloaded_app);
    let database = folders.downloaded_app.join("clipboards.db");
    let bytes_before = fs::read(&database).unwrap();

    copy_data_once(&folders.downloaded_app, &folders.store_app).unwrap();

    assert_eq!(fs::read(&database).unwrap(), bytes_before);
    assert_eq!(
        clips_in(&folders.downloaded_app),
        ["copied before the move"]
    );
}

#[test]
fn never_copies_over_a_history_the_store_app_already_has() {
    let folders = data_folders("store-copies-once");
    let running_app = save_history_still_in_the_write_ahead_log(&folders.downloaded_app);
    copy_data_once(&folders.downloaded_app, &folders.store_app).unwrap();
    running_app
        .execute("INSERT INTO clipboards VALUES ('copied later')", [])
        .unwrap();

    let second_start = copy_data_once(&folders.downloaded_app, &folders.store_app).unwrap();

    assert_eq!(second_start, CopyOutcome::NothingToCopy);
    assert_eq!(clips_in(&folders.store_app), ["copied before the move"]);
}

#[test]
fn a_failed_copy_leaves_nothing_behind() {
    let folders = data_folders("store-copy-fails");
    fs::create_dir_all(&folders.downloaded_app).unwrap();
    fs::write(
        folders.downloaded_app.join("clipboards.db"),
        "not a database",
    )
    .unwrap();

    assert!(copy_data_once(&folders.downloaded_app, &folders.store_app).is_err());

    let parent = folders.store_app.parent().unwrap();
    let left: Vec<_> = fs::read_dir(parent)
        .unwrap()
        .map(|entry| entry.unwrap().file_name())
        .collect();
    assert_eq!(left, ["com.mexboard"]);
}
