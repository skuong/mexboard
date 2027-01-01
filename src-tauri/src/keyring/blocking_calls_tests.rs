#[test]
fn zbus_blocking_calls_work_on_async_threads() {
    let runtime = tokio::runtime::Builder::new_multi_thread()
        .build()
        .expect("a runtime to stand in for Tauri's");
    let blocking_dbus_call = runtime.spawn(async {
        let _ = zbus::blocking::Connection::session();
    });
    let outcome = runtime.block_on(blocking_dbus_call);
    assert!(
        outcome.is_ok(),
        "zbus panicked inside a tokio task. Check that no dependency turns on zbus's \"tokio\" feature (cargo tree -e features -i zbus)"
    );
}
