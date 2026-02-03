import { google } from "googleapis";
import { SheetInfo, SheetData } from "@/types";

export function createSheetsClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.sheets({ version: "v4", auth });
}

export function createDriveClient(accessToken: string) {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });
  return google.drive({ version: "v3", auth });
}

export async function listSheets(accessToken: string): Promise<SheetInfo[]> {
  const drive = createDriveClient(accessToken);

  const response = await drive.files.list({
    q: "mimeType='application/vnd.google-apps.spreadsheet'",
    fields: "files(id, name, webViewLink)",
    orderBy: "modifiedTime desc",
    pageSize: 50,
  });

  return (response.data.files || []).map((file) => ({
    id: file.id!,
    name: file.name!,
    url: file.webViewLink!,
  }));
}

export function extractSheetId(urlOrId: string): string {
  const match = urlOrId.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : urlOrId;
}

export async function getSheetData(
  accessToken: string,
  sheetId: string,
  range?: string
): Promise<SheetData> {
  const sheets = createSheetsClient(accessToken);

  const spreadsheet = await sheets.spreadsheets.get({
    spreadsheetId: sheetId,
  });

  const firstSheet = spreadsheet.data.sheets?.[0];
  const sheetName = firstSheet?.properties?.title || "Sheet1";

  const dataRange = range || `${sheetName}!A1:Z1000`;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: dataRange,
  });

  const values = response.data.values || [];
  const headers = values[0] || [];
  const rows = values.slice(1);

  return {
    headers: headers as string[],
    rows: rows as string[][],
    sheetName,
  };
}

export async function writeToSheet(
  accessToken: string,
  sheetId: string,
  sheetName: string,
  rowIndex: number,
  columnIndex: number,
  value: string
): Promise<void> {
  const sheets = createSheetsClient(accessToken);

  const columnLetter = String.fromCharCode(65 + columnIndex);
  const range = `${sheetName}!${columnLetter}${rowIndex + 2}`;

  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range,
    valueInputOption: "RAW",
    requestBody: {
      values: [[value]],
    },
  });
}

export async function batchWriteToSheet(
  accessToken: string,
  sheetId: string,
  sheetName: string,
  updates: { rowIndex: number; columnIndex: number; value: string }[]
): Promise<void> {
  const sheets = createSheetsClient(accessToken);

  const data = updates.map(({ rowIndex, columnIndex, value }) => {
    const columnLetter = String.fromCharCode(65 + columnIndex);
    const range = `${sheetName}!${columnLetter}${rowIndex + 2}`;
    return {
      range,
      values: [[value]],
    };
  });

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: {
      valueInputOption: "RAW",
      data,
    },
  });
}
