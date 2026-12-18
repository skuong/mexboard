#[derive(Debug)]
pub struct InsertFilesDbParams {
    /// One path per line.
    pub paths: String,
    pub hash: Vec<u8>,
}
