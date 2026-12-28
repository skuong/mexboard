use std::time::Duration;

use mexboard_protocol::{ErrorCode, ResponseError};
use tauri::{AppHandle, Manager};
use tokio::sync::watch;

use super::job::DrawingJob;
use super::DrawingJobs;

/// The main window loads with the app; the Draw window may still be opening.
const WINDOW_WAIT: Duration = Duration::from_secs(15);

pub(super) const MAIN_WINDOW: &str = "main";
pub(super) const DRAW_WINDOW: &str = "draw";

#[derive(Clone, Default)]
struct WindowState {
    main_ready: bool,
    draw_ready: bool,
    /// The drawing the Draw window shows, once it has loaded.
    open_drawing: Option<String>,
}

pub(super) struct WindowStates(watch::Sender<WindowState>);

impl Default for WindowStates {
    fn default() -> Self {
        Self(watch::Sender::new(WindowState::default()))
    }
}

impl WindowStates {
    pub(super) fn set_main_ready(&self, is_ready: bool) {
        self.0.send_modify(|state| state.main_ready = is_ready);
    }

    pub(super) fn set_draw_ready(&self, is_ready: bool) {
        self.0.send_modify(|state| state.draw_ready = is_ready);
    }

    #[cfg(test)]
    pub(super) fn is_main_ready(&self) -> bool {
        self.0.borrow().main_ready
    }

    pub(super) fn set_open_drawing(&self, file_name: Option<String>) {
        self.0.send_modify(|state| state.open_drawing = file_name);
    }

    pub(super) fn is_open(&self, file_name: &str) -> bool {
        self.0.borrow().open_drawing.as_deref() == Some(file_name)
    }

    /// The Draw window when it shows the drawing, or the main window.
    /// Presenting needs the Draw window, so it waits for it to load.
    pub(super) async fn window_for(
        &self,
        app: &AppHandle,
        job: &DrawingJob,
    ) -> Result<&'static str, ResponseError> {
        let draw_window_open = app.get_webview_window(DRAW_WINDOW).is_some();
        match job {
            DrawingJob::Present(params) => {
                self.wait_for(|state| state.open_drawing.as_deref() == Some(&params.drawing))
                    .await?;
                return Ok(DRAW_WINDOW);
            }
            DrawingJob::AddLibrary(_) if draw_window_open => {
                self.wait_for(|state| state.draw_ready).await?;
                return Ok(DRAW_WINDOW);
            }
            _ => {}
        }
        if draw_window_open && job.drawing().is_some_and(|drawing| self.is_open(drawing)) {
            return Ok(DRAW_WINDOW);
        }
        self.wait_for(|state| state.main_ready).await?;
        Ok(MAIN_WINDOW)
    }

    async fn wait_for(&self, ready: impl Fn(&WindowState) -> bool) -> Result<(), ResponseError> {
        let mut receiver = self.0.subscribe();
        let waited = tokio::time::timeout(WINDOW_WAIT, receiver.wait_for(|state| ready(state)))
            .await
            .map(|result| result.is_ok());
        match waited {
            Ok(true) => Ok(()),
            _ => Err(ResponseError::new(
                ErrorCode::Timeout,
                "Mexboard's window for drawings isn't ready.",
            )
            .with_hint("Wait a moment and try again, or restart Mexboard.")),
        }
    }
}

/// Called when the Draw window closes, so jobs go to the main window again.
pub fn forget_open_drawing(app: &AppHandle) {
    let jobs = app.state::<DrawingJobs>();
    jobs.windows.set_open_drawing(None);
    jobs.windows.set_draw_ready(false);
}
