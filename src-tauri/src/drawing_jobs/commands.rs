use tauri::{State, WebviewWindow};

use super::job::DrawingJobOutcome;
use super::windows::{DRAW_WINDOW, MAIN_WINDOW};
use super::DrawingJobs;

#[tauri::command]
#[specta::specta]
pub fn finish_drawing_job(jobs: State<'_, DrawingJobs>, job_id: u32, outcome: DrawingJobOutcome) {
    jobs.finish(job_id, outcome);
}

#[tauri::command]
#[specta::specta]
pub fn report_drawing_jobs_ready(jobs: State<'_, DrawingJobs>, window: WebviewWindow) {
    match window.label() {
        MAIN_WINDOW => jobs.windows.set_main_ready(true),
        DRAW_WINDOW => jobs.windows.set_draw_ready(true),
        _ => {}
    }
}

#[tauri::command]
#[specta::specta]
pub fn report_open_drawing(
    jobs: State<'_, DrawingJobs>,
    window: WebviewWindow,
    file_name: Option<String>,
) {
    if window.label() == DRAW_WINDOW {
        jobs.windows.set_open_drawing(file_name);
    }
}
