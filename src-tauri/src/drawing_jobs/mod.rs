//! Drawing work for the control socket, done by the app's own windows.
//!
//! Excalidraw runs in JavaScript, so laying out slides, reading the deck,
//! drawing pictures and using icons and libraries happen in a window. A job
//! goes to the Draw window when it shows that drawing, so the change appears
//! at once and can be undone, and to the hidden main window otherwise, which
//! works on the file.

pub mod commands;
pub mod job;
mod job_error;
mod windows;

use std::collections::HashMap;
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::Mutex;
use std::time::Duration;

use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::oneshot;

use job::{DrawingJob, DrawingJobAnswer, DrawingJobOutcome, DrawingJobRequest, JOB_EVENT};
pub use windows::forget_open_drawing;
use windows::WindowStates;

/// Long enough for a large Mermaid diagram or a big picture.
const JOB_TIMEOUT: Duration = Duration::from_secs(30);

#[derive(Default)]
pub struct DrawingJobs {
    next_id: AtomicU32,
    waiting: Mutex<HashMap<u32, oneshot::Sender<DrawingJobOutcome>>>,
    windows: WindowStates,
}

pub async fn run(app: &AppHandle, job: DrawingJob) -> Result<DrawingJobAnswer, ResponseError> {
    let jobs = app.state::<DrawingJobs>();
    let job = with_checked_file_name(job)?;
    let window = jobs.windows.window_for(app, &job).await?;

    let job_id = jobs.next_id.fetch_add(1, Ordering::Relaxed);
    let (sender, answer) = oneshot::channel();
    jobs.lock_waiting().insert(job_id, sender);
    let request = DrawingJobRequest { job_id, job };
    if let Err(error) = app.emit_to(window, JOB_EVENT, request) {
        jobs.lock_waiting().remove(&job_id);
        return Err(ResponseError::new(ErrorCode::Internal, error.to_string()));
    }

    let outcome = tokio::time::timeout(JOB_TIMEOUT, answer).await;
    jobs.lock_waiting().remove(&job_id);
    match outcome {
        Ok(Ok(DrawingJobOutcome::Done { answer })) => Ok(*answer),
        Ok(Ok(DrawingJobOutcome::Failed { error })) => Err(error.into()),
        Ok(Err(_)) | Err(_) => Err(ResponseError::new(
            ErrorCode::Timeout,
            format!("The {window} window didn't finish the drawing work in time."),
        )
        .with_hint("Try again. If it keeps happening, restart Mexboard.")),
    }
}

fn with_checked_file_name(job: DrawingJob) -> Result<DrawingJob, ResponseError> {
    let Some(drawing) = job.drawing() else {
        return Ok(job);
    };
    let file_name = crate::window::safe_file_name(drawing)
        .map_err(|error| ResponseError::new(ErrorCode::InvalidRequest, error))?;
    Ok(job.for_file(file_name))
}

impl DrawingJobs {
    fn lock_waiting(
        &self,
    ) -> std::sync::MutexGuard<'_, HashMap<u32, oneshot::Sender<DrawingJobOutcome>>> {
        self.waiting
            .lock()
            .unwrap_or_else(|error| error.into_inner())
    }

    /// Holds new jobs back until the main window's page has loaded again.
    /// Returns false, and holds nothing back, while a job is still running.
    pub fn hold_until_main_window_reloads(&self) -> bool {
        let waiting = self.lock_waiting();
        if !waiting.is_empty() {
            return false;
        }
        self.windows.set_main_ready(false);
        true
    }

    fn finish(&self, job_id: u32, outcome: DrawingJobOutcome) {
        if let Some(sender) = self.lock_waiting().remove(&job_id) {
            let _ = sender.send(outcome);
        }
    }
}

#[cfg(test)]
mod tests {
    use super::DrawingJobs;
    use tokio::sync::oneshot;

    #[test]
    fn keeps_the_main_window_ready_while_a_job_runs() {
        let jobs = DrawingJobs::default();
        jobs.windows.set_main_ready(true);
        let (sender, _answer) = oneshot::channel();
        jobs.lock_waiting().insert(1, sender);

        assert!(!jobs.hold_until_main_window_reloads());
        assert!(jobs.windows.is_main_ready());

        jobs.lock_waiting().clear();
        assert!(jobs.hold_until_main_window_reloads());
        assert!(!jobs.windows.is_main_ready());
    }
}
