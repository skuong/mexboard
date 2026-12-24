//! zbus's blocking API, which the Linux keyring store uses, works on any
//! thread only while zbus runs its own executor. With zbus's "tokio" feature,
//! which any crate in the build can switch on, each blocking call starts a
//! tokio runtime and panics on a thread that already runs async work. That
//! broke sync and crashed the Draw window in 1.43.0-beta.2.

#[test]
fn zbus_blocking_calls_work_on_async_threads() {
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .build()
        .expect("a runtime to stand in for Tauri's");
    let blocking_dbus_call = runtime.spawn(async {
        // Fails without a session bus, which is fine: only a panic is wrong.
        let _ = zbus::blocking::Connection::session();
    });
    let outcome = runtime.block_on(blocking_dbus_call);
    assert!(
        outcome.is_ok(),
        "zbus panicked inside a tokio task. Check that no dependency turns on zbus's \"tokio\" feature (cargo tree -e features -i zbus)"
    );
}
