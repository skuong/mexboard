use std::path::{Path, PathBuf};

use tokio::fs::File;
use tokio::io::AsyncWriteExt;

use crate::downloads::free_path_in;
use crate::file_transfers::limits::count_chunks;
use crate::file_transfers::partial_path::partial_path_for;
use crate::file_transfers::received_chunk::{open_received_chunk, ReceivedChunk};
use crate::file_transfers::state::OfferedFile;

pub struct ExpectedFile {
    pub name: String,
    pub size: u64,
    pub offered: OfferedFile,
}

#[derive(Debug, thiserror::Error)]
pub enum SaveError {
    #[error("the chunk isn't the one that comes next")]
    OutOfOrder,
    #[error("the chunk arrived damaged")]
    Damaged,
    #[error("the files could not be saved: {0}")]
    Disk(#[from] std::io::Error),
}

pub struct TransferSaver {
    transfer_id: String,
    folder: PathBuf,
    files: Vec<ExpectedFile>,
    next_file_index: usize,
    next_chunk_index: u64,
    output: Option<File>,
}

impl TransferSaver {
    pub fn new(transfer_id: String, folder: PathBuf, files: Vec<ExpectedFile>) -> Self {
        Self {
            transfer_id,
            folder,
            files,
            next_file_index: 0,
            next_chunk_index: 0,
            output: None,
        }
    }

    pub async fn save_chunk(
        &mut self,
        file_index: usize,
        chunk_index: u64,
        sealed: &[u8],
    ) -> Result<u64, SaveError> {
        let file = self.files.get(file_index).ok_or(SaveError::OutOfOrder)?;
        if (file_index, chunk_index) != (self.next_file_index, self.next_chunk_index) {
            return Err(SaveError::OutOfOrder);
        }
        let chunk = ReceivedChunk {
            transfer_id: &self.transfer_id,
            file_index,
            chunk_index,
            file_size: file.size,
            offered: &file.offered,
        };
        let plaintext = open_received_chunk(chunk, sealed).map_err(|_| SaveError::Damaged)?;
        let chunk_count = count_chunks(file.size);

        let mut output = match self.output.take() {
            Some(output) => output,
            None => File::create(self.partial_path(file_index)).await?,
        };
        output.write_all(&plaintext).await?;
        self.next_chunk_index += 1;
        if self.next_chunk_index == chunk_count {
            output.flush().await?;
            self.next_file_index += 1;
            self.next_chunk_index = 0;
        } else {
            self.output = Some(output);
        }
        Ok(plaintext.len() as u64)
    }

    pub async fn finish(&mut self) -> Result<Vec<PathBuf>, SaveError> {
        if self.next_file_index < self.files.len() {
            return Err(SaveError::OutOfOrder);
        }
        let mut saved_paths = Vec::with_capacity(self.files.len());
        for (file_index, file) in self.files.iter().enumerate() {
            let path = free_path_in(&self.folder, &file.name);
            if let Err(error) = tokio::fs::rename(self.partial_path(file_index), &path).await {
                remove_files(&saved_paths).await;
                return Err(error.into());
            }
            saved_paths.push(path);
        }
        Ok(saved_paths)
    }

    pub async fn remove_partial_files(&mut self) {
        self.output = None;
        let partial_paths: Vec<PathBuf> = (0..self.files.len())
            .map(|file_index| self.partial_path(file_index))
            .collect();
        remove_files(&partial_paths).await;
    }

    /// A download of the same transfer from the server can start while this one
    /// is being given up, so their partial files need different names.
    fn partial_path(&self, file_index: usize) -> PathBuf {
        let name = format!("direct-{}", self.transfer_id);
        partial_path_for(&self.folder, &name, file_index)
    }
}

async fn remove_files(paths: &[impl AsRef<Path>]) {
    for path in paths {
        let _ = tokio::fs::remove_file(path).await;
    }
}
