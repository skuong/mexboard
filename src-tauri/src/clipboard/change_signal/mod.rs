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
