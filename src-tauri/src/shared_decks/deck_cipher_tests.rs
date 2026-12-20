use super::*;

fn position(chunk_index: usize, is_last_chunk: bool) -> ChunkPosition<'static> {
    ChunkPosition {
        deck_id: "deck-1",
        version: 2,
        chunk_index,
        is_last_chunk,
    }
}

#[test]
fn a_chunk_opens_only_in_its_own_place() {
    let key = DeckKey::generate();
    let sealed = seal_chunk(&key, position(0, false), b"slides");

    assert_eq!(
        open_chunk(&key, position(0, false), &sealed).unwrap(),
        b"slides"
    );
    assert!(open_chunk(&key, position(1, false), &sealed).is_err());
    assert!(open_chunk(&key, position(0, true), &sealed).is_err());
}

#[test]
fn another_deck_key_cannot_open_a_chunk() {
    let sealed = seal_chunk(&DeckKey::generate(), position(0, true), b"slides");
    assert!(open_chunk(&DeckKey::generate(), position(0, true), &sealed).is_err());
}

#[test]
fn the_title_round_trips_and_is_tied_to_its_deck() {
    let key = DeckKey::generate();
    let sealed = seal_title(&key, "deck-1", "Ocean currents");

    assert!(sealed.starts_with("v1."));
    assert_eq!(
        open_title(&key, "deck-1", &sealed).unwrap(),
        "Ocean currents"
    );
    assert!(open_title(&key, "deck-2", &sealed).is_err());
}
