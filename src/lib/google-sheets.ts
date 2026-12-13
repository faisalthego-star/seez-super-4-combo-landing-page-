const webhookUrl = () => process.env.GOOGLE_SHEETS_WEBHOOK_URL;

export async function callSheets<T>(
  action: string,
  data: Record<string, unknown> = {},
): Promise<T> {
  const url = webhookUrl();
  const token = process.env.GOOGLE_SHEETS_WEBHOOK_TOKEN;
  if (!url || !token) {
    throw new Error("Google Sheets webhook is not configured");
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, token, ...data }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) {
    throw new Error(`Google Sheets webhook returned ${response.status}`);
  }

  const result = await response.json() as T & { error?: string };
  if (result && typeof result === "object" && "error" in result && result.error) {
    throw new Error(result.error);
  }
  return result;
}
