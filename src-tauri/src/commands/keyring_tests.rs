//! The Linux keyring talks to the Secret Service through zbus's blocking API,
//! and async commands call it from Tauri's tokio threads. That works only while
//! zbus runs its own executor: with zbus's "tokio" feature, which any crate in
//! the build can switch on, each blocking call starts a runtime inside the
//! runtime and panics. Sync then never connects, and the panic poisons the
//! keyring's lock, so the next read on the main thread crashes the app.

#[test]
fn keyring_calls_can_block_inside_async_commands() {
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
