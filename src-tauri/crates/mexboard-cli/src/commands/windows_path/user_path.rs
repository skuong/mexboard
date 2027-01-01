use windows_registry::{Key, Result, Type, Value, CURRENT_USER};

const NOT_FOUND: i32 = 0x8007_0002_u32 as i32;

pub fn update(change: impl Fn(&str) -> String) -> Result<()> {
    let environment = CURRENT_USER.create("Environment")?;
    let (current, value_type) = read_path(&environment)?;
    let updated = change(&current);
    if updated == current {
        return Ok(());
    }
    let mut value = Value::from(updated.as_str());
    value.set_ty(value_type);
    environment.set_value("Path", &value)
}

fn read_path(environment: &Key) -> Result<(String, Type)> {
    match environment.get_value("Path") {
        Ok(value) => {
            let value_type = value.ty();
            Ok((String::try_from(value)?, value_type))
        }
        Err(error) if error.code().0 == NOT_FOUND => Ok((String::new(), Type::ExpandString)),
        Err(error) => Err(error),
    }
}
