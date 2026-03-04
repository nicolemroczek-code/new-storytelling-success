export async function seedStoryIfNeeded() {
  await window.spark.kv.set('customer-stories', [])
  return true
}
