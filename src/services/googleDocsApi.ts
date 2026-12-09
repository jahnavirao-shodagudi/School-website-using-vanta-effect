export interface DriveDocSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface ParsedGoogleDoc {
  documentId: string;
  title: string;
  bodyText: string;
  endIndex: number;
  webViewLink: string;
}

interface DocsParagraphElement {
  textRun?: {
    content?: string;
  };
}

interface DocsStructuralElement {
  endIndex?: number;
  paragraph?: {
    elements?: DocsParagraphElement[];
  };
  table?: {
    tableRows?: {
      tableCells?: {
        content?: DocsStructuralElement[];
      }[];
    }[];
  };
}

interface DocsApiResponse {
  documentId: string;
  title?: string;
  body?: {
    content?: DocsStructuralElement[];
  };
}

function extractTextFromStructuralElements(elements: DocsStructuralElement[] = []): string {
  const parts: string[] = [];
  for (const el of elements) {
    if (el.paragraph?.elements) {
      const line = el.paragraph.elements
        .map((pe) => pe.textRun?.content ?? '')
        .join('');
      parts.push(line);
    } else if (el.table?.tableRows) {
      for (const row of el.table.tableRows) {
        const cellTexts = (row.tableCells ?? []).map((cell) =>
          extractTextFromStructuralElements(cell.content).trim(),
        );
        parts.push(`${cellTexts.join(' | ')}\n`);
      }
    }
  }
  return parts.join('');
}

async function handleApiResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = `Google API request failed (${res.status})`;
    try {
      const errData = (await res.json()) as { error?: { message?: string } };
      if (errData?.error?.message) {
        message = errData.error.message;
      }
    } catch {
      // Ignore JSON parse fallback
    }
    const err = new Error(message) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return (await res.json()) as T;
}

export async function listGoogleDocs(
  accessToken: string,
  searchQuery = '',
): Promise<DriveDocSummary[]> {
  const escaped = searchQuery.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const qParts = [
    "mimeType = 'application/vnd.google-apps.document'",
    'trashed = false',
  ];
  if (escaped) {
    qParts.push(`name contains '${escaped}'`);
  }

  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id, name, modifiedTime, webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '20',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const data = await handleApiResponse<{ files?: DriveDocSummary[] }>(res);
  return data.files ?? [];
}

export async function getGoogleDoc(
  accessToken: string,
  documentId: string,
): Promise<ParsedGoogleDoc> {
  const res = await fetch(`https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  const doc = await handleApiResponse<DocsApiResponse>(res);
  const content = doc.body?.content ?? [];
  const lastEl = content[content.length - 1];
  const endIndex = lastEl?.endIndex ?? 1;
  const bodyText = extractTextFromStructuralElements(content).replace(/\n$/, '');

  return {
    documentId: doc.documentId,
    title: doc.title ?? 'Untitled Document',
    bodyText,
    endIndex,
    webViewLink: `https://docs.google.com/document/d/${doc.documentId}/edit`,
  };
}

export async function createGoogleDoc(
  accessToken: string,
  title: string,
  initialBody: string,
): Promise<ParsedGoogleDoc> {
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: title.trim() || 'VANTA SCHOOL Document' }),
  });
  const created = await handleApiResponse<DocsApiResponse>(createRes);

  const bodyClean = initialBody.trim();
  if (bodyClean.length > 0) {
    const batchRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(created.documentId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: bodyClean,
              },
            },
          ],
        }),
      },
    );
    await handleApiResponse(batchRes);
  }

  return getGoogleDoc(accessToken, created.documentId);
}

/**
 * Replaces the body content of an existing Google Doc.
 * Must only be invoked after explicit user confirmation.
 */
export async function updateGoogleDocContent(
  accessToken: string,
  documentId: string,
  newText: string,
): Promise<ParsedGoogleDoc> {
  const latest = await getGoogleDoc(accessToken, documentId);
  const requests: Record<string, unknown>[] = [];

  // Delete existing range [1, endIndex - 1] if document has body characters
  if (latest.endIndex > 2) {
    requests.push({
      deleteContentRange: {
        range: {
          startIndex: 1,
          endIndex: latest.endIndex - 1,
        },
      },
    });
  }

  if (newText.length > 0) {
    requests.push({
      insertText: {
        location: { index: 1 },
        text: newText,
      },
    });
  }

  if (requests.length > 0) {
    const res = await fetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests }),
      },
    );
    await handleApiResponse(res);
  }

  return getGoogleDoc(accessToken, documentId);
}

/**
 * Moves a Google Doc to Google Drive Trash.
 * Must only be invoked after explicit user confirmation.
 */
export async function trashGoogleDoc(
  accessToken: string,
  documentId: string,
): Promise<void> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(documentId)}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ trashed: true }),
    },
  );
  await handleApiResponse(res);
}
