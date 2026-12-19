use super::{Format, Output};

/// Rows printed as aligned columns for people, or tab-separated for pipes.
pub struct Table {
    headers: Vec<&'static str>,
    rows: Vec<Vec<String>>,
}

impl Table {
    pub fn new(headers: Vec<&'static str>) -> Self {
        Self {
            headers,
            rows: Vec::new(),
        }
    }

    pub fn add_row(&mut self, cells: Vec<String>) {
        self.rows.push(cells);
    }

    pub fn print(&self, output: &Output) {
        if output.format == Format::Plain {
            for row in &self.rows {
                println!("{}", row.join("\t"));
            }
            return;
        }
        let widths = self.column_widths();
        let header = pad_row(self.headers.iter().map(|h| h.to_string()), &widths);
        println!("{}", output.style.dim(&header));
        for row in &self.rows {
            println!("{}", pad_row(row.iter().cloned(), &widths));
        }
    }

    fn column_widths(&self) -> Vec<usize> {
        self.headers
            .iter()
            .enumerate()
            .map(|(column, header)| {
                self.rows
                    .iter()
                    .filter_map(|row| row.get(column))
                    .map(|cell| cell.chars().count())
                    .chain([header.chars().count()])
                    .max()
                    .unwrap_or(0)
            })
            .collect()
    }
}

/// Pads every cell but the last, so long previews don't add trailing spaces.
fn pad_row(cells: impl Iterator<Item = String>, widths: &[usize]) -> String {
    let cells: Vec<String> = cells.collect();
    let last = cells.len().saturating_sub(1);
    cells
        .iter()
        .enumerate()
        .map(|(column, cell)| {
            if column == last {
                cell.clone()
            } else {
                let width = widths.get(column).copied().unwrap_or(0);
                format!("{cell:<width$}")
            }
        })
        .collect::<Vec<_>>()
        .join("  ")
}
