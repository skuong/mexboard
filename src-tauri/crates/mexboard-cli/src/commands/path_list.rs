pub fn with_folder(path_list: &str, folder: &str) -> String {
    if path_list
        .split(';')
        .any(|entry| is_same_folder(entry, folder))
    {
        return path_list.to_string();
    }
    match path_list.trim_end_matches(';') {
        "" => folder.to_string(),
        existing => format!("{existing};{folder}"),
    }
}

pub fn without_folder(path_list: &str, folder: &str) -> String {
    let remaining: Vec<&str> = path_list
        .split(';')
        .filter(|entry| !is_same_folder(entry, folder))
        .collect();
    remaining.join(";")
}

fn is_same_folder(entry: &str, folder: &str) -> bool {
    let without_final_slash = |path: &str| path.trim_end_matches('\\').to_lowercase();
    without_final_slash(entry) == without_final_slash(folder)
}

#[cfg(test)]
mod tests {
    use super::*;

    const MEXBOARD: &str = r"C:\Users\Dara\AppData\Local\Mexboard";

    #[test]
    fn adds_the_folder_after_the_entries_already_there() {
        assert_eq!(
            with_folder(r"%USERPROFILE%\bin;C:\Tools;", MEXBOARD),
            format!(r"%USERPROFILE%\bin;C:\Tools;{MEXBOARD}")
        );
        assert_eq!(with_folder("", MEXBOARD), MEXBOARD);
    }

    #[test]
    fn adds_the_folder_only_once() {
        let path_list = r"C:\Tools;c:\users\dara\appdata\local\mexboard\";
        assert_eq!(with_folder(path_list, MEXBOARD), path_list);
    }

    #[test]
    fn removes_only_the_folder() {
        assert_eq!(
            without_folder(&format!(r"C:\Tools;{MEXBOARD};%APPDATA%\npm"), MEXBOARD),
            r"C:\Tools;%APPDATA%\npm"
        );
        assert_eq!(without_folder(r"C:\Tools;;D:\", MEXBOARD), r"C:\Tools;;D:\");
    }
}
