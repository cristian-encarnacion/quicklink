use crate::domains::apps::AppStoreRepository;
use crate::domains::categories::rename_category;

pub fn execute(
    store: &dyn AppStoreRepository,
    old_name: String,
    new_name: String,
) -> Result<Vec<String>, String> {
    let mut data = store.load().data;
    rename_category(&mut data, &old_name, &new_name)?;
    store.save(&data)?;
    Ok(data.categorias)
}
