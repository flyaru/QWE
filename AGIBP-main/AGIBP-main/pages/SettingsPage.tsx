import React, { useState, useEffect } from 'react';
import { Copy, CheckCircle, XCircle } from 'lucide-react';
import { useApi } from '../context/ApiContext';

const CodeBlock: React.FC<{ content: string; lang?: string }> = ({ content, lang }) => {
    const [copied, setCopied] = useState(false);
    const copyToClipboard = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-slate-900 rounded-lg my-4 relative">
            <pre className="p-4 text-sm text-white overflow-x-auto">
                <code className={`language-${lang}`}>{content.trim()}</code>
            </pre>
            <button onClick={copyToClipboard} className="absolute top-2 right-2 p-2 bg-slate-700 hover:bg-slate-600 rounded-md">
                <Copy className="h-4 w-4 text-white" />
            </button>
            {copied && <span className="absolute top-2 right-12 text-xs text-green-400">Copied!</span>}
        </div>
    );
};

const SetupGuide: React.FC = () => {
    const { webAppUrl, setWebAppUrl, testConnection, connectionStatus } = useApi();
    const [url, setUrl] = useState(webAppUrl);

    useEffect(() => {
        setUrl(webAppUrl);
    }, [webAppUrl]);

    const handleSave = () => {
        setWebAppUrl(url);
        alert('URL Saved! Now test the connection.');
    };

    const sheetSetupContent = `
1. Create a new Google Spreadsheet named "Arwa Group Backend".
2. **IMPORTANT**: For the app to work, you MUST create the following tabs (case-sensitive) with the exact headers (all lowercase) as listed below. The Apps Script will automatically create any missing tabs, but it's best to create the core ones manually.

Users:
id | username | passwordHash | role | branch | name | phone | email | isActive | lastLoginAt

DSRs:
id | date | branch | agentUsername | customerId | serviceType | airline | supplier | pnr | ticketNo | route | baseFare | taxes | discount | sellingFare | netFare | commission | vatOnCommission | paymentMethod | paymentRef | status | remarks | attachments | createdAt | approvedBy | postedBy

Customers:
id | name | phone | email | type | tags | totalSpend | lastActivityAt | notes

Attendance:
id | employeeId | date | inTime | outTime | hours | source | geotag | attachmentUrl | notes

(The script will auto-create other tabs like Suppliers, Invoices, Employees, Leaves, AuditLog etc. on first use if they don't exist).
    `;

    const appsScriptSetupContent = `
// =================================================================
// Arwa Group Integrated Business Solution - Backend Apps Script
// =================================================================

const SCRIPT_PROPERTIES = PropertiesService.getScriptProperties();

// --- Main API Entry Points ---

function doGet(e) {
  const path = (e.parameter.path || "").trim();
  if (path === "health") {
    return json_({ ok: true, app: "Arwa Group Backend", time: new Date() });
  }
  return json_({ ok: false, error: "Unknown GET path" });
}

function doPost(e) {
  try {
    const request = JSON.parse(e.postData.contents);
    const { action, payload, user } = request;

    // Route the request to the appropriate handler
    switch (action) {
      // Auth
      case 'login': return json_(handleLogin_(payload));
      
      // Data Fetching
      case 'getData': 
        guard_(user, 'agent'); // Minimum agent access to read data
        return json_(handleGetData_(payload.sheetName));

      // Attendance
      case 'postAttendanceClock':
        guard_(user, 'agent');
        return json_(postAttendanceClock_(payload, user));
        
      // Add other action handlers here...
      // case 'createDSR':
      //   guard_(user, 'agent');
      //   return json_(handleCreateDSR_(payload, user));
      
      default:
        return json_({ ok: false, error: 'Invalid action' });
    }
  } catch (error) {
    Logger.log(error);
    return json_({ ok: false, error: error.message, stack: error.stack });
  }
}

// --- Action Handlers ---

function handleLogin_(payload) {
  const { username, password } = payload;
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName('Users');
  if (!sh) throw new Error("Users sheet not found");

  const users = sh.getDataRange().getValues();
  // Note: This is a placeholder for password hashing.
  // In a real scenario, use a library and compare hashes.
  // For this demo, we use plaintext for simplicity of setup.
  for (let i = 1; i < users.length; i++) {
    // col 1 = username, col 2 = passwordHash (plaintext for now)
    if (users[i][1] === username && users[i][2] === password) {
      if (users[i][8] !== true) return { ok: false, error: "User is inactive" };
      
      sh.getRange(i + 1, 10).setValue(new Date()); // Update lastLoginAt
      
      const user = {
        id: users[i][0],
        username: users[i][1],
        role: users[i][3],
        branch: users[i][4],
        name: users[i][5]
      };
      return { ok: true, data: user };
    }
  }
  return { ok: false, error: 'Invalid credentials' };
}

function handleGetData_(sheetName) {
  if (!sheetName) throw new Error("sheetName is required");
  const ss = getSpreadsheet_();
  const sh = ss.getSheetByName(sheetName);
  if (!sh) return { ok: true, data: [] }; // Return empty if sheet doesn't exist

  const data = sh.getDataRange().getValues();
  if (data.length < 2) return { ok: true, data: [] }; // No data rows
  
  const headers = data.shift();
  const result = data.map(row => {
    let obj = {};
    headers.forEach((header, i) => {
      obj[header] = row[i];
    });
    return obj;
  });
  return { ok: true, data: result };
}

function postAttendanceClock_(payload, user){
  const ss = getSpreadsheet_();
  const sh = getOrCreateSheet_(ss, "Attendance", ["id", "employeeId", "date", "inTime", "outTime", "hours", "source", "geotag", "attachmentUrl", "notes"]);

  const now = new Date();
  const today = Utilities.formatDate(now, Session.getScriptTimeZone(), "dd-MM-yyyy");
  const employeeId = user.id; // Clock in the authenticated user
  
  const rows = sh.getDataRange().getValues();
  const headers = rows[0];
  const idx = headers.reduce((acc, h, i) => ({ ...acc, [h]: i }), {});

  let foundRow = -1;
  for (let r = 1; r < rows.length; r++){
    if (rows[r][idx.employeeId] == employeeId && rows[r][idx.date] == today){
      foundRow = r + 1;
      break;
    }
  }
  
  if (payload.action === "in"){
    if (foundRow > 0 && sh.getRange(foundRow, idx.inTime + 1).getValue()) {
      return { ok: false, error: "Already clocked in today" };
    }
    const line = [Utilities.getUuid(), employeeId, today, Utilities.formatDate(now, Session.getScriptTimeZone(), "HH:mm"), "", "", "web", payload.geotag || "", payload.attachmentUrl || "", payload.notes || ""];
    if (foundRow > 0) {
      sh.getRange(foundRow, 1, 1, headers.length).setValues([line]);
    } else {
      sh.appendRow(line);
    }
    audit_(user.username, "clock-in", "Attendance", employeeId, today);
    return { ok: true };
  }
  
  if (payload.action === "out"){
    if (foundRow < 0) return { ok: false, error: "No IN record for today" };
    const inTime = sh.getRange(foundRow, idx.inTime + 1).getValue();
    if (!inTime) return { ok: false, error: "Missing IN time" };
    if (sh.getRange(foundRow, idx.outTime + 1).getValue()) return { ok: false, error: "Already clocked out" };

    const out = Utilities.formatDate(now, Session.getScriptTimeZone(), "HH:mm");
    sh.getRange(foundRow, idx.outTime + 1).setValue(out);
    
    const hrs = computeHours_(inTime, out);
    sh.getRange(foundRow, idx.hours + 1).setValue(hrs);
    
    audit_(user.username, "clock-out", "Attendance", employeeId, today);
    return { ok: true, hours: hrs };
  }
  
  return { ok: false, error: "Invalid attendance action" };
}


// --- Utility & Helper Functions ---

function getSpreadsheet_() {
  const SPREADSHEET_ID = SCRIPT_PROPERTIES.getProperty('BACKEND_SPREADSHEET_ID');
  if (!SPREADSHEET_ID) throw new Error("BACKEND_SPREADSHEET_ID not set in Script Properties.");
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function getOrCreateSheet_(spreadsheet, sheetName, headers) {
  let sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    sheet.appendRow(headers);
  }
  return sheet;
}

function guard_(user, neededRole) {
  if (!user || !user.role) throw new Error("Not authenticated");
  const rank = { agent: 1, supervisor: 2, accountant: 3, admin: 4 };
  if ((rank[user.role] || 0) < (rank[neededRole] || 0)) {
    throw new Error("Forbidden: Insufficient permissions.");
  }
}

function audit_(username, action, module, recordId, details) {
  try {
    const ss = getSpreadsheet_();
    const sh = getOrCreateSheet_(ss, "AuditLog", ["id", "timestamp", "username", "action", "module", "recordId", "details"]);
    sh.appendRow([Utilities.getUuid(), new Date(), username || "", action || "", module || "", recordId || "", JSON.stringify(details) || ""]);
  } catch(e) {
    Logger.log("Audit failed: " + e.message);
  }
}

function computeHours_(inStr, outStr) {
  function toMin(t) {
    if (!t || typeof t.split !== 'function') return 0;
    const p = t.split(":");
    return (+p[0]) * 60 + (+p[1]);
  }
  const m = Math.max(0, toMin(outStr) - toMin(inStr));
  return +(m / 60).toFixed(2);
}

function computeVatOnCommission(sellingFare, netFare) {
  const commission = Math.max(0, (+sellingFare || 0) - (+netFare || 0));
  return +(commission * 0.15).toFixed(2);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
    `;

    return (
        <div className="glassmorphic p-6 rounded-lg shadow text-gray-200">
            <h2 className="text-xl font-bold">Setup Guide</h2>
            <p className="mt-2 text-gray-400">Follow these steps to connect the frontend application to your Google Sheets backend.</p>

            <div className="mt-6">
                <h3 className="text-lg font-semibold">Step 1: Set Up Google Sheet</h3>
                <CodeBlock content={sheetSetupContent} />
            </div>

            <div className="mt-6">
                <h3 className="text-lg font-semibold">Step 2: Create Google Apps Script</h3>
                <ol className="list-decimal list-inside space-y-2 mt-2 text-gray-400">
                    <li>Open your "Arwa Group Backend" Google Sheet.</li>
                    <li>Go to <span className="font-mono bg-slate-700 p-1 rounded">Extensions &gt; Apps Script</span>.</li>
                    <li>Delete any existing code in <span className="font-mono bg-slate-700 p-1 rounded">Code.gs</span> and paste the code below.</li>
                </ol>
                <CodeBlock content={appsScriptSetupContent} lang="javascript" />
                 {/* FIX: The 'start' attribute for an <ol> element expects a number. Changed "4" to {4}. */}
<ol className="list-decimal list-inside space-y-2 mt-2 text-gray-400" start={4}>
                    <li>In the Apps Script editor, go to "Project Settings" (gear icon on the left).</li>
                    <li>Scroll down to "Script Properties" and click "Add script property".</li>
                    <li>Property: <code className="font-mono bg-slate-700 p-1 rounded">BACKEND_SPREADSHEET_ID</code></li>
                    <li>Value: Paste your Google Sheet's ID (from the URL: <code className="text-xs">.../spreadsheets/d/&lt;THIS_IS_THE_ID&gt;/...</code>)</li>
                    <li>Save script properties.</li>
                </ol>
            </div>

            <div className="mt-6">
                <h3 className="text-lg font-semibold">Step 3: Deploy as Web App</h3>
                <ol className="list-decimal list-inside space-y-2 mt-2 text-gray-400">
                    <li>In the Apps Script editor, click on <span className="font-mono bg-slate-700 p-1 rounded">Deploy &gt; New deployment</span>.</li>
                    <li>Click the gear icon next to "Select type" and choose <span className="font-mono bg-slate-700 p-1 rounded">Web app</span>.</li>
                    <li>In the configuration:
                        <ul className='list-disc list-inside ml-4'>
                            <li>- Description: Arwa Group API</li>
                            <li>- Execute as: <span className="font-bold text-yellow-300">Me</span></li>
                            <li>- Who has access: <span className="font-bold text-yellow-300">Anyone</span></li>
                        </ul>
                    </li>
                    <li>Click <span className="font-mono bg-slate-700 p-1 rounded">Deploy</span>. Authorize permissions. Copy the <span className="font-bold">Web app URL</span>.</li>
                </ol>
            </div>
             <div className="mt-6">
                <h3 className="text-lg font-semibold">Step 4: Configure Frontend</h3>
                <p className="mt-1 text-gray-400">Paste the Web app URL below and click save. Then test the connection.</p>
                <div className="flex items-center space-x-2 mt-2">
                    <input 
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="Paste Web App URL here"
                        className="flex-grow p-2 border border-gray-600 bg-slate-800/50 text-white rounded focus:ring-red-500 focus:border-red-500"
                    />
                    <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Save</button>
                    <button onClick={testConnection} disabled={connectionStatus === 'testing'} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-500">Test Connection</button>
                    {connectionStatus === 'ok' && <CheckCircle className="h-6 w-6 text-green-400" />}
                    {connectionStatus === 'error' && <XCircle className="h-6 w-6 text-red-400" />}
                </div>
            </div>
        </div>
    );
};


const SettingsPage: React.FC = () => {
    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-200 mb-6">Settings</h1>
            <div className="grid grid-cols-1 gap-6">
                <SetupGuide />
            </div>
        </div>
    );
};

export default SettingsPage;
