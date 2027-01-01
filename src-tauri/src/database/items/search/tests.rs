use crate::database::structs::InsertTextDbParams;
use crate::database::Database;

fn insert(database: &Database, text: &str) -> u32 {
    database
        .insert_text(InsertTextDbParams {
            content: text.to_string(),
            hash: blake3::hash(text.as_bytes()).as_bytes().to_vec(),
        })
        .unwrap()
}

fn matching_ids(database: &Database, query: &str) -> Vec<u32> {
    let (items, _) = database.search(query, 50, 0).unwrap();
    items.into_iter().map(|item| item.id).collect()
}

#[test]
fn finds_text_containing_the_query_ignoring_case() {
    let database = Database::in_memory().unwrap();
    let hello = insert(&database, "Hello World");
    insert(&database, "goodbye");
    assert_eq!(matching_ids(&database, "WORLD"), [hello]);
}

#[test]
fn every_word_must_match_in_any_order() {
    let database = Database::in_memory().unwrap();
    let both = insert(&database, "git push origin main");
    insert(&database, "git status");
    assert_eq!(matching_ids(&database, "main git"), [both]);
}

#[test]
fn treats_like_wildcards_as_plain_text() {
    let database = Database::in_memory().unwrap();
    let percent = insert(&database, "100% done");
    insert(&database, "100 done");
    assert_eq!(matching_ids(&database, "100%"), [percent]);
    assert_eq!(matching_ids(&database, "_"), Vec::<u32>::new());
}

#[test]
fn lists_newest_first_and_follows_items_moved_to_the_top() {
    let database = Database::in_memory().unwrap();
    let older = insert(&database, "note one");
    let newer = insert(&database, "note two");
    assert_eq!(matching_ids(&database, "note"), [newer, older]);
    database.move_to_top(older).unwrap();
    assert_eq!(matching_ids(&database, "note"), [older, newer]);
}

#[test]
fn pages_through_matches_and_counts_them_all() {
    let database = Database::in_memory().unwrap();
    for number in 0..5 {
        insert(&database, &format!("match {number}"));
    }
    insert(&database, "other");
    let (page, total) = database.search("match", 2, 2).unwrap();
    assert_eq!(total, 5);
    assert_eq!(page.len(), 2);
    assert_eq!(page[0].content.as_deref(), Some("match 2"));
}

#[test]
fn blank_query_matches_nothing() {
    let database = Database::in_memory().unwrap();
    insert(&database, "anything");
    let (items, total) = database.search("  ", 50, 0).unwrap();
    assert!(items.is_empty());
    assert_eq!(total, 0);
}

#[test]
fn matches_letters_outside_english_exactly() {
    let database = Database::in_memory().unwrap();
    let khmer = insert(&database, "សួស្តី ពិភពលោក");
    let french = insert(&database, "Élève");
    assert_eq!(matching_ids(&database, "ពិភព"), [khmer]);
    assert_eq!(matching_ids(&database, "Élève"), [french]);
}

#[test]
fn searches_the_favorites_only() {
    let database = Database::in_memory().unwrap();
    let pinned = insert(&database, "bank account");
    insert(&database, "bank holiday");
    let other_pin = insert(&database, "home address");
    database.toggle_is_favorite(pinned).unwrap();
    database.toggle_is_favorite(other_pin).unwrap();

    let (items, total) = database.search_favorites("bank", 50, 0).unwrap();

    assert_eq!(total, 1);
    assert_eq!(items[0].id, pinned);
}

#[test]
fn ignores_the_invisible_spaces_in_khmer_text() {
    let database = Database::in_memory().unwrap();
    let with_spaces = insert(&database, "រាជធានី\u{200b}ភ្នំ\u{200b}ពេញ");
    let without_spaces = insert(&database, "រាជធានីភ្នំពេញ");

    let both = [without_spaces, with_spaces];
    assert_eq!(matching_ids(&database, "ភ្នំពេញ"), both);
    assert_eq!(matching_ids(&database, "ភ្នំ\u{200b}ពេញ"), both);
}
