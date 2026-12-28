use fontdb::Database;
use ttf_parser::Face;

/// A letter, a stacked consonant's sign and two vowels. A font that lacks any of
/// them can't draw everyday Khmer.
const EVERYDAY_KHMER: [char; 4] = ['\u{1780}', '\u{17D2}', '\u{17B6}', '\u{17BB}'];
const EVERYDAY_LATIN: [char; 4] = ['A', 'Z', 'a', 'z'];

#[derive(Debug, Default, PartialEq)]
pub(super) struct WritingSystems {
    pub khmer: bool,
    pub latin: bool,
}

impl WritingSystems {
    pub fn drawn_by(fonts: &Database, face: fontdb::ID) -> Self {
        fonts
            .with_face_data(face, |file, index| {
                Face::parse(file, index)
                    .map(|face| Self::covered_by(&face))
                    .unwrap_or_default()
            })
            .unwrap_or_default()
    }

    fn covered_by(face: &Face) -> Self {
        Self {
            khmer: draws_all(face, EVERYDAY_KHMER),
            latin: draws_all(face, EVERYDAY_LATIN),
        }
    }
}

fn draws_all(face: &Face, letters: [char; 4]) -> bool {
    letters
        .into_iter()
        .all(|letter| face.glyph_index(letter).is_some())
}
