//! How the windows talk back to the drawing job queue.

use tauri::{State, WebviewWindow};

use super::job::DrawingJobOutcome;
use super::DrawingJobs;

/// A window's answer to a job it was handed.
#[tauri::command]
#[specta::specta]
pub fn finish_drawing_job(jobs: State<'_, DrawingJobs>, job_id: u32, outcome: DrawingJobOutcome) {
    jobs.finish(job_id, outcome);
}

/// The main window's job runner is listening, so jobs can go to it.
#[tauri::command]
#[specta::specta]
pub fn report_drawing_jobs_ready(jobs: State<'_, DrawingJobs>, window: WebviewWindow) {
    if window.label() == "main" {
        jobs.windows.set_main_ready(true);
    }
}

/// The drawing the Draw window shows, or None for a new, unsaved one.
#[tauri::command]
#[specta::specta]
pub fn report_open_drawing(
    jobs: State<'_, DrawingJobs>,
    window: WebviewWindow,
    file_name: Option<String>,
) {
    if window.label() == "draw" {
        jobs.windows.set_open_drawing(file_name);
    }
}
