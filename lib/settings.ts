
import db from "./db";

// Check whether the public equipment API is enabled.
export function isApiEnabled(): boolean {
  const setting = db
    .prepare(
      `SELECT is_enabled
       FROM app_settings
       WHERE setting_key = ?`
    )
    .get("api_enabled") as
    | { is_enabled: number }
    | undefined;

  return setting?.is_enabled === 1;
}

// Update the public equipment API setting.
export function setApiEnabled(enabled: boolean): void {
  db.prepare(
    `UPDATE app_settings
     SET is_enabled = ?, updated_at = CURRENT_TIMESTAMP
     WHERE setting_key = ?`
  ).run(enabled ? 1 : 0, "api_enabled");
}
