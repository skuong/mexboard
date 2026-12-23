use super::*;

const COMMAND: &str = "/usr/bin/mexboard send %F";

#[test]
fn starts_a_list_when_there_is_none() {
    let list = with_send_action("", COMMAND).unwrap();
    assert!(list.starts_with("[\n    // Mexboard: Send to device"));
    assert!(list.contains("steps: [\"/usr/bin/mexboard send %F\"],"));
    assert!(is_list(&list));
}

#[test]
fn puts_its_action_first_and_keeps_the_others_as_written() {
    let list =
        "// My actions\n[\n    (name: \"Edit\", selection: Files, steps: [\"vim %f\"]),\n]\n";
    let updated = with_send_action(list, COMMAND).unwrap();
    assert!(updated.starts_with("// My actions\n[\n    // Mexboard"));
    assert!(updated.ends_with("    (name: \"Edit\", selection: Files, steps: [\"vim %f\"]),\n]\n"));
    assert_eq!(without_send_action(&updated).unwrap(), list);
}

#[test]
fn replaces_its_action_instead_of_adding_another() {
    let first = with_send_action("[]", COMMAND).unwrap();
    let moved = with_send_action(&first, "/home/me/Mexboard.AppImage send %F").unwrap();
    assert_eq!(moved.matches(START_MARKER).count(), 1);
    assert!(moved.contains("Mexboard.AppImage"));
    assert!(!moved.contains("/usr/bin/mexboard"));
}

#[test]
fn adds_nothing_when_its_action_is_already_there() {
    let list = with_send_action("[]", COMMAND).unwrap();
    assert_eq!(with_send_action(&list, COMMAND).unwrap(), list);
}

#[test]
fn escapes_the_command_for_ron() {
    #[derive(serde::Deserialize)]
    struct Action {
        steps: Vec<String>,
    }
    let command = r#"'/home/me/Bob'\''s "Apps"/mexboard' send %F"#;
    let list = with_send_action("", command).unwrap();
    let actions: Vec<Action> = ron::from_str(&list).unwrap();
    assert_eq!(actions.len(), 1);
    assert_eq!(actions[0].steps, vec![command]);
}

#[test]
fn leaves_a_file_that_is_not_a_list_alone() {
    assert_eq!(
        with_send_action("(name: \"Edit\")", COMMAND),
        Err(ActionsListError::NotAList)
    );
}

#[test]
fn leaves_a_file_whose_action_lost_its_end_marker_alone() {
    let list = format!("[\n    {START_MARKER}\n    (name: \"Send to device\"),\n]\n");
    assert_eq!(
        without_send_action(&list),
        Err(ActionsListError::UnfinishedSendAction)
    );
}

#[test]
fn removing_from_a_list_without_its_action_changes_nothing() {
    let list = "[\n    (name: \"Edit\", steps: [\"vim %f\"]),\n]\n";
    assert_eq!(without_send_action(list).unwrap(), list);
}
