#[derive(Debug)]
pub struct InsertFilesDbParams {
    pub paths: String,
    pub hash: Vec<u8>,
}
