use std::fs::Permissions;
use std::io::ErrorKind;
use std::os::unix::fs::{MetadataExt, PermissionsExt};
use std::os::unix::net::UnixListener;
use std::path::PathBuf;

use super::{prepare_private_folder, remove_stale_socket};

fn new_test_folder(name: &str) -> PathBuf {
    let folder =
        std::env::temp_dir().join(format!("mexboard-socket-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&folder);
    std::fs::create_dir(&folder).unwrap();
    folder
}

#[test]
fn a_new_socket_folder_is_open_to_its_user_only() {
    let parent = new_test_folder("new");
    let folder = parent.join("mexboard");

    prepare_private_folder(&folder.join("control.sock")).unwrap();

    assert_eq!(std::fs::metadata(&folder).unwrap().mode() & 0o777, 0o700);
    std::fs::remove_dir_all(parent).unwrap();
}

#[test]
fn refuses_a_folder_where_others_could_swap_the_socket() {
    let folder = new_test_folder("shared");
    std::fs::set_permissions(&folder, Permissions::from_mode(0o777)).unwrap();

    let refusal = prepare_private_folder(&folder.join("control.sock")).unwrap_err();

    assert_eq!(refusal.kind(), ErrorKind::PermissionDenied);
    std::fs::remove_dir_all(folder).unwrap();
}

#[test]
fn clears_a_socket_left_by_a_mexboard_that_crashed() {
    let folder = new_test_folder("stale");
    let socket = folder.join("control.sock");
    drop(UnixListener::bind(&socket).unwrap());

    remove_stale_socket(&socket).unwrap();

    assert!(!socket.exists());
    std::fs::remove_dir_all(folder).unwrap();
}

#[test]
fn leaves_the_socket_of_a_running_mexboard_alone() {
    let folder = new_test_folder("running");
    let socket = folder.join("control.sock");
    let _running = UnixListener::bind(&socket).unwrap();

    let refusal = remove_stale_socket(&socket).unwrap_err();

    assert_eq!(refusal.kind(), ErrorKind::AddrInUse);
    assert!(socket.exists());
    std::fs::remove_dir_all(folder).unwrap();
}
