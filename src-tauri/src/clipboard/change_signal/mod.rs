//! Tells the clipboard monitor whether the system clipboard has changed
//! since its last read, so it reads (and decodes images) only when something
//! new was copied instead of on every tick.
//!
//! Each platform has its own change number: Windows and macOS keep one, and
//! on Linux a background thread counts the clipboard owner changes that the
//! display server announces. Where none is available, the monitor reads on
//! every tick as before.

#[cfg(target_os = "linux")]
mod change_counter;
#[cfg(target_os = "linux")]
mod linux;
#[cfg(target_os = "linux")]
mod wayland;
#[cfg(target_os = "linux")]
mod x11;

#[cfg(target_os = "macos")]
mod macos;
#[cfg(target_os = "windows")]
mod windows;

#[cfg(target_os = "linux")]
pub use linux::ClipboardChangeSignal;
#[cfg(target_os = "macos")]
pub use macos::ClipboardChangeSignal;
#[cfg(target_os = "windows")]
pub use windows::ClipboardChangeSignal;
